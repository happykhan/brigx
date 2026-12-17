# Label a region on a ring

An overlay draws a feature at a reference position, even where a query has no match. In this exercise you will put two arrows on matching sequence and a labelled block inside the blue gap.

## 1. Import a table

1. Complete the [first comparison](../getting-started.md). Check that the reference is **30,000 bp**.
2. On the **Gap** card, choose **Custom Ring Overlay**. The heading should read **Annotations for Gap**.
3. Choose **Load File** and select [markers.tsv](../tutorial/markers.tsv) from the practice folder.
4. Check for three rows. Confirm that **Marker A** points forward, **Window B** is a block and **Marker C** points in reverse.
5. Select **Save & Close**. Keep **Labels** ticked on the Gap card.

[![The editor shows three features, each with a start, end, label, shape and colour](../assets/screens/annotations.png)](../assets/screens/annotations.png)

*Figure 8. Check the ring name and reference length before saving. Loading a table appends rows, so loading the same file twice duplicates the features.*

[![The block Window B sits inside the gap and markers A and C point in opposite directions](../assets/screens/marked.png)](../assets/screens/marked.png)

*Figure 9. Window B marks bases 11,000–15,000 in the reference. The coloured block is an annotation. It supplies no evidence that the query matches there.*

## 2. Make your own file

Use a plain text editor or spreadsheet. Enter one feature per row and separate columns with tabs. These are the contents of `markers.tsv`:

```text
4000	6500	Marker A	#136F63	clockwise-arrow
11000	15000	Window B	#A43B54	default
20000	22500	Marker C	#4257A0	counterclockwise-arrow
```

| Column | Example | Rule |
|---|---|---|
| Start | 4000 | First base in the reference, counting from 1 |
| Stop | 6500 | End position on the same reference |
| Label | Marker A | Use a short label. Spaces are fine in a tab-separated file. |
| Colour | `#136F63` | Use six hexadecimal digits after the hash or a recognised colour name such as `red`. |
| Decoration | `clockwise-arrow` | Also accepts `counterclockwise-arrow`, `default`, `arc` and `hidden`. |

The last two columns are optional. Keep start and stop in ascending order for a reverse feature and use the decoration to indicate direction. Review warnings because BRIGX can clamp out-of-range coordinates to the reference boundaries.

## 3. Paste from a spreadsheet

!!! warning "The last two columns change places"
    **Load File** and **Export TSV** use the desktop BRIG order, colour then decoration. Direct paste uses the visible grid order, **Shape** then **Colour**. The names of the arrow shapes also differ.

To try pasting, open the editor on **Complete** so you leave the three existing rows alone. Copy the two lines below, click **Paste here** in the first empty Start cell and paste.

```text
4000	6500	Marker A	arrow-forward	#136F63
20000	22500	Marker C	arrow-reverse	#4257A0
```

Check that the arrows and colours reached the correct columns. Use **Add New** to enter a feature by hand. Tick a row and choose **Delete Selected** to remove it. **Reset All** clears the table. Use **Export TSV** before a substantial edit so you have a copy to reload.

## 4. Extract features from GenBank or GFF3

1. Open the overlay for the intended ring. Choose **Import GenBank Features** or **Import GFF3 Features**.
2. Choose a **Feature Type** present in the file, such as `CDS`, `gene`, `rRNA`, `tRNA` or `misc_feature`.
3. Leave **Text Filter** blank on the first attempt, or enter a term to limit a dense set. Choose the feature file after setting the filter.
4. Compare one imported label, interval and strand with the source record. Remove unwanted rows and select **Save & Close**.

For a dense import, turn **Labels** off while checking the shapes. BRIGX can disable labels automatically for imports over 200 features. To bring a few labels back, make a smaller selection.

A GenBank reference can supply coding sequence (CDS) context when you inspect gaps. Displaying selected features as an overlay is a separate step. Use the same assembly and coordinate origin as the reference. If your annotations start from 1 on each contig, calculate the [offset for each record](multi-fasta-reference.md) before importing them.
