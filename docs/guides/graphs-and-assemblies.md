# Plot a graph or read depth

Use a graph ring to ask whether a gap in a comparison coincides with low read depth. The graph and the query must refer to the same positions on the reference.

## 1. Put a graph beside a query

Use the [practice files](../tutorial/practice.zip). The graph is a simulated depth trace with thirty 1,000-base windows. Six windows contain zero and one has a value of 80.

1. Start a fresh [workspace](https://brigx.genomicx.org/app) with `reference.fa`.
2. Add a ring called **Gap** and load `gap.fa`.
3. Add another ring called **Depth** and use **+ Add Files** to select `depth.graph`. Give it a contrasting colour.
4. Select **Run Alignments**. The Gap ring uses BLAST. The Depth ring reads values directly from the file.

[![Red query and blue depth ring with a shared gap and one tall bar near 26 kb](../assets/screens/depth.png)](../assets/screens/depth.png)

*Figure 6. The empty sector between 10 and 16 kb spans both rings. The tall bar near 26 kb sets the automatic scale for the depth graph.*

In this example the zeros coincide with the unknown bases by design. With real data, a gap accompanied by low depth is a reason to check the assembly and the original mapping before inferring absence.

## 2. Make the shorter bars easier to compare

![The Depth card reports a mean of 22.2, Q3 of 20 and a maximum of 80](../assets/screens/graph-settings.png)

*Figure 7. The graph card appears after processing. The summary uses the positive values, so the six zeros are excluded from the displayed mean and upper quartile.*

1. Find **Graph Max Value** on the Depth card. With the box empty, a value of 20 occupies a quarter of the ring width.
2. Change the ring colour to green, then enter **40** for the maximum. The same value of 20 now occupies half the width. The 80 window reaches the cap and is coloured blue.
3. Clear the box to restore automatic scaling. When comparing depth in two samples, give both rings the same width and maximum and state the cap in the caption.

## 3. Make a three-column graph

The [example graph](../tutorial/depth.graph) is tab-separated plain text. The first three rows are:

```text
0	1000	20
1000	2000	21
2000	3000	20
```

Read the numbers as **start boundary**, **end boundary** and **value**. The first interval covers the first 1,000 bases. Consecutive windows share a boundary. Only positive values draw bars. An omitted interval and an explicit zero can look identical, so check the source table when a region looks empty.

To make a graph in a spreadsheet, put the three values in separate columns. Save as tab-separated text with a `.graph` extension. Check the first and last boundaries against the length of your reference. Use plain numbers without thousands separators. See the [file guide](../reference/file-formats.md) for BedGraph, BED and Wiggle.

## 4. Use an existing SAM alignment

1. Load the same reference sequence used when the reads were mapped. For this workflow use a single reference record.
2. Add a ring named after the sample and select the uncompressed `.sam` file. Keep it in its own ring.
3. Run the comparison. In **Debug Console**, look for the mapped read count and maximum coverage. BRIGX summarises the mapped spans in **1,000 bp windows**.
4. Inspect a high and a low window against the original mapping. A narrow dip can disappear when averaged over a whole window.

!!! warning "Check the reference names before loading SAM"
    BRIGX skips unmapped records and combines mapped positions on one axis. It does not separate records by reference name or filter by mapping quality. Positions on different chromosomes can therefore overlap. For a multi-record reference, prepare one graph in [joined coordinates](multi-fasta-reference.md) instead.

SAM coverage here is a summary of alignment spans. It can count overlapping mates and secondary records. If your analysis requires particular read filters, supply the resulting depth as a graph. Raw reads, BAM and desktop ACE files cannot be loaded directly as a SAM ring.
