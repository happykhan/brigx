// Alignment Worker - Runs legacy BLAST or BioWasm BLAST+
import type { AlignmentResult, AlignmentHit, PipelineParams } from '../lib/types';
import { blastPlusArgs } from '../lib/blastPlus';
import { verifySha256 } from '../lib/assetIntegrity';

interface EmscriptenFileSystem {
  writeFile(path: string, data: string | Uint8Array): void;
  readFile(path: string): Uint8Array;
  readdir(path: string): string[];
}

interface BlastModule {
  FS: EmscriptenFileSystem;
  callMain(args: string[]): number | void;
  _stdout: string[];
  _stderr: string[];
}

interface BlastModuleOptions {
  wasmBinary?: ArrayBuffer;
  instantiateWasm?(imports: WebAssembly.Imports, ready: (instance: WebAssembly.Instance) => void): void;
  print(text: string): void;
  printErr(text: string): void;
  noInitialRun: boolean;
}

type BlastModuleFactory = (options: BlastModuleOptions) => Promise<BlastModule> | BlastModule;

const BLAST_ASSET_HASHES = {
  blastn: {
    js: 'a6558918da96d626bd977e29a376bbfa06373f806c37a9d7af96abae56b57c6c',
    wasm: '7f96ba429479003949f08bb6162b0e8dc83443c5e41b5ff2ab278012c7b655fe',
  },
  blastall: {
    js: '92aabbcbe79d948613965331816f1d8643ab9cdf08357d36f22f112464c1bdb2',
    wasm: 'f7f4e1b6ee56625f2f42ef9d278c5f270a7ade09aef11753c3e248c007d2c139',
  },
  formatdb: {
    js: '3ed2b214d7c540b5c85babd88932f8193d1dfffb03fa1da013da3a7ea98a41a7',
    wasm: 'ab867d4eabccde92b4a1e2452d5156d2838f4e7051828104f50cf7a4dbc0df63',
  },
} as const;

type BlastAssetName = keyof typeof BLAST_ASSET_HASHES;

// Cache module factories and WASM binaries
let formatdbFactory: BlastModuleFactory | null = null;
let formatdbWasmBinary: ArrayBuffer | null = null;
let blastallFactory: BlastModuleFactory | null = null;
let blastallWasmBinary: ArrayBuffer | null = null;

// Cache the formatdb index for the current reference
let cachedRefName: string | null = null;
let cachedRefSequence: string | null = null;
let cachedDbFiles: Map<string, Uint8Array> | null = null;

async function loadModuleFactory(name: BlastAssetName): Promise<{ factory: BlastModuleFactory; wasmBinary: ArrayBuffer }> {
  // Include the expected digest in the URL so a newly deployed worker never
  // receives an older glue or WASM response from the browser/CDN cache.
  const jsUrl = `/wasm/blast/${name}.js?v=${BLAST_ASSET_HASHES[name].js}`;
  const wasmUrl = `/wasm/blast/${name}.wasm?v=${BLAST_ASSET_HASHES[name].wasm}`;
  const [jsResponse, wasmResponse] = await Promise.all([
    fetch(jsUrl),
    fetch(wasmUrl),
  ]);

  if (!jsResponse.ok) throw new Error(`Failed to fetch ${name}.js: ${jsResponse.status}`);
  if (!wasmResponse.ok) throw new Error(`Failed to fetch ${name}.wasm: ${wasmResponse.status}`);

  const [moduleBinary, wasmBinary] = await Promise.all([
    jsResponse.arrayBuffer(),
    wasmResponse.arrayBuffer()
  ]);

  await Promise.all([
    verifySha256(`${name}.js`, moduleBinary, BLAST_ASSET_HASHES[name].js),
    verifySha256(`${name}.wasm`, wasmBinary, BLAST_ASSET_HASHES[name].wasm),
  ]);

  // Import the exact bytes that passed integrity verification. A blob module
  // avoids a second network request and prevents Vite's development server
  // from treating a public runtime asset as source code. This remains CSP-safe
  // because it does not evaluate a string with Function or eval.
  const moduleUrl = URL.createObjectURL(new Blob([moduleBinary], { type: 'text/javascript' }));
  let moduleNamespace: { default?: BlastModuleFactory };
  try {
    moduleNamespace = await import(/* @vite-ignore */ moduleUrl) as {
      default?: BlastModuleFactory;
    };
  } finally {
    URL.revokeObjectURL(moduleUrl);
  }
  const factory = moduleNamespace.default;
  if (typeof factory !== 'function') {
    throw new Error(`${name}.js did not export an Emscripten module factory`);
  }
  return { factory, wasmBinary };
}

