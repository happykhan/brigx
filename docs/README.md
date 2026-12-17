# Editing the BRIGX manual

The [user manual](https://brigx.genomicx.org/docs/) is built with [Zensical](https://zensical.org/docs/get-started/). Use Python 3.11 or later with venv and pip, alongside the project's Node version. From the repository root run

```bash
npm run docs:build
.venv-docs/bin/zensical serve
```

The first command creates a local environment in `.venv-docs` and runs a clean, strict build. The second provides live editing at the address printed in your terminal. Stop the server before running a combined development or production build. Both `npm run dev` and `npm run build` run the documentation build. This rebuilds the manual, moves Zensical's inline initialisers into same-origin JavaScript files to satisfy the production content security policy and includes the manual in the app. Use `npm run start` and visit `/docs/` to check the combined site.

Add pages to `zensical.toml`. Keep the two historical review reports and these editing notes excluded from the public site. Edit the Markdown and original images in `docs/`. Generated files under `public/docs/` are ignored.

The tutorial files are synthetic. Keep the six standalone files in `docs/tutorial/` and the contents of `practice.zip` identical. Run the first comparison in Chromium after updating the examples. Update screenshots from the web app using the exact inputs described in each lesson. Use only synthetic or public material and wait for notifications to clear.
