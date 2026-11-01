# Reddit Search

A minimal, fast way to search Reddit posts and comments, including old ones.

- Search posts and comments by subreddit, author, keywords and date range
- Available in English, Spanish, Portuguese and German
- Shareable search links
- Single static `index.html`, no build step

## Data

All data comes from the free [Arctic Shift](https://github.com/ArthurHeitmann/arctic_shift) API.
Searches are sent directly from the browser to Arctic Shift. This project is not affiliated with Reddit or Arctic Shift.

To request removal of your data from the archive, use [Arctic Shift's removal form](https://github.com/ArthurHeitmann/arctic_shift).

## Run locally

```bash
python -m http.server 8080
```

Then open http://localhost:8080.
