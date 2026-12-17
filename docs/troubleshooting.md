# Troubleshoot a comparison

If you are unsure whether the problem is in the application or the files, open a fresh tab and [run the small practice comparison](getting-started.md). The two coverage values should be 100% and 80%. Keep your original tab open until you have saved the session.

## The Run Alignments button is disabled

Confirm that **Reference Genome** shows a filename. Expand the ring card and check the number beside **Files**. A ring name or a custom overlay alone provides no query. Choose **+ Add Files** inside the ring. After loading a session you may need to reselect both the original reference and the query files.

## Several genomes produced only one ring

Look for **Files (2)** or more on one card. BRIGX joins those records as a single query. To compare isolates separately, remove the extra files using the crosses next to their names, create a new card for each isolate, and run again.

## The reference length is unexpected

Check for extra FASTA headers or GenBank records. Add the lengths of all records and one spacer between each adjacent pair. For the [two-record exercise](guides/multi-fasta-reference.md), a 1,000 bp spacer gives 25,000 bp. If you changed it after a run, use **Force Re-alignment** and check the result.

## The ring looks blank but the coverage is high

Hover over the ring. If you see an identity value, try reducing the **Lower Threshold** on that ring. If you see **Unaligned reference interval**, inspect the subject coordinates in the downloaded hits. Check whether the apparent gap is a spacer or a stretch of unknown sequence. See [Reading the rings](blast-and-interpretation.md).

## Changing the minimum length did not remove a coloured arc

Select **Run Alignments** again and check the values under **Statistics**. In BRIGX 0.9.6 the statistics use the minimum identity and length filters, while the drawing can retain shorter hits. Check the length in column 4 of the downloaded table.

## A graph is flat, misplaced or missing

- If one tall bar dominates, enter a smaller **Graph Max Value**. Values above it are capped and shown in blue.
- If the graph is shifted, check whether the first interval begins at boundary 0 and whether the reference includes spacers.
- If a graph disappears, check that its values are positive and that a SAM file is not on the same card. Check **Debug Console** for parsing warnings.
- If separate chromosomes overlap, convert the positions to [one reference scale](guides/multi-fasta-reference.md).

## The annotation colours or arrows are wrong

A TSV file uses **Colour, Decoration** in its last two columns. Pasting uses **Shape, Colour**. Check the [two sample tables](guides/custom-annotations.md). If a label is missing, tick **Labels**, check the feature type and clear the import filter. If a feature is in the wrong place, confirm the reference accession, version, start position and record order.

## The saved JSON will not open

A `brig-data-…json` file contains raw plot data. Return to the original tab and choose **Save session**. If Viewer reports an older session with no embedded result, use **Load session** in the web app, reattach the original inputs and run again. For a public URL, check that it uses a [supported provider](reference/sessions-and-sharing.md) and opens when signed out.

## My exported figure is cropped

Select **Reset zoom** and **Reset legends** independently. Check the outer ring and try smaller widths, less spacing or a smaller inner radius. Open the new export at its intended size before sending it.

## BLAST failed to start or the browser ran out of memory

1. Save any usable results. Copy the error and the last relevant messages in **Debug Console** before reloading.
2. Retry with one reference and one query, with **BLAST Options** empty. For a fetch or integrity error, reconnect and reload the page so the worker and its files come from the same build.
3. If the practice example succeeds, add your files one at a time. Check the file named immediately before the error. Close other memory-intensive tabs before repeating a large comparison.
4. Use **Report a bug** in the web app if the error persists. Include the BRIGX version, browser, operating system, approximate file sizes, steps and whether the practice set worked. Review copied messages for sensitive filenames or identifiers. Leave private sequences and patient data out of the report.