async function initializeBlast() {
  if (formatdbFactory && blastallFactory) {
    return;
  }

  console.log('[Alignment Worker] Loading BLAST modules...');
  const [formatdb, blastall] = await Promise.all([
    loadModuleFactory('formatdb'),
    loadModuleFactory('blastall')
  ]);

  formatdbFactory = formatdb.factory;
  formatdbWasmBinary = formatdb.wasmBinary;
  blastallFactory = blastall.factory;
  blastallWasmBinary = blastall.wasmBinary;

  console.log('[Alignment Worker] BLAST modules ready');
}

async function createModuleInstance(factory: BlastModuleFactory, wasmBinary: ArrayBuffer): Promise<BlastModule> {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const mod = await factory({
    wasmBinary: wasmBinary.slice(0),
    print: (text: string) => { stdout.push(text); },
    printErr: (text: string) => { stderr.push(text); },
    noInitialRun: true
  });
  mod._stdout = stdout;
  mod._stderr = stderr;
  return mod;
}

async function buildDatabase(referenceName: string, referenceSeq: string): Promise<Map<string, Uint8Array>> {
  // Return cached index if reference hasn't changed
  if (cachedRefName === referenceName && cachedRefSequence === referenceSeq && cachedDbFiles) {
    console.log('[Alignment Worker] Using cached formatdb index');
    return cachedDbFiles;
  }

  console.log('[Alignment Worker] Building formatdb index...');
  const t1 = performance.now();

  const db = await createModuleInstance(formatdbFactory!, formatdbWasmBinary!);
  db.FS.writeFile('/ref.fna', `>${referenceName}\n${referenceSeq}\n`);

  try {
    db.callMain(['-i', '/ref.fna', '-p', 'F', '-n', '/ref']);
  } catch {
    // formatdb calls exit() which may throw
  }

  const errOutput = db._stderr.join('\n');
  if (errOutput.includes('FATAL') || errOutput.includes('ERROR')) {
    throw new Error(`formatdb failed: ${errOutput}`);
  }

  // Collect database files
  const dbFiles = new Map<string, Uint8Array>();
  const allFiles = db.FS.readdir('/') as string[];
  for (const f of allFiles) {
    if (f.startsWith('ref.')) {
      dbFiles.set(f, db.FS.readFile('/' + f));
    }
  }

  const t2 = performance.now();
  console.log(`[Alignment Worker] formatdb: ${dbFiles.size} files, ${Math.round(t2 - t1)}ms`);

  if (dbFiles.size === 0) {
    throw new Error('formatdb produced no output files');
  }

  // Cache for reuse with other queries against same reference
  cachedRefName = referenceName;
  cachedRefSequence = referenceSeq;
  cachedDbFiles = dbFiles;

  return dbFiles;
}

function parseBlast6Output(output: string, queryName: string, refLength: number): AlignmentResult {
  const hits: AlignmentHit[] = [];
  const lines = output.trim().split('\n').filter(Boolean);

  for (const line of lines) {
    if (line.startsWith('#') || line.trim() === '') continue;

    const fields = line.trim().split(/\s+/);
    if (fields.length < 12) continue;

    const [, , identity, alignLen, , , qStart, qEnd, sStart, sEnd, , bitScore] = fields;

    // BLAST m8: coordinates are 1-based
    // Strand is determined by whether sstart > send
    const sS = parseInt(sStart);
    const sE = parseInt(sEnd);
    const qS = parseInt(qStart);
    const qE = parseInt(qEnd);

    const strand = sS <= sE ? '+' : '-';
    const refStart = Math.min(sS, sE) - 1; // Convert to 0-based
    const refEnd = Math.max(sS, sE);
    const queryStart = Math.min(qS, qE) - 1;
    const queryEnd = Math.max(qS, qE);

    if (refEnd > refLength) continue;

    hits.push({
      queryName,
      refStart,
      refEnd,
      queryStart,
      queryEnd,
      percentIdentity: parseFloat(identity),
      alignmentLength: parseInt(alignLen),
      strand: strand as '+' | '-',
      score: parseFloat(bitScore)
    });
  }

  console.log(`[Alignment Worker] Parsed ${hits.length} hits from ${lines.length} BLAST6 lines`);

  return {
    queryId: `query_${Date.now()}`,
    queryName,
    queryLength: 0,
    totalHits: hits.length,
    hits,
    metadata: {
      timestamp: Date.now(),
      alignerVersion: 'BLAST',
      parameters: {}
    }
  };
}

let blastnModule: { factory: BlastModuleFactory; compiled: WebAssembly.Module } | undefined;

