# Make your first comparison

You will draw two rings around a 30,000 base pair (bp) reference. The red ring is a control. The blue ring has a gap. At the end you will have a figure, an editable session and a way to check both.

[Download the practice files](tutorial/practice.zip){ .md-button .md-button--primary }
[Open BRIGX](https://brigx.genomicx.org/app){ .md-button target="_blank" rel="noopener" }

Unzip the download into a new folder. These small, artificial sequences are for learning the controls. You can also download the files individually from the [file guide](reference/file-formats.md).

| File | What it contains | Where to put it |
|---|---|---|
| `reference.fa` | A single sequence of 30,000 bases | **Reference Genome** |
| `complete.fa` | A copy of that sequence | First query ring |
| `gap.fa` | The same sequence with bases 10,001–16,000 replaced by Ns | Second query ring |

Keep the other three files for the later exercises. An N means that the base is unknown. Both queries have the same length.

## 1. Set the reference

1. In **Reference Genome**, choose `reference.fa`.
2. Wait for the circular preview to appear. Scroll to **Statistics** and check that **Reference** reads **30.0 kb**.
3. Leave **GC Content** and **GC Skew** ticked in **Parameters**. The tracks already visible are calculated from the reference alone.

!!! tip "Where are the comparison rings?"
    The reference sets the scale. BRIGX will draw matches after you have added query files and run the alignment.

## 2. Give each query a ring

1. In **Ring Configuration**, choose **+ Add New Ring**.
2. Replace **Ring 1** with **Complete**. Select **+ Add Files** on that card and choose `complete.fa`.
3. Choose **+ Add New Ring** again. Name this one **Gap** and add `gap.fa` to it.
4. Check that each card says **Files (1)**. Leave the upper and lower thresholds at 90 and 70.

![Two ring cards with Complete above Gap and one file in each](assets/screens/rings.png)

*Figure 1. The top card becomes the inner comparison ring. If you see Files (2) on one card, remove the second file with the small cross beside its filename and add it to a new ring.*

## 3. Run the comparison

In **Parameters**, leave **Minimum Identity** at 70%, **Minimum Alignment Length** at 1,000 bp and **BLAST Program** at **blastn**. Leave **BLAST Options** blank. These examples use BLAST Legacy 2.2.26. If an engine selector is present, choose Legacy to reproduce the examples.

Choose **Run Alignments**. The first run loads the BLAST program. Keep the tab open until the completion message appears. Your input files are processed in the browser.

[![Complete covers the circle. Gap has an open sector at the bottom right.](assets/screens/comparison.png)](assets/screens/comparison.png)

*Figure 2. Start at 0 kb at the top. Trace the outer blue ring clockwise. It stops at 10 kb and resumes at 16 kb. The inner red ring continues across the interval.*

## 4. Check the answer

Move the pointer over the middle of the blue gap, keeping it at the same distance from the centre as the blue arc. Then move it inwards onto the red ring. The first position is unaligned in **Gap** and the second lies in a match in **Complete**.

![Statistics showing Complete at 100 percent coverage and Gap at 80 percent coverage, both at 100 percent identity](assets/screens/stats.png)

*Figure 3. The denominator for coverage is the length of the reference. Average identity uses the aligned spans.*

The blue ring matches 10,000 bases before the gap and 14,000 after it. That gives 24,000 ÷ 30,000 = **80% coverage**. Every aligned base still matches, so **average identity is 100%**. In this exercise we know the missing bases are unknown. A blank sector in a new assembly deserves the same caution.

## 5. Save and check your work

1. Choose **SVG** above the plot. Open the downloaded file and check the two ring names and the gap.
2. Choose **Save session** near the top of the page. Keep the JSON file beside the FASTA files.
3. Open [Viewer](https://brigx.genomicx.org/viewer) in another tab and select the session JSON. Check that the blue gap and both coverage values are still there.

**Next exercise.** Keep this workspace open and [label the gap](guides/custom-annotations.md), or [compare three whole genomes](guides/whole-genome-comparison.md).
