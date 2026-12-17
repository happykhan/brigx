# Use a reference with several records

A draft assembly may have hundreds of contigs. Two chromosomes or a chromosome and a plasmid also occupy separate records. BRIGX can put them on a single scale. A join in that display says nothing about physical adjacency.

## 1. Inspect the practice file

Open [two-records.fa](../tutorial/two-records.fa) from the [practice download](../tutorial/practice.zip) in a text editor. Search for `>`. The first record, **First**, has 10,000 bases. **Second** has 14,000. They are the two flanks of the gap from [the first exercise](../getting-started.md). The 6,000 unknown bases have been left out.

## 2. Set the spacer before running

1. Open a fresh [workspace](https://brigx.genomicx.org/app). Choose `two-records.fa` under **Reference Genome**.
2. Find **Spacer Size (bp)** under **Parameters**. Set it to **1000**. This control appears for a reference with multiple records.
3. Add a query ring called **Complete** and choose `complete.fa` from the practice folder.
4. Select **Run Alignments**. Check that **Statistics** reports **25.0 kb** for the reference.

[![Reference contig tracks labelled First and Second with a break between them](../assets/screens/multi.png)](../assets/screens/multi.png)

*Figure 5. The two records contain 24,000 bases. BRIGX adds one 1,000-base spacer. The break between the named arcs is part of the constructed reference.*

## 3. Locate the start of the second record

BRIGX inserts Ns **between** adjacent records in file order. There is no extra spacer at the end of the last record. In one-based coordinates:

| Part | Length | First base | Last base |
|---|---:|---:|---:|
| First | 10,000 | 1 | 10,000 |
| Spacer | 1,000 | 10,001 | 11,000 |
| Second | 14,000 | 11,001 | 25,000 |

To mark bases 250–500 of **Second**, add the preceding 10,000 bases and the 1,000-base spacer to both numbers. Enter **11,250–11,500** in the [annotation editor](custom-annotations.md). To check your conversion, hover over the second contig.

For any record, the offset is the sum of all preceding record lengths plus one spacer for each preceding record. Keep the record order and spacer size with your annotation table.

## 4. Explain the coverage

The query covers both records, yet the result is **96.0% coverage**. The spacer contributes 1,000 bases to the denominator of 25,000. The 6,000 bases present only in the query cannot occupy a separate arc. Compare that with the **80%** result when the original 30,000-base sequence was the reference.

!!! warning "After changing the spacer"
    Tick **Force Re-alignment** and run again after changing a spacer for an existing comparison. Check the new length and reposition any imported intervals. Untick the box afterwards. Reordering the reference records also changes all downstream coordinates.

## Choosing an order for your own assembly

For separate replicons, use a documented order and label each boundary. For unordered contigs, choose a reproducible convention, such as decreasing length, and say so in the caption. A long artificial spacer makes small contigs easier to separate, but many such spacers can dominate the circle. For 101 contigs, a 1,000 bp spacer adds 100,000 positions.
