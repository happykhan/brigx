# Configure rings and parameters

## Decide what belongs together

One card in **Ring Configuration** represents one plotted ring. A ring can contain a comparison or a graph, plus an optional overlay.

| Question | Set up the rings this way |
|---|---|
| Which of four isolates matches this position? | Four rings with one isolate each |
| Does this draft assembly match the reference? | One ring with all the contigs of that assembly |
| Does low depth coincide with a gap? | One sequence ring and a separate depth ring |
| Where is a region of interest? | Open **Custom Ring Overlay** on the intended ring |

BRIGX joins query records within a card in file order with 100 Ns between successive records. This also applies to records in a multi-FASTA query. Query coordinates in the downloaded alignments follow that combined sequence. The reference spacer control is separate.

!!! warning "One graph per card"
    If a card contains a SAM file, BRIGX uses the first SAM file. Otherwise the first recognised graph takes precedence over sequence inputs. Give each graph and each independent sequence comparison its own ring.

## Edit a ring

| Control | How to use it |
|---|---|
| Dotted handle | Drag the card up to move the ring inwards or down to move it outwards. |
| Ring name | Use a short, distinct name for the legend and Statistics. |
| Colour | Pick a colour or type a six-digit code such as `#3498db`. |
| Upper Threshold (%) | Identity at which the colour reaches full strength. |
| Lower Threshold (%) | Identity at or below which the colour becomes white. Keep it below the upper value. |
| Ring Width (px) | Override the global width for this ring. Clear it to use the default again. |
| Hide | Collapse the editing card to save space. The ring remains in the plot. |
| Labels | Toggle overlay text while keeping the feature shapes. |
| Cross beside a filename | Remove one assigned file. |
| Cross in the card header | Remove the entire ring. Save a session first if you might need it again. |

On a large screen choose **Float panel** to keep the cards near the plot. Drag the panel header to move it and the bottom-right corner to resize it. **Dock** puts it back into the page. On a narrow screen the panel stays docked.

## When should I run again?

| Change | Next step |
|---|---|
| Ring name, order, width, colour, thresholds or label visibility | Check the live preview. |
| Plot title, fonts, spacing or legend | Check the preview and export the new figure. |
| Added or replaced a sequence, graph or SAM file | Select **Run Alignments**. |
| Minimum Identity or Minimum Alignment Length | Run again to recalculate the statistics. Existing alignments can be reused. |
| BLAST program or options | Run again. Record the new settings with the figure. |
| Spacer Size on a previously aligned reference | Select **Force Re-alignment**, run, then clear the checkbox. Check coordinates again. |

The debug console reports when BRIGX reuses an alignment. **Force Re-alignment** bypasses the stored result for that run. Use it as a check if you have replaced a file with another bearing the same name and metadata.

## Make colours comparable

Two rings coloured at different thresholds can make identical matches look different. Use the same pair for a direct comparison. To bring out differences among very similar queries, try 95 and 100 on both rings, then compare with the original figure. This can turn a 94% match white. Read the [interpretation guide](../blast-and-interpretation.md) before describing a gap.
