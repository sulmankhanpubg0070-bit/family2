# Family Tree

A simple, interactive family tree website. No build step, no dependencies — just open it in a browser.

## Features
- Multi-generation tree with couples and connector lines
- Add, edit, and delete members (click any card to edit, hover to "+ add child")
- Search/highlight a member by name
- Changes are saved automatically in your browser (localStorage)
- "Reset" restores the bundled sample family
- Responsive, works on mobile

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
