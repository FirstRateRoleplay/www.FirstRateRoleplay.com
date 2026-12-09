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

Commit the post to the site's publishing branch. The Pages workflow builds the directory and the post at `/pulse/001/`. Dates control the order, newest first. Use `published: false` to keep a draft out of the generated site. Posts are public repository content, including drafts; do not store private information here.

To preview the built site locally, run `npm ci`, then `npm run build`, and serve the `_site` directory with a local web server. The generated files should not be committed.
