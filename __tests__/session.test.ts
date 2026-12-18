/**
 * Tests for session save/load and profile import/export.
 */

import { describe, it, expect } from 'vitest';
import { BUILD_COMMIT } from '@/lib/version';
import { exportSession, importSession, exportProfile, importProfile } from '@/lib/session';
import type { PipelineParams, Annotation } from '@/lib/types';

const mockParams: PipelineParams = {
  minIdentity: 70,
  minAlignmentLength: 100,
  colorScheme: 'blue-red',
  forceAlignment: false,
  alignerOptions: '-W 28'
};

const mockImageConfig = {
  title: 'Test Image',
  innerRadius: 150,
  ringWidth: 24,
  gcRingWidth: 20,
  ringSpacing: 2,
  legendFontSize: 10,
  scaleFontSize: 10,
  titleFontSize: 18,
  labelFontSize: 9
};

const mockPlot = {
  reference: { name: 'reference.fna', length: 1200 },
  rings: [],
  config: { minIdentity: 70, minAlignmentLength: 100 },
};

describe('Session Export/Import', () => {
  it('should export and re-import a session', () => {
    const rings = [
      {
        id: 'ring-1',
        legendText: 'K12',
        color: '#ff0000',
        upperThreshold: 90,
        lowerThreshold: 70,
        files: [{ name: 'K12.fna' } as File]
      },
      {
        id: 'ring-2',
        legendText: 'CFT073',
        color: '#0000ff',
        upperThreshold: 90,
        lowerThreshold: 70,
        files: [{ name: 'CFT073.fna' } as File, { name: 'UTI89.fna' } as File]
      }
    ];

    const annotations: Record<string, Annotation[]> = {
      'ring-1': [
        { id: 'ann-1', start: 100, end: 200, label: 'Gene1', shape: 'arrow-forward', color: '#ff0000' }
      ]
    };

    const referenceAnnotations: Annotation[] = [
      { id: 'ref-1', start: 10, end: 50, label: 'Reference gene', shape: 'arrow-forward' },
    ];
    const json = exportSession(
      '0.2.0',
      'reference.fna',
      rings,
      annotations,
      mockParams,
      mockImageConfig,
      referenceAnnotations,
      mockPlot,
    );
    const session = importSession(json);

    expect(session.version).toBe('0.2.0');
    expect(session.buildCommit).toBe(BUILD_COMMIT ?? undefined);
    expect(session.referenceFileName).toBe('reference.fna');
    expect(session.rings).toHaveLength(2);
    expect(session.rings[0].legendText).toBe('K12');
    expect(session.rings[0].fileNames).toEqual(['K12.fna']);
    expect(session.rings[1].fileNames).toEqual(['CFT073.fna', 'UTI89.fna']);
    expect(session.rings[0].annotations).toHaveLength(1);
    expect(session.rings[0].annotations[0].label).toBe('Gene1');
    expect(session.referenceAnnotations).toEqual(referenceAnnotations);
    expect(session.params.minIdentity).toBe(70);
    expect(session.params.alignerOptions).toBe('-W 28');
    expect(session.imageConfig.title).toBe('Test Image');
    expect(session.type).toBe('brigx-session');
    expect(session.schemaVersion).toBe(1);
    expect(session.result?.plot).toEqual(mockPlot);
  });

  it('should reject invalid session JSON', () => {
    const saved = JSON.parse(exportSession('0.10.0', 'ref.fa', [], {}, mockParams, mockImageConfig));
    expect(() => importSession(JSON.stringify({ ...saved, result: null }))).toThrow('Invalid BRIGX result file');
    expect(() => importSession(JSON.stringify({ ...saved, buildCommit: 'not a commit' }))).toThrow('Invalid BRIGX session file');
    expect(() => importSession('{}')).toThrow('Invalid BRIGX session file');
    expect(() => importSession('not json')).toThrow();
    expect(() => importSession(JSON.stringify({
      version: '0.2.0',
      timestamp: Date.now(),
      referenceFileName: 'ref.fna',
      rings: [{ id: 'ring-1' }],
      params: mockParams,
      imageConfig: mockImageConfig,
    }))).toThrow('Invalid BRIGX session file');
  });

  it('should include timestamp', () => {
    const json = exportSession('0.2.0', 'ref.fna', [], {}, mockParams, mockImageConfig);
    const session = importSession(json);

    expect(session.timestamp).toBeGreaterThan(0);
    expect(session.timestamp).toBeLessThanOrEqual(Date.now());
  });

  it('should keep loading legacy sessions without an embedded result', () => {
    const legacy = JSON.parse(exportSession('0.2.0', 'ref.fna', [], {}, mockParams, mockImageConfig));
    delete legacy.type;
    delete legacy.schemaVersion;
    delete legacy.result;
    delete legacy.buildCommit;

    expect(importSession(JSON.stringify(legacy)).result).toBeUndefined();
  });
});

describe('Profile Export/Import', () => {
  it('should export and re-import a profile', () => {
    const json = exportProfile('0.2.0', mockImageConfig);
    const config = importProfile(json);

    expect(config.title).toBe('Test Image');
    expect(config.innerRadius).toBe(150);
    expect(config.ringWidth).toBe(24);
  });

  it('should reject invalid profile JSON', () => {
    expect(() => importProfile('{}')).toThrow('Invalid BRIGX profile file');
    expect(() => importProfile('{"imageConfig":{"title":"Incomplete"}}')).toThrow('Invalid BRIGX profile file');
  });
});

it('preserves both engines’ options and rejects unknown engines', () => {
  const params = { ...mockParams, blastEngine: 'plus' as const, blastPlusOptions: '-word_size 16' };
  const json = exportSession('0.9.6', 'ref.fa', [], {}, params, mockImageConfig, [], mockPlot);
  expect(importSession(json).params).toEqual(params);
  const invalid = JSON.parse(json);
  invalid.params.blastEngine = 'unknown';
  expect(() => importSession(JSON.stringify(invalid))).toThrow();
});
