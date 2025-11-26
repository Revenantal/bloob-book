/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");

const sanitizeEs3Json = (raw) =>
  raw.replace(/"__type"\s*:\s*"string""([^"]+)"/g, '"__type": "string", "value": "$1"');

const decodeBase64Json = (encoded) => {
  if (!encoded) return null;
  try {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    return JSON.parse(decoded);
  } catch (error) {
    console.error("Failed to decode base64 chunk", error);
    return null;
  }
};

const toList = (value) => (Array.isArray(value) ? value : []);

const readSave = () => {
  const filePath = path.join(process.cwd(), "data", "sample-save.es3");
  const raw = fs.readFileSync(filePath, "utf8");
  const sanitized = sanitizeEs3Json(raw);
  return JSON.parse(sanitized);
};

const writeJson = (relativePath, data) => {
  const filePath = path.join(process.cwd(), relativePath);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log(`wrote ${relativePath} (${data.length} entries)`);
};

const makeRecords = (names) =>
  Array.from(names)
    .sort((a, b) => a.localeCompare(b))
    .map((name, index) => ({ id: index + 1, name }));

const main = () => {
  const data = readSave();

  const bank = decodeBase64Json(data.SavedBankData?.value) ?? [];
  const equipment = decodeBase64Json(data.SavedEquipmentData?.value) ?? [];
  const collectedItems = toList(data.CollectedItem?.value);

  const itemNames = new Set();
  bank.forEach((entry) => itemNames.add(entry.itemName?.trim() ?? "Unknown item"));
  equipment.forEach((entry) => itemNames.add(entry.itemName?.trim() ?? "Unknown item"));
  collectedItems.forEach((name) => itemNames.add(String(name).trim()));

  const souls = new Set(toList(data.CollectedSoul?.value).map((name) => String(name).trim()));
  const bosses = new Set(
    Object.keys((data.bossKillCounts?.value ?? {}) || {}).map((name) => String(name).trim()),
  );
  const npcs = new Set(
    Object.keys((data.npcKillCounts?.value ?? {}) || {}).map((name) => String(name).trim()),
  );

  const itemsRecords = makeRecords(itemNames).map((record) => ({
    ...record,
    type: null,
    iconPath: null,
    wikiOverride: null,
  }));

  const npcRecords = makeRecords(npcs).map((record) => ({
    ...record,
    iconPath: null,
    wikiOverride: null,
  }));

  writeJson("data/reference/items.json", itemsRecords);
  writeJson("data/reference/souls.json", makeRecords(souls));
  writeJson("data/reference/bosses.json", makeRecords(bosses));
  writeJson("data/reference/npcs.json", npcRecords);
};

main();
