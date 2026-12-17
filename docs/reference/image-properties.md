# Prepare a figure

Use **Image Properties** to change the appearance of an existing result. You can work on the figure without repeating BLAST.

## 1. Arrange the tracks

Enter a short plot title and keep **Legend** selected while working. In **Rings**, drag a slider or click its displayed value to type a number. Press Enter to commit the edit.

| Setting | Range | Useful adjustment |
|---|---:|---|
| Inner Radius | 100–300 | Reduce it to leave more room for outer rings. |
| Ring Width | 5–100 | Reduce this when adding many comparisons. Override it on a particular ring to emphasise one track. |
| GC Ring Width | 20–100 | Change the width reserved for the GC tracks. |
| Ring Spacing | 2–20 | Increase it if adjacent rings of similar colour run together. |

If the outside ring is clipped, try **Reset zoom** before changing the layout. Next reduce either ring width or inner radius. Check that you can still distinguish short matches.

## 2. Make text legible

![Image Properties with the Fonts tab active and four independent sliders](../assets/screens/image.png){ width="330" }

*Figure 10. The controls change legend, scale, title and annotation label text independently.*

Choose **Fonts**. Start with the scale and legend, then adjust the title and labels. If two feature labels overlap, shorten their names or turn off **Labels** on a dense ring. Increasing every font at once can make the overlap worse.

Drag a legend into unused space. Leave enough space for the tick labels and the longest ring name. Check each legend against its ring after reordering.

## 3. Choose the view

- **Zoom** using the scroll wheel over the plot or the plus and minus controls. Drag the plot to pan.
- **Centre** brings the circle back to the middle at the current magnification.
- **Reset zoom** restores the starting scale and position.
- **Reset legends** returns the legends to their starting positions independently.

The current view affects image exports. For a whole-circle figure, reset zoom and check the outside edge. For a close-up, keep a whole-circle image as a companion so the reader can locate the interval.

## 4. Export and check

| Choose | For | Check afterwards |
|---|---|---|
| **SVG** | A scalable figure for a manuscript or a vector editor | Open it in a browser and check arrows, labels and legend positions. |
| **PNG** | A raster image for slides or a report | Inspect it at the final display size. Enlarging a raster image can soften text. |
| **Data** | Plot values for further analysis | This is plain JSON. Use **Save session** for an interactive copy. |

Open the exported figure outside BRIGX. Confirm the title, reference length, ring order, scale, colours and all intended annotations. Check legibility at the width at which it will be printed. Save an editable session and include the reference accession, software version, search options and thresholds in your notes. See the [worked caption](../guides/whole-genome-comparison.md).
