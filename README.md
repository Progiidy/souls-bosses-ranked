# The Ashen Ledger

A static, GitHub Pages-friendly boss index. The page reads its data from a published Google Sheet CSV, so the list can be updated without changing the site code.

## Connect your Google Sheet

1. Create a Google Sheet and paste the contents of [`google-sheets-data.tsv`](./google-sheets-data.tsv) into cell A1. The tab-separated columns are `Name`, `Game`, `Category`, and `Notes`; keep the header names unchanged.
2. In Google Sheets, open **File → Share → Publish to web**. Choose the sheet tab with the data, select **Comma-separated values (.csv)**, and publish it.
3. Copy the published CSV link. It should be a public URL for the CSV output, not the normal edit URL.
4. Open [`sheet.js`](./sheet.js) and replace `PASTE_PUBLISHED_GOOGLE_SHEET_CSV_URL_HERE` with that URL, keeping the surrounding quotation marks.
5. Save and reload the site. To change the boss list later, edit the sheet; the page fetches the latest published CSV on load.

The top ten and full-list ranks are generated from the `Category` values, ordered from hardest to easiest: `EXTREME`, `INSANE`, `VERY HARD`, `HARD`, `CHALLENGING`, `NORMAL`, `EASY`. Rank `#1` is the toughest. Within a category, entries are ordered from bottom to top in the sheet, so the bottom entry is considered toughest. `GIMMICK FIGHTS` and `NOT PLAYED/RANKED` are shown in the full index but are unranked. There is no manually entered rank column.

The top ten highlights the boss name and difficulty. The lower list groups bosses under category headings, with each entry shown as `boss name | game`. Game labels are color-coded for `ELDEN RING`, `DARK SOULS 1`/`DS1`, `DARK SOULS 2`/`DS2`, `DARK SOULS 3`, `SEKIRO`, `LIES OF P`, and `BLOODBORNE`.

Publishing a sheet makes its contents publicly readable. Do not put private information in it.

## Preview locally

The site uses JavaScript modules, so preview it from a local web server rather than opening `index.html` directly. From this folder, run:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. The page will show a connection message until you add the published CSV URL.

## Deploy with GitHub Pages

1. Put `index.html`, `styles.css`, `app.js`, and `sheet.js` at the root of your GitHub repository.
2. Commit and push the files to your default branch.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select the default branch and `/(root)`, then save.
4. Open the Pages URL GitHub provides. It may take a few minutes for the first deployment.

The project has no build step or package dependencies. The website and its Google Sheet must both be publicly accessible for visitors to see the list.
