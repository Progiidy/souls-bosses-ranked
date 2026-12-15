const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSWx3nYRsXjQuZSxw_gwolNDYPijia3EeYlIpERXshjupOkv8Oz9uDA2abNGKru_1AKQOnFP4U-UOz5/pub?output=csv";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let insideQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (character === '"') {
      if (insideQuotes && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (character === "," && !insideQuotes) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !insideQuotes) {
      if (character === "\r" && text[index + 1] === "\n") {
        index += 1;
      }
      row.push(cell);
      if (row.some((value) => value.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (insideQuotes) {
    throw new Error("The published sheet contains an unclosed quoted field.");
  }

  row.push(cell);
  if (row.some((value) => value.trim() !== "")) {
    rows.push(row);
  }
  return rows;
}

function readBosses(csv) {
  const rows = parseCsv(csv.replace(/^\uFEFF/, ""));
  if (rows.length < 2) {
    throw new Error("The published sheet has no boss rows.");
  }

  const headers = rows[0].map((header) => header.trim().toLowerCase());
  const column = (name) => headers.indexOf(name.toLowerCase());
  const nameColumn = column("Name");
  const gameColumn = column("Game");
  const categoryColumn = column("Category");
  const notesColumn = column("Notes");

  if (nameColumn < 0 || gameColumn < 0 || categoryColumn < 0) {
    throw new Error("The sheet needs Name, Game, and Category columns.");
  }

  return rows.slice(1).map((cells, index) => {
    const lineNumber = index + 2;
    const get = (position) => (position < 0 ? "" : (cells[position] || "").trim());
    const name = get(nameColumn);
    const game = get(gameColumn);
    const category = get(categoryColumn);

    if (!name || !game || !category) {
      throw new Error(`Row ${lineNumber} must include a name, game, and category.`);
    }

    return {
      name,
      game,
      category,
      notes: get(notesColumn)
    };
  });
}

export async function loadBosses() {
  if (SHEET_CSV_URL === "PASTE_PUBLISHED_GOOGLE_SHEET_CSV_URL_HERE") {
    throw new Error("Add your published Google Sheets CSV URL in sheet.js first.");
  }

  const response = await fetch(SHEET_CSV_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Google Sheets returned HTTP ${response.status}. Check the published CSV link.`);
  }

  return readBosses(await response.text());
}
