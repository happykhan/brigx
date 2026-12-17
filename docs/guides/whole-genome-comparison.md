# Compare three whole genomes

Which of two *Escherichia coli* genomes covers more of the K-12 MG1655 reference? This exercise uses the sequence snapshots supplied with the original BRIG examples. It also shows how to give a colleague enough information to reproduce a figure.

## 1. Collect the three files

Download these FASTA files from the BRIGX repository. If your browser displays sequence text, use **Save link as** on the link. Keep the original filename and extension.

| Role | File | Record in this example |
|---|---|---|
| Reference | [E_coli_K12MG1655.fna](https://raw.githubusercontent.com/happykhan/brigx/e0f2c138e7603f8edec11fea04ec54c0a93a956f/examples/E_coli_K12MG1655.fna) | NC_000913.2 |
| Inner comparison | [E_coli_HS.fna](https://raw.githubusercontent.com/happykhan/brigx/e0f2c138e7603f8edec11fea04ec54c0a93a956f/examples/E_coli_HS.fna) | NC_009800.1 |
| Outer comparison | [E_coli_UTI89.fna](https://raw.githubusercontent.com/happykhan/brigx/e0f2c138e7603f8edec11fea04ec54c0a93a956f/examples/E_coli_UTI89.fna) | NC_007946.1 |

These are historical versions. A newer accession version may give a different length, feature position or result. For your own work retain the exact FASTA files you used.

## 2. Configure the rings

1. Start a fresh [BRIGX workspace](https://brigx.genomicx.org/app) and load **K12MG1655** as the reference. Check for **4,639.7 kb** in Statistics.
2. Add a ring named **HS**, set its colour to `#e74c3c` and use **+ Add Files** to select the HS file.
3. Add a separate **UTI89** ring in `#3498db`. Drag the dotted handle beside a ring name if you need to change the order.
4. Use the same colour scale for both rings. Set **Lower Threshold** to 70 and **Upper Threshold** to 90.
5. To reproduce the original results below, change **BLAST Engine** to **BLAST Legacy 2.2.26**. Use **blastn**, blank **BLAST Options**, 70% minimum identity and 1,000 bp minimum alignment length. Select **Run Alignments**.

!!! tip "Why separate rings?"
    Adding both files to one card gives a single combined query. A coloured segment would tell you that something in the combined query matched. You could no longer tell which strain supplied that match from the ring colour.

## 3. Compare the two results

[![K-12 reference with an inner red HS ring and an outer blue UTI89 ring](../assets/screens/ecoli.png)](../assets/screens/ecoli.png)

*Figure 4. This is the output from the three files above. The two narrow inner tracks show GC content and GC skew. Each break in a comparison ring is positioned on the K-12 coordinate scale.*

| Ring | Coverage of K-12 | Average identity |
|---|---:|---:|
| HS | 90.5% | 99.0% |
| UTI89 | 84.9% | 97.3% |

HS covers **5.6 percentage points more** of this reference under these settings. Both average identities exceed the upper colour threshold. Use the values in Statistics to distinguish them when both rings look saturated.

Pick an interval where one ring is blank and the other is coloured. Zoom in, read the reference coordinates and use **Download** beside each result to check the matching rows. See [Reading the rings](../blast-and-interpretation.md) for the columns to compare.

## 4. Change the question

Save the session first. In a new tab, load UTI89 as the reference and K-12 as the query. You can now see stretches of UTI89 for which K-12 has no match. The circumference and coverage denominator have changed. Do not copy coordinates from the previous figure.

## 5. Write a caption

A useful caption tells the reader what the colours, gaps and thresholds mean. For the first run you could write:

> Comparison of *E. coli* HS (red) and UTI89 (blue) against K-12 MG1655 (NC_000913.2) in BRIGX 0.9.6 using BLAST Legacy 2.2.26 blastn. The scale follows K-12. Colour intensity increases from white at 70% identity to full colour at 90%. Coverage statistics use matches of at least 1,000 bp and 70% identity.

Check the final version, settings and ring order against your saved session before reusing the caption.
