# Benchmarks

## Browser viewer (Node 24)

Run from the repository root after `npm ci` and `npx playwright install chromium firefox`:

```bash
npm run bench:viewer
npm run bench:viewer -- firefox
node benchmarks/compare-viewer.mjs chromium
node benchmarks/compare-viewer.mjs firefox
npm run build
npm run bench:viewer -- chromium out/examples/landing.json
```

The harness bundles the current Canvas renderer and uses the checked-in session by default.
It measures synchronous JSON parsing plus initial drawing, redraw calls, and batches of 100
pointer lookups. It discards three warm-ups per operation. These durations exclude network,
React, frame scheduling and GPU presentation. Compare hashes only on the same browser build,
OS and fonts. The benchmark checks that resetting the view restores the initial canvas.

`compare-viewer.mjs` builds the same renderer twice: once using the independent per-arc
painting loop from v0.11.0 and once using the current track painter. It fails if PNG hashes
differ at the initial view, 1.2× pan, 4× pan or moved legend, or if any of 4,096 tooltip
responses differ. The `redraw` and `zoomed` timings cover 1.2× and 4× respectively.

Chromium also collects garbage before and after 14 replacements and fails above 5% retained
JS heap growth. The harness keeps its input string for replay. These numbers include that
string and exclude GPU buffers, native browser allocations and peak process memory.

### Offline hover experiment

Optional, outside the app and CI. With Node 24 on PATH:

```bash
uv run --python 3.12 --with openevolve==0.4.1 python benchmarks/evolve_hover.py
```

This uses OpenEvolve's program database and parent selection with a local integer mutation
operator. No model API, generated source or private input is involved. Each candidate must
return the same tooltip objects as a reverse paint-order scan for 4,096 probes. The score
is the reciprocal of median index build plus probe time over nine measured runs in Node.
The default of 448 angular buckets trades a small timing difference for fewer buckets than
the fastest candidate in the sample run. Small or heavily overlapping scenes fall back to
a linear scan. Recheck browser timings and memory before changing this based on one fixture.

## Historical scripts

This directory contains development benchmark and analysis scripts used during BRIGx development. These are not part of the main application and are not required for running or building BRIGx.

## Scripts

- **ALIGNMENT_ANALYSIS.py** — Analyses alignment output files for quality metrics.
- **benchmark_alignment.py** — Benchmarks alignment performance against reference datasets.
- **quick_benchmark.py** — Quick benchmark for rapid iteration during development.
- **quick_test_lastz.py** — Quick smoke-test for the lastz aligner integration.
- **test_gapped.py** — Tests gapped alignment behaviour.

## Prerequisites

- Python 3.8+
- lastz (must be available on PATH)

## Usage

Run individual scripts directly:

```bash
python benchmarks/benchmark_alignment.py
```

These scripts are intended for developer use only and may require specific input files or environment configuration.
