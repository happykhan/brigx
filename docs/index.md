# BRIGX manual

<div class="intro" markdown>
<div markdown>
**How can two genomes match at 100% identity when a fifth of one ring is blank?**

Build this plot in your browser. The example files contain a deliberate gap, so you can check your answer before you try your own sequences.

[Make your first plot](getting-started.md){ .md-button .md-button--primary }

[Download the practice files](tutorial/practice.zip)
</div>
[![A continuous red ring and a blue ring with a gap between 10 and 16 kb](assets/screens/comparison.png)](getting-started.md)
</div>

## What does the circle show?

BRIGX places one **reference** sequence around the circle. Read clockwise from the top. Each **query** ring shows where that query matches the reference. Follow a radius outwards to compare the same reference position across all rings. A sequence found only in the query has no position on this circle.

[Open the web app](https://brigx.genomicx.org/app) to start a comparison. If you would like to explore a finished figure first, [open the interactive *E. coli* example](https://brigx.genomicx.org/publication/ecoli-comparison). Move the pointer over a ring, then over a gap in the same ring.

## Choose a task

| I want to… | Start here |
|---|---|
| Compare complete genomes | [Reproduce a three-strain *E. coli* comparison](guides/whole-genome-comparison.md) |
| Understand a blank arc or a pale match | [Read coverage, identity and BLAST results](blast-and-interpretation.md) |
| Use a draft assembly or several replicons | [Join reference records and calculate coordinates](guides/multi-fasta-reference.md) |
| Show depth beside a comparison | [Add a graph or a SAM file](guides/graphs-and-assemblies.md) |
| Mark genes or regions of interest | [Import annotations or paste a table](guides/custom-annotations.md) |
| Prepare a figure or pass it to a colleague | [Export an image](reference/image-properties.md) or [save an interactive session](reference/sessions-and-sharing.md) |
| Find out why a result looks wrong | [Troubleshoot a comparison](troubleshooting.md) |

## Moving from desktop BRIG

Open the web app in a current browser. BRIGX runs BLAST locally using WebAssembly. You can skip Java installation, the BLAST executable path and the output directory. Use **Add Files** on each ring in place of the desktop data pool. The preview, ring controls and **Run Alignments** are on one page.

Keep the original sequence files. To recreate an old project, load them in the original order and copy the ring names, colours and thresholds. The [file guide](reference/file-formats.md) covers older annotation tables and the limits of desktop project compatibility.

## Citation

Alikhan NF, Petty NK, Ben Zakour NL, Beatson SA (2011). [BLAST Ring Image Generator (BRIG): simple prokaryote genome comparisons](https://pmc.ncbi.nlm.nih.gov/articles/PMC3163573/). *BMC Genomics* **12**, 402. Record the BRIGX version shown in the navigation bar with your figure.
