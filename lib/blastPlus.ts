export function blastPlusArgs(options: string): string[] {
  const flags = new Map([['-evalue', '1e-5'], ['-dust', 'no']]);
  const allowed = new Set([
    '-word_size', '-evalue', '-dust', '-max_hsps', '-gapopen', '-gapextend', '-strand',
    '-task', '-perc_identity', '-reward', '-penalty',
  ]);

  // Keep file access, local execution and the 12-column output under BRIGX control.
  const tokens = options.trim().split(/\s+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i += 2) {
    const flag = tokens[i];
    const value = tokens[i + 1];
    if (!allowed.has(flag)) throw new Error(`Unsupported BLAST+ blastn option: ${flag}`);
    if (!value || /^-[a-z]/i.test(value)) throw new Error(`Missing value for ${flag}`);
    flags.set(flag, value);
  }

  return ['-query', '/query.fa', '-subject', '/ref.fa', '-outfmt', '6', ...Array.from(flags).flat()];
}
