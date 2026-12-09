# Community Pulse posts

Create a UTF-8 Markdown file named with a three-digit issue number, such as `001.md`. Only files with `published: true` appear on the website.

```markdown
---
title: Community Pulse Title
date: 2026-12-09
summary: A short description for the directory.
published: true
---

Write the update here using Markdown.
```

For branch-based GitHub Pages publishing, run `npm run build:pulse-source` and commit the Markdown file, `pulse/index.html`, and the generated issue folder such as `pulse/001/index.html` to the publishing branch. When editing a published post, run the command again and commit the updated generated pages. If unpublishing or deleting a post, also remove its previously generated issue folder before committing. The generated index will omit unpublished posts.

If GitHub Pages is configured to use GitHub Actions, the workflow builds and publishes the generated `_site` automatically. Dates control the order, newest first. Posts are public repository content, including drafts; do not store private information here.

To preview locally, run `npm ci`, then `npm run build`, and serve the `_site` directory with a local web server. Do not commit `_site`.
