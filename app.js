import { loadBosses } from "./sheet.js";

const status = document.getElementById("load-status");
const topTenList = document.getElementById("top-ten-list");
const bossList = document.getElementById("boss-list");
const entryCount = document.getElementById("entry-count");

let bosses = [];
const difficultyOrder = ["EASY", "NORMAL", "CHALLENGING", "HARD", "VERY HARD", "INSANE", "EXTREME"];
const gameStyles = new Map([
  ["ELDEN RING", "elden-ring"],
  ["DARK SOULS 1", "dark-souls-1"],
  ["DS1", "dark-souls-1"],
  ["DARK SOULS 2", "dark-souls-2"],
  ["DS2", "dark-souls-2"],
  ["DARK SOULS 3", "dark-souls-3"],
  ["SEKIRO", "sekiro"],
  ["LIES OF P", "lies-of-p"],
  ["BLOODBORNE", "bloodborne"]
]);
const difficultyStyles = new Map([
  ["EASY", "easy"],
  ["NORMAL", "normal"],
  ["CHALLENGING", "challenging"],
  ["HARD", "hard"],
  ["VERY HARD", "very-hard"],
  ["INSANE", "insane"],
  ["EXTREME", "extreme"]
]);

function makeTag(className, text) {
  const tag = document.createElement("span");
  tag.className = className;
  tag.textContent = text;
  return tag;
}

function makeGameTag(game) {
  const tag = makeTag("game-tag", game);
  const style = gameStyles.get(game.trim().toUpperCase());
  if (style) {
    tag.dataset.game = style;
  }
  return tag;
}

function makeTopBossCard(boss, displayRank) {
  const card = document.createElement("article");
  card.className = "boss-card featured";
  if (displayRank === 1) {
    card.classList.add("top-boss-card");
  }

  const rank = document.createElement("span");
  rank.className = "rank-number";
  rank.textContent = String(displayRank).padStart(2, "0");
  rank.setAttribute("aria-label", `Top ten position ${displayRank}`);

  const content = document.createElement("div");
  content.className = "featured-content";
  const name = document.createElement("h3");
  name.textContent = boss.name;
  const difficultyStyle = difficultyStyles.get(boss.category);
  if (difficultyStyle) {
    name.dataset.difficulty = difficultyStyle;
  }
  const meta = document.createElement("div");
  meta.className = "card-meta";
  meta.append(makeGameTag(boss.game));
  content.append(name, meta);
  card.append(rank, content);

  return card;
}

function renderCategoryList(rankByBoss) {
  bossList.replaceChildren();
  const categories = new Map();
  bosses.forEach((boss) => {
    if (!categories.has(boss.category)) {
      categories.set(boss.category, []);
    }
    categories.get(boss.category).push(boss);
  });

  if (categories.size === 0) {
    showEmptyMessage(bossList, "No encounters are available in the ledger.");
    return;
  }

  categories.forEach((categoryBosses, category) => {
    const group = document.createElement("section");
    group.className = "category-group";
    const heading = document.createElement("h3");
    heading.className = "category-heading";
    heading.textContent = category;
    const difficultyStyle = difficultyStyles.get(category);
    if (difficultyStyle) {
      heading.dataset.difficulty = difficultyStyle;
    } else if (category === "GIMMICK FIGHTS" || category === "NOT PLAYED/RANKED") {
      heading.dataset.categoryType = "unranked";
    }

    const list = document.createElement("ul");
    list.className = "category-bosses";
    categoryBosses.forEach((boss) => {
      const item = document.createElement("li");
      item.className = "category-boss";
      const rank = document.createElement("span");
      rank.className = "category-boss-rank";
      const position = rankByBoss.get(boss);
      if (position) {
        rank.textContent = `#${position}`;
      } else {
        rank.classList.add("unranked");
        rank.textContent = "—";
        rank.setAttribute("aria-label", "Unranked");
      }
      const name = document.createElement("span");
      name.className = "category-boss-name";
      name.textContent = boss.name;
      const separator = document.createElement("span");
      separator.className = "boss-separator";
      separator.setAttribute("aria-hidden", "true");
      separator.textContent = "|";
      item.append(rank, name, separator, makeGameTag(boss.game));
      list.append(item);
    });

    group.append(heading, list);
    bossList.append(group);
  });
}

function showEmptyMessage(container, message) {
  const empty = document.createElement("p");
  empty.className = "empty-state";
  empty.textContent = message;
  container.append(empty);
}

function renderBosses() {
  const rankedBosses = bosses
    .map((boss, sheetOrder) => ({
      boss,
      sheetOrder,
      difficulty: difficultyOrder.indexOf(boss.category)
    }))
    .filter((entry) => entry.difficulty >= 0)
    .sort((left, right) => right.difficulty - left.difficulty || right.sheetOrder - left.sheetOrder);
  const rankByBoss = new Map(rankedBosses.map((entry, index) => [entry.boss, index + 1]));
  const topTen = rankedBosses.slice(0, 10);

  topTenList.replaceChildren();
  if (topTen.length === 0) {
    showEmptyMessage(topTenList, "No rated encounters found. Add bosses to a difficulty category in the sheet.");
  } else {
    topTen.forEach((entry, index) => topTenList.append(makeTopBossCard(entry.boss, index + 1)));
  }

  entryCount.textContent = `${bosses.length} encounters`;
  renderCategoryList(rankByBoss);
}

try {
  bosses = await loadBosses();
  renderBosses();
  status.textContent = `Ledger restored · ${bosses.length} encounters recorded`;
} catch (error) {
  status.classList.add("error");
  status.textContent = `The ledger could not be summoned. ${error.message}`;
  entryCount.textContent = "Unavailable";
  showEmptyMessage(topTenList, "Ranked encounters will appear here once the sheet is connected.");
  showEmptyMessage(bossList, "Connect a published Google Sheet to reveal the categorized boss list.");
}
