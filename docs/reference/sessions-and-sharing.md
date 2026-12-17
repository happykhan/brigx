# Save, reopen and share a comparison

## Choose the right download

| Goal | Save | Reopen with |
|---|---|---|
| Continue editing | **Save session** | **Load session** in the web app |
| Let someone explore a finished comparison | **Save session** after the plot is ready | **Viewer** |
| Reuse feature positions | **Export TSV** in the annotation editor | **Load File** in another overlay |
| Inspect BLAST matches | **Download** beside the relevant ring in Statistics | A text editor or spreadsheet |
| Analyse the plot programmatically | **Data** | A JSON reader |
| Place the figure in a document | **SVG** or **PNG** | An image viewer or editor |

## Save a session

1. Wait for the comparison to finish and confirm the expected rings in **Statistics**.
2. Select **Save session** near the top of the web app. Save the JSON beside your original files.
3. Open a new tab with [Viewer](https://brigx.genomicx.org/viewer). Click **Choose result or session file** and select that JSON.
4. Check two details a reader should see, such as the query names and the coverage of a particular ring.

The session stores ring settings, annotations, parameters, image settings and filenames. A session saved with a result also includes the computed plot. The original input files are not bundled. A configuration-only session has no result for Viewer to display.

!!! tip "Try this before sending the file"
    The **Data** button and **Save session** both download JSON. If you see a file named `brig-data-…json`, you have the raw plot. Return to the web app and use **Save session** to create the interactive copy.

## Resume editing

Open the [web app](https://brigx.genomicx.org/app), select **Load session** and choose the saved JSON. If a result is present you can inspect it and change its appearance. To rerun the comparison, select the original reference and add the original query or graph files back to the corresponding cards. Check their order and the spacer size before running.

If you have an older session with no result, use this same procedure. If all you have is a PNG or SVG, you can view the image but cannot reconstruct its alignments.

## Share privately or by public link

For a private handover, transfer the session through a channel appropriate for your data. The recipient can open the local file directly in Viewer. A result can expose file names, reference identifiers, feature labels, interval coordinates, coverage and tabular alignment output. Review these before distributing it.

For a session that is already public on GitHub:

1. Open the JSON file on GitHub and copy its file URL. Use the file page, rather than a repository or folder address.
2. In **Viewer**, paste it into **Public GitHub file URL** and submit the form.
3. Check the title and ring names. Copy the resulting Viewer address to share that view. A link pinned to a commit retains the same file version.
4. For an editable public session, **Edit session** opens the workspace. The original files are still required to rerun it.

[Try a public example in Viewer](https://brigx.genomicx.org/viewer?url=https%3A%2F%2Fgithub.com%2Fhappykhan%2Fbrigx%2Fblob%2Fe0f2c138e7603f8edec11fea04ec54c0a93a956f%2Fpublic%2Fexamples%2Fecoli-comparison.brigx-session.json). This downloads the repository example, around 13 MB. Its rings differ from the smaller practice exercise.

Public URLs are fetched over the network. Private GitHub authentication is not forwarded. To avoid publishing a file, use the local file chooser.
