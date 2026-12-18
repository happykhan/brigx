import { readFileText } from './fileAccess';

// Bound decompression independently of the much smaller public URL download limit.
const MAX_EXPANDED = 128 * 1024 * 1024;

export async function sessionBlob(json: string, compress: boolean): Promise<Blob> {
  const blob = new Blob([json], { type: 'application/json' });
  if (!compress) return blob;
  if (blob.size > MAX_EXPANDED) throw new Error('Session exceeds 128 MiB. Use Save session for plain JSON.');
  const stream = blob.stream().pipeThrough(new CompressionStream('gzip'));
  return new Response(stream, { headers: { 'Content-Type': 'application/gzip' } }).blob();
}

export async function readSessionFile(file: File): Promise<string> {
  if (!file.name.toLowerCase().endsWith('.gz')) return readFileText(file);
  if (typeof DecompressionStream === 'undefined') throw new Error('Unzip this file before opening it in this browser.');
  let bytes = 0;
  const stream = file.stream().pipeThrough(new DecompressionStream('gzip'))
    .pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > MAX_EXPANDED) throw new Error('Expanded session exceeds 128 MiB. Unzip the file before opening it.');
        controller.enqueue(chunk);
      },
    }));
  return new Response(stream).text();
}
