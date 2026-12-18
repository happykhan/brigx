import type { ImagePropertiesConfig } from '@/components/ImageProperties';
import type { CircularPlotData } from './types';

export const RESULT_SNAPSHOT_TYPE = 'brigx-result';
export const RESULT_SNAPSHOT_SCHEMA_VERSION = 1;

export interface ResultSnapshot {
  type: typeof RESULT_SNAPSHOT_TYPE;
  schemaVersion: typeof RESULT_SNAPSHOT_SCHEMA_VERSION;
  createdAt: number;
  title: string;
  description?: string;
  plot: CircularPlotData;
  imageConfig: ImagePropertiesConfig;
}

interface LegacyPublication {
  title: string;
  description?: string;
  plot: CircularPlotData;
  imageConfig: ImagePropertiesConfig;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionalList(value: unknown, check: (item: unknown) => boolean): boolean {
  return value === undefined || (Array.isArray(value) && value.every(check));
}

function interval(value: unknown): value is Record<string, unknown> {
  return isRecord(value) && Number.isFinite(value.start) && Number.isFinite(value.end);
}

function annotation(value: unknown): boolean {
  return interval(value) && typeof value.label === 'string' && typeof value.shape === 'string'
    && (value.color === undefined || typeof value.color === 'string');
}

function hasRingShape(ring: unknown): boolean {
  return isRecord(ring) && typeof ring.queryId === 'string' && typeof ring.queryName === 'string'
    && typeof ring.visible === 'boolean' && typeof ring.color === 'string'
    && isRecord(ring.statistics) && Number.isFinite(ring.statistics.meanIdentity)
    && Number.isFinite(ring.statistics.genomeCoverage)
    && (ring.alignmentOutput === undefined || typeof ring.alignmentOutput === 'string')
    && optionalList(ring.annotations, annotation)
    && optionalList(ring.graphPoints, point => interval(point) && Number.isFinite(point.value))
    && Array.isArray(ring.hits) && ring.hits.every(hit => isRecord(hit)
      && Number.isFinite(hit.refStart) && Number.isFinite(hit.refEnd)
      && Number.isFinite(hit.percentIdentity) && Number.isFinite(hit.alignmentLength));
}

function hasPlotShape(value: unknown): value is CircularPlotData {
  if (!isRecord(value) || !isRecord(value.reference) || !isRecord(value.config)) return false;
  return typeof value.reference.name === 'string'
    && typeof value.reference.length === 'number'
    && Number.isFinite(value.reference.length)
    && value.reference.length > 0
    && optionalList(value.reference.gcContent, Number.isFinite)
    && optionalList(value.reference.gcSkew, Number.isFinite)
    && optionalList(value.reference.annotations, annotation)
    && optionalList(value.reference.contigs, item => interval(item) && typeof item.name === 'string')
    && optionalList(value.reference.features, item => interval(item) && typeof item.type === 'string'
      && (item.name === undefined || typeof item.name === 'string')
      && (item.product === undefined || typeof item.product === 'string'))
    && optionalList(value.reference.cds, item => isRecord(item) && typeof item.name === 'string'
      && Array.isArray(item.segments) && item.segments.every(interval))
    && Array.isArray(value.rings) && value.rings.every(hasRingShape)
    && Number.isFinite(value.config.minIdentity)
    && Number.isFinite(value.config.minAlignmentLength);
}

function hasImageConfigShape(value: unknown): value is ImagePropertiesConfig {
  if (!isRecord(value) || typeof value.title !== 'string') return false;
  const numericFields = [
    'innerRadius', 'ringWidth', 'gcRingWidth', 'ringSpacing',
    'legendFontSize', 'scaleFontSize', 'titleFontSize', 'labelFontSize',
  ];
  return numericFields.every(field => typeof value[field] === 'number' && Number.isFinite(value[field]));
}

export function createResultSnapshot(
  plot: CircularPlotData,
  imageConfig: ImagePropertiesConfig,
): ResultSnapshot {
  return {
    type: RESULT_SNAPSHOT_TYPE,
    schemaVersion: RESULT_SNAPSHOT_SCHEMA_VERSION,
    createdAt: Date.now(),
    title: imageConfig.title.trim() || plot.reference.name || 'BRIGX comparison',
    plot,
    imageConfig,
  };
}

/** Parse both versioned result files and the original checked-in publication format. */
export function parseResultSnapshot(value: unknown): ResultSnapshot {
  if (!isRecord(value)
    || typeof value.title !== 'string'
    || (value.description !== undefined && typeof value.description !== 'string')
    || !hasPlotShape(value.plot)
    || !hasImageConfigShape(value.imageConfig)) {
    throw new Error('Invalid BRIGX result file');
  }

  if (value.type === undefined) {
    if (value.schemaVersion !== undefined && value.schemaVersion !== RESULT_SNAPSHOT_SCHEMA_VERSION) {
      throw new Error('Unsupported BRIGX result version');
    }
    const legacy = value as unknown as LegacyPublication;
    const legacyCreatedAt = typeof value.createdAt === 'string'
      ? Date.parse(value.createdAt)
      : value.createdAt;
    return {
      type: RESULT_SNAPSHOT_TYPE,
      schemaVersion: RESULT_SNAPSHOT_SCHEMA_VERSION,
      createdAt: typeof legacyCreatedAt === 'number' && Number.isFinite(legacyCreatedAt) ? legacyCreatedAt : 0,
      title: legacy.title,
      description: legacy.description,
      plot: legacy.plot,
      imageConfig: legacy.imageConfig,
    };
  }

  if (value.type !== RESULT_SNAPSHOT_TYPE
    || value.schemaVersion !== RESULT_SNAPSHOT_SCHEMA_VERSION
    || typeof value.createdAt !== 'number'
    || !Number.isFinite(value.createdAt)) {
    throw new Error('Unsupported BRIGX result version');
  }

  return value as unknown as ResultSnapshot;
}

export function parseResultSnapshotJson(json: string): ResultSnapshot {
  return parseResultSnapshot(JSON.parse(json));
}

export function resultSnapshotFilename(snapshot: ResultSnapshot): string {
  const slug = snapshot.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'comparison';
  return `${slug}.brigx-result.json`;
}
