# Family Tree

A simple, interactive family tree website. No build step, no dependencies — just open it in a browser.

## Features
- Multi-generation tree with couples and connector lines
- Add, edit, and delete members (click any card to edit, hover to "+ add child")
- Set a partner/spouse for any member
- Upload a photo from your device (auto-resized) or use an emoji / image URL
- Search/highlight a member by name
- Zoom in/out and a live member count
- Export a JSON backup and import it back (move your tree between browsers/devices)
- Print or save the tree as a PDF
- Changes are saved automatically in your browser (localStorage)
- "Reset" restores the bundled sample family
- Responsive, works on mobile

## Themes
The active design is `styles.css` (colorful). Alternative themes live in `preview/`:
`dark.css`, `heritage.css`, `minimal.css`, `royal.css` (and `colorful.css`, the
current default). To switch, copy a theme over `styles.css`, or open any
`preview/<name>.html` to preview it.

## Run it
Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Customize your family
Edit `data.js` to set the default family that loads on first visit (or after Reset).
Each person:

| field   | meaning |
|---------|---------|
| `id`    | unique string |
| `name`  | display name |
| `gender`| `"m"`, `"f"`, or `"x"` |
| `born`  | optional year/date |
| `died`  | optional |
| `photo` | optional image URL or emoji |
| `note`  | optional short note |
| `parent`| `id` of the blood-line parent (`null` for the top of the tree) |
| `spouse`| `id` of a partner attached to this person (optional) |

Children link to their blood-line parent via `parent`. A spouse is attached with
`spouse`, and the couple's shared children point to the blood-line parent's `id`.
