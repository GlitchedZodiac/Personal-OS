#!/usr/bin/env node
// Extract every icon the watch boards draw, verbatim, into the watch app's
// asset catalog as vector PDFs.
//
// THE PORT GATE: assets come from the design file, never redrawn. Each board
// in docs/design/pitaya-look/canvases/watch/ carries its icons as inline SVG
// <symbol>s. Each symbol is copied into a standalone 24x24 SVG
// (currentColor -> black, so the asset is a template image that takes the
// foreground colour in SwiftUI) and printed to PDF by Chromium, which
// resolves the masks (the heart's knocked-out beat line, the done tick),
// transforms and even-odd fills exactly as the canvas viewer draws them.
//
// Run from the repo root:   node ios/scripts/extract-board-icons.mjs
// Needs Playwright with Chromium (present in cloud sessions). Re-run whenever
// a board's icons change; the output folder is rewritten from scratch.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BOARDS = "docs/design/pitaya-look/canvases/watch";
const OUT = "ios/WatchApp/Assets.xcassets/BoardIcons";
const SYMBOL = /<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g;

if (!fs.existsSync(BOARDS)) {
  console.error(`run from the repo root (${BOARDS} not found)`);
  process.exit(1);
}

const found = new Map();
for (const file of fs.readdirSync(BOARDS).filter((f) => f.endsWith(".dc.html")).sort()) {
  const html = fs.readFileSync(path.join(BOARDS, file), "utf8");
  for (const [, id, box, body] of html.matchAll(SYMBOL)) {
    const prior = found.get(id);
    if (prior && prior.body !== body) {
      // Same id drawn twice with different bodies: keep the first board's
      // (alphabetical) and say so, never merge silently.
      console.error(`note: ${id} differs in ${file}; kept ${prior.file}`);
      continue;
    }
    if (!prior) found.set(id, { file, box, body });
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "Contents.json"),
  JSON.stringify({ info: { author: "xcode", version: 1 } }, null, 2) + "\n");

const browser = await chromium.launch();
const page = await browser.newPage();
for (const id of [...found.keys()].sort()) {
  const { box, body } = found.get(id);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="${box}">` +
    body.replaceAll("currentColor", "#000000") + "</svg>";
  await page.setContent(
    `<html><head><style>@page{size:24px 24px;margin:0}html,body{margin:0;padding:0}` +
    `svg{display:block}</style></head><body>${svg}</body></html>`);
  const name = `board-${id}`;
  const folder = path.join(OUT, `${name}.imageset`);
  fs.mkdirSync(folder);
  await page.pdf({ path: path.join(folder, `${name}.pdf`), width: "24px", height: "24px",
    pageRanges: "1" });
  fs.writeFileSync(path.join(folder, "Contents.json"), JSON.stringify({
    images: [{ filename: `${name}.pdf`, idiom: "universal" }],
    info: { author: "xcode", version: 1 },
    properties: { "preserves-vector-representation": true, "template-rendering-intent": "template" },
  }, null, 2) + "\n");
}
await browser.close();
console.log(`${found.size} icons -> ${OUT}`);
