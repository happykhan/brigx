import { describe, expect, it } from 'vitest';
import { blastPlusArgs } from '@/lib/blastPlus';
import { createAlignmentCacheKey } from '@/lib/controller';
import type { PipelineParams, RingConfig } from '@/lib/types';

describe('BLAST+ options', () => {
  it('overrides defaults once and accepts signed scores', () => {
    const args = blastPlusArgs('-evalue 1e-3 -penalty -2');
    expect(args.slice(-6)).toEqual(['-evalue', '1e-3', '-dust', 'no', '-penalty', '-2']);
    expect(args).not.toContain('1e-5');
  });

  it.each(['-outfmt 5', '-remote', '-W 11', '-word_size', '-subject other.fa'])(
    'rejects %s', options => expect(() => blastPlusArgs(options)).toThrow(),
  );

  it('keys results by engine and active options only', () => {
    const file = new File([''], 'ref.fa');
    const ring = { id: '1', files: [file], legendText: 'query' } as RingConfig;
    const key = (params: Partial<PipelineParams>) => createAlignmentCacheKey(file, ring, params as PipelineParams);
    expect(key({})).toBe(key({ blastEngine: 'legacy' }));
    expect(key({})).not.toBe(key({ blastEngine: 'plus' }));
    expect(key({ blastEngine: 'plus' })).toBe(key({ blastEngine: 'plus', alignerOptions: '-W 11' }));
    expect(key({ blastEngine: 'plus' })).not.toBe(key({ blastEngine: 'plus', blastPlusOptions: '-dust yes' }));
  });
});
