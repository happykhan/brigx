# Changelog

BRIGX follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Release Please updates this file from conventional commits.

## [0.11.1](https://github.com/happykhan/brigx/compare/v0.11.0...v0.11.1) (2026-12-18)


### Performance Improvements

* reuse Canvas state and skip offscreen arcs during redraws ([#62](https://github.com/happykhan/brigx/issues/62)) ([ee4f7eb](https://github.com/happykhan/brigx/commit/ee4f7eb6ca408735bd10fda2b01353e9bf7af62a))

## [0.11.0](https://github.com/happykhan/brigx/compare/v0.10.0...v0.11.0) (2026-12-18)


### Features

* record build commits in sessions and diagnostics and automate releases ([#60](https://github.com/happykhan/brigx/issues/60)) ([a832612](https://github.com/happykhan/brigx/commit/a832612b730c796db184cccc04c614590878f7ac))

## [0.10.0](https://github.com/happykhan/brigx/releases/tag/v0.10.0) (2026-12-18)

### Added
- Public session links for GitLab.com, GitHub Gists and Zenodo, alongside GitHub.
- Compact session JSON, optional local gzip saves and keyboard navigation for plots.
- Hover details for uncovered intervals, an illustrated user manual and a practice dataset.
- Browser performance benchmarks and regression tests for rendering and session compatibility.

### Changed
- New comparisons default to BLAST+ 2.17.0 (megablast). Saved sessions retain their engine, with Legacy 2.2.26 used for sessions predating the selector.
- Faster panning, zooming and hover lookups, a smaller homepage example and stronger validation of imported plots.

### Fixed
- Long arcs and font fallbacks in SVG exports.

## Earlier changes through 0.9.6

### Added
- Bakta `.gbff` and GFF3 feature import support.
- A desktop floating Ring Configuration panel with drag, resize, minimise, dock, close and session-persisted dimensions.
- A plot centre control and correctly scaled legend dragging.
- Direct HEX colour entry for comparison rings.
- Explanatory average-identity tooltip in the statistics panel.
- Named Inkscape-compatible SVG groups and top-level gradient definitions.
- Actionable recovery guidance when a browser loses access to a selected file.
- Regression coverage for GFF3, file access, editable SVG output, and annotation editing/paste/deletion.

### Changed
- Replaced the temporary editor preview action with a top-level read-only **Viewer** at `/viewer` for public URLs and local result/session files, including the result statistics and saved BLAST-output downloads.
- Settings and output panels now remain usable together on laptop screens.
- Annotation editing now preserves manual edits and spreadsheet paste, with reliable row deletion and reset.
- SVG and PNG exports preserve the preview zoom, pan, and dragged legend positions.
- BED inputs are routed through the graph parser as advertised.
- Browser workers and the alignment interface now use strict TypeScript types.
- Production DOMPurify is pinned to the patched release.

### Removed
- Automatic display of CDS annotations embedded in GenBank and GBFF reference files; annotations are now added explicitly as custom ring overlays.
- `@biowasm/aioli` dependency — unused since BRIGx ships its own custom WASM build.

### Moved
- Python benchmark/analysis scripts (`ALIGNMENT_ANALYSIS.py`, `benchmark_alignment.py`, `quick_benchmark.py`, `quick_test_lastz.py`, `test_gapped.py`) moved from repo root to `benchmarks/`.

## [0.5.5] — prior release

Initial tracked version. See git history for earlier changes.
