# Read the rings and BLAST results

Start with one reference position and follow it outwards. A single radial line crosses the reference scale, the optional composition tracks and each query. Everything on that line refers to the same reference position.

## Identify the tracks

| Track | What changes around the circle? |
|---|---|
| GC content | The fraction of G and C bases in each reference window. Bars above 50% extend outwards and bars below 50% extend inwards. |
| GC skew | The balance between G and C, calculated as `(G − C) / (G + C)`. Green is positive and purple is negative. A window with neither base is assigned zero. |
| Query | Colour intensity represents the percent identity of a local match. The colour scale belongs to the ring. |
| Graph | Bar height represents a numerical value, for example read depth. Check the maximum used for that ring. |
| Annotation | An interval supplied by the user or imported from a feature file. |

The GC tracks describe the **reference**. If all queries have a gap in one place, the reference can still have GC bars there. Runs of Ns in the reference also affect the GC fraction.

## Distinguish coverage from identity

**Coverage** is the percentage of the reference covered by at least one qualifying match. BRIGX counts an overlapping reference base once for coverage.

**Avg Identity** is a weighted mean of the qualifying hits’ percentage identities. Each hit is weighted by its span on the reference. Overlapping hits can therefore contribute more than once. This number is a summary of local matches and should not be reported as a whole-genome ANI estimate.

For example, suppose a 10,000 bp reference has two qualifying matches:

| Reference bases | Span | Identity |
|---|---:|---:|
| 1–4,000 | 4,000 bp | 100% |
| 3,001–5,000 | 2,000 bp | 85% |

They overlap by 1,000 bp. The union covers bases 1–5,000, so coverage is **50%**. Average identity is **95%**, calculated as `(4000 × 100 + 2000 × 85) / 6000`. Increasing the minimum identity to 90% excludes the second match from Statistics. Coverage falls to 40% while average identity rises to 100%.

## Three settings that are easy to confuse

1. **BLAST Options** influence which alignments the search returns.
2. **Minimum Identity** and **Minimum Alignment Length** determine which hits contribute to Statistics. Run again after changing them.
3. **Lower Threshold** and **Upper Threshold** on a ring determine the colours. With limits of 70 and 90, a hit at 70% is white, an 80% hit is halfway between white and the ring colour, and a hit at 90% or above has full colour.

!!! note "Why can the plot and Statistics disagree?"
    BRIGX 0.9.6 retains all returned matches for drawing and download. A short match can be visible even though it contributes nothing to Statistics. A match can also count towards coverage yet appear white at the ring’s lower threshold. Longer arcs can cover shorter matches inside them. Inspect the tabular results before counting intervals from the figure.

## Inspect a gap

1. Hover over a blank area at the radius of the query ring. A true gap in the returned matches shows **Unaligned reference interval**. If you see identity information instead, check the lower colour threshold.
2. Record the interval and ring name. For a GenBank reference the tooltip can also give overlapping coding sequences where available.
3. Find the ring in **Statistics** and select **Download**. Open the tab-separated file. Check the subject columns for matches across the interval.
4. Compare the same interval in other queries and, if available, a [read-depth track](guides/graphs-and-assemblies.md).

Try this in the [published example](https://brigx.genomicx.org/publication/ecoli-comparison). On the inner comparison ring just before the top of the circle, near 4.9 Mb, look for **4,883,500–4,919,352**. The interval spans 35,853 bp. This saved example lacks reference CDS annotations. Missing annotation information alone tells you nothing about the presence of genes there.

## Read the downloaded table

Each row represents a local alignment. A ring may have many rows for one query. The header begins with `#query`.

| Columns | Meaning |
|---|---|
| 1–2 | Query and subject identifiers. BRIGX uses the reference as the subject. |
| 3–6 | Percent identity, alignment length, mismatches and gap openings. |
| 7–8 | Query start and end in the combined query sequence. |
| 9–10 | Subject start and end on the reference. A decreasing pair indicates the reverse orientation for a nucleotide match. |
| 11–12 | E-value and bit score. |

BLAST coordinates are one-based and include both ends. A subject match from 2100 back to 2001 spans 100 reference bases. Its alignment length can differ from the reference span when gaps occur.

### E-values and bit scores

An E-value estimates how many chance matches of this score or better to expect for the search space. Smaller values indicate stronger evidence against a chance match. A bit score is a scaled alignment score, with larger scores indicating stronger matches. Neither quantity is a percentage identity. A short perfect match and a long imperfect one can rank differently by these measures.

## Reproduce the search

The first comparison uses BLAST+ with its default megablast task. The three-genome *E. coli* example specifies Legacy to reproduce the published figures in this manual. Both use an E-value threshold of `1e-5` and disable low-complexity filtering by default. BRIGX manages the input files and output format.

| Purpose | Legacy option | BLAST+ equivalent where available |
|---|---|---|
| Set the E-value threshold | `-e 1e-5` | `-evalue 1e-5` |
| Enable nucleotide low-complexity filtering | `-F T` | `-dust yes` |
| Set word size | `-W 11` | `-word_size 11` |

Use the examples in the help beside **BLAST Options** for the selected engine. A change of engine can change scoring, search defaults and the number of secondary hits. Record the engine and options alongside your result.

## Low-complexity sequence

Low-complexity masking can suppress matches in repetitive regions. With masking disabled, a repeat may match several positions. Compare the same region with the original settings and one changed option, then inspect hit lengths and positions before deciding which interpretation fits.

## What a blank region can mean

A gap may reflect missing query sequence, divergence, unknown bases, a break in a draft assembly, the search settings or a white colour on the ring. A region found only in the query cannot appear on this reference scale. Swap reference and query in a separate run to examine those positions.

!!! tip "Check before interpreting"
    Lower the identity or length threshold, inspect assembly coverage, and compare more than one query before describing a region as absent.

## Choosing a BLAST engine

New comparisons start with **BLAST+ 2.17.0 (BioWasm)**. To reproduce an older comparison, choose **Parameters → BLAST Engine → BLAST Legacy 2.2.26**. Saved sessions retain their selected engine. Sessions saved before the engine selector was introduced open with Legacy. Both engines run locally. The first BLAST+ run loads about 12 MB of WebAssembly.

BLAST+ uses nucleotide references and queries with the megablast task by default. To use traditional blastn scoring, enter `-task blastn` in **BLAST Options**. The help button lists supported flags. Each engine keeps its own options, so switching back restores your previous settings. Run alignments again after switching engines.