async function runBlastPlus(reference: string, query: string, options = '') {
  const args = blastPlusArgs(options);
  if (!blastnModule) {
    const { factory, wasmBinary } = await loadModuleFactory('blastn');
    blastnModule = { factory, compiled: await WebAssembly.compile(wasmBinary) };
  }

  const { factory, compiled } = blastnModule;
  const stdout: string[] = [];
  const stderr: string[] = [];
  // BioWasm uses instantiateWasm instead of the legacy wasmBinary option.
  const instance = await factory({
    instantiateWasm: (imports, ready) => ready(new WebAssembly.Instance(compiled, imports)),
    print: line => stdout.push(line),
    printErr: line => stderr.push(line),
    noInitialRun: true,
  });
  // Each ring compares one query with a single (possibly concatenated) subject.
  instance.FS.writeFile('/ref.fa', `>${reference}\n`);
  instance.FS.writeFile('/query.fa', `>${query}\n`);
  const status = instance.callMain(args);
  if (status) throw new Error(`BLAST+ blastn failed: ${stderr.join('\n') || status}`);
  return stdout.join('\n');
}

async function alignGenomes(
  referenceName: string,
  referenceSeq: string,
  queryName: string,
  querySeq: string,
  params: PipelineParams
): Promise<{ alignmentResult: AlignmentResult; rawOutput: string }> {
  console.log(`[Alignment Worker] alignGenomes: ${queryName} (${querySeq.length}bp query, ${referenceSeq.length}bp ref)`);
  if (params.blastEngine === 'plus') {
    const rawOutput = await runBlastPlus(
      `${referenceName.replace(/\s+/g, '_')}\n${referenceSeq}`,
      `${queryName.replace(/\s+/g, '_')}\n${querySeq}`,
      params.blastPlusOptions,
    );
    const alignmentResult = parseBlast6Output(rawOutput, queryName, referenceSeq.length);
    alignmentResult.queryLength = querySeq.length;
    alignmentResult.metadata.alignerVersion = 'BLAST+ 2.17.0';
    alignmentResult.metadata.parameters = params;
    return { alignmentResult, rawOutput };
  }
  await initializeBlast();

  const refUpper = referenceSeq.toUpperCase();
  const queryUpper = querySeq.toUpperCase();

  // Step 1: Build formatdb index (cached if same reference)
  const dbFiles = await buildDatabase(referenceName, refUpper);

  // Step 2: Run blastall (blastn) alignment
  console.log('[Alignment Worker] Running blastn...');
  const t1 = performance.now();

  const al = await createModuleInstance(blastallFactory!, blastallWasmBinary!);

  // Write database files into blastall's filesystem
  for (const [name, data] of dbFiles) {
    al.FS.writeFile('/' + name, data);
  }
  al.FS.writeFile('/query.fna', `>${queryName}\n${queryUpper}\n`);

  const program = params?.blastProgram || 'blastn';
  const args = ['-p', program, '-d', '/ref', '-i', '/query.fna', '-m', '8', '-e', '1e-5', '-F', 'F', '-b', '1000000', '-v', '0'];

  // Add custom blastall options if provided
  if (params?.alignerOptions?.trim()) {
    const customArgs = params.alignerOptions.trim().split(/\s+/);
    args.push(...customArgs);
  }

  try {
    al.callMain(args);
  } catch {
    // blastall calls exit() which may throw
  }

  const t2 = performance.now();
  console.log(`[Alignment Worker] blastn: ${Math.round(t2 - t1)}ms`);

  const errOutput = al._stderr.join('\n');
  if (errOutput.includes('FATAL') || errOutput.includes('ERROR')) {
    throw new Error(`blastall failed: ${errOutput}`);
  }

  const output = al._stdout.join('\n');

  const alignmentResult = parseBlast6Output(output, queryName, refUpper.length);
  alignmentResult.queryLength = querySeq.length;
  console.log(`[Alignment Worker] ${alignmentResult.totalHits} hits`);

  return { alignmentResult, rawOutput: output };
}

type AlignmentWorkerRequest =
  | { type: 'init'; plus: boolean }
  | {
      type: 'align';
      referenceName: string;
      referenceSeq: string;
      queryName: string;
      querySeq: string;
      params: PipelineParams;
    };

// Worker message handler
self.onmessage = async (event: MessageEvent<AlignmentWorkerRequest>) => {
  const request = event.data;
  console.log('[Alignment Worker] Received message:', request.type);

  try {
    if (request.type === 'init') {
      if (!request.plus) await initializeBlast();
      self.postMessage({ type: 'initialized' });
    } else {
      console.log(`[Alignment Worker] Starting alignment: ${request.queryName}`);
      const { alignmentResult, rawOutput } = await alignGenomes(
        request.referenceName,
        request.referenceSeq,
        request.queryName,
        request.querySeq,
        request.params,
      );
      self.postMessage({ type: 'aligned', result: alignmentResult, rawOutput });
    }
  } catch (error) {
    console.error('[Alignment Worker] Error caught:', error);
    const msg = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    self.postMessage({ type: 'error', error: msg, stack });
  }
};
