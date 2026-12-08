# 🛠️ Bahadır's Workshop

A personal hobby page showing completed software, game and hardware projects. No backend or database; all content comes from one data file (`assets/js/projects.js`).

## Structure

```text
📦 root
 ┣ 📂 assets
 ┃ ┣ 📂 images   # projects/, certificates/, profile/
 ┃ ┗ 📂 js
 ┃   ┗ 📜 projects.js   # all content
 ┣ 📜 index.html   # the site
 ┣ 📜 editor.html  # content editor
 ┗ 📜 README.md
```

## Updating content

1. Open `editor.html` in a browser.
2. Edit the Profile and Projects tabs.
3. Put new images under `assets/images/` and enter paths like `assets/images/...`.
4. Click **SAVE** to download `projects.js` and overwrite the one in `assets/js/`.
5. Open `index.html` to see the changes.

## Features

- Project grid with search and type filter
- Light / dark mode
