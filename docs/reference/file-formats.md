# Files and coordinate conventions

## Download the practice set

[All six files in one ZIP](../tutorial/practice.zip){ .md-button .md-button--primary }

Unzip the folder before opening the files in BRIGX. To save a single file, use your browser’s **Save link as** command and keep the extension.

| File | Use |
|---|---|
| [reference.fa](../tutorial/reference.fa) | Single 30,000 bp artificial reference |
| [complete.fa](../tutorial/complete.fa) | Identical control query |
| [gap.fa](../tutorial/gap.fa) | Query with 6,000 consecutive unknown bases |
| [two-records.fa](../tutorial/two-records.fa) | Two flanks of the gap as separate reference records |
| [depth.graph](../tutorial/depth.graph) | Simulated values for 30 reference intervals |
| [markers.tsv](../tutorial/markers.tsv) | Two arrows and a block in desktop BRIG column order |

## Which control opens my file?

| Input | Extensions | Control |
|---|---|---|
| Nucleotide FASTA | `.fasta`, `.fa`, `.fna` | **Reference Genome** or **+ Add Files** on a ring |
| GenBank with sequence | `.gbk`, `.gb`, `.gbff`, `.genbank` | **Reference Genome** or **+ Add Files** |
| Gzip-compressed sequence | e.g. `.fna.gz`, `.gbff.gz` | Same as the uncompressed sequence |
| Graph or read depth | `.graph`, `.bedgraph`, `.wig`, `.bed`, `.sam` | **+ Add Files** on its own ring |
| Interval list | `.tsv`, `.csv`, `.txt` | **Custom Ring Overlay → Load File** |
| Feature records | GenBank or `.gff3`, `.gff` | **Custom Ring Overlay → Import GenBank Features** or **Import GFF3 Features** |
| BRIGX session | `.json` | **Load session** in the web app, or **Viewer** if a result is embedded |
| BRIGX result snapshot | `.json` with plot and image settings | **Viewer** |

Use uncompressed files for graphs, SAM and annotation tables. Changing an extension does not convert a file. The **Data** download contains raw plot data, which has a different structure from a session or result snapshot. See [Sessions and sharing](sessions-and-sharing.md).

## Sequence files

A FASTA record starts with `>` and a name on its own line. Use short, unique first words in the headers. Sequence lines may wrap. For example, the following shows two records, shortened for clarity:

```text
>contig_1
ACGTTGACTACC
>contig_2
TTGGACNNGACA
```

The sequence reader accepts nucleotide characters, including standard ambiguity codes. It will reject many protein characters. Do not supply FASTQ quality lines. A GenBank record needs sequence under `ORIGIN`. A feature table alone belongs in the overlay editor.

The file above is too short for the default comparison settings. Use the practice files when testing an alignment.

## Graph records

| Format | Example | How BRIGX reads it |
|---|---|---|
| BRIG graph | `0 1000 20` | Start, end, value |
| BedGraph | `chrA 0 1000 20` | Skips the name and reads three numbers |
| BED with score | `chrA 0 1000 regionA 20` | Uses column 5 if column 4 is non-numeric |
| Wiggle | `variableStep chrom=chrA span=50` | Subsequent rows give position and value |
| Wiggle | `fixedStep chrom=chrA start=1 step=50 span=50` | Subsequent rows each give a value |

Use tabs between fields. A name beginning with digits can be mistaken for a numeric start. For BED, a numeric feature name can be read as the value. Prefer an explicit three-column graph if either case applies.

Chromosome names do not place intervals on different contigs. BRIGX uses the positions supplied, including the start in a Wiggle header. For precise placement, convert to a single coordinate scale and check one familiar boundary against the plot.

## Converting coordinates

A BedGraph interval with boundaries **0 and 1000** describes the first thousand bases. To label that interval in the overlay table, use **1 and 1000**. A BLAST subject interval can run backwards. Use the smaller subject coordinate as the left end when comparing it with the table. See [Multi-record coordinates](../guides/multi-fasta-reference.md) before converting contig-local positions.

## Older BRIG projects

Re-use FASTA, GenBank, three-column graph and [five-column annotation files](../guides/custom-annotations.md). Rebuild desktop XML projects and image profiles in BRIGX and save a new JSON session. For ACE assembly coverage, export numerical intervals to a graph first. For EMBL features, use a supported feature or annotation format.
