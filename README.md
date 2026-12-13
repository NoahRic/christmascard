# Yuletide Press — Christmas Card Insert Studio

A 100% client-side, privacy-preserving web app for designing and printing Christmas card photo-grid inserts.

Live site (once GitHub Pages + custom domain are configured): **https://noahric.dev/christmascard/**

## Features

- **Configurable Trim Sizes & Multi-Up Sheets:** Presets for `4" × 6"`, `3" × 5"` (fits **4-up** on `8.5" × 11"`), `4.75" × 6.75"` (fits inside folded `5" × 7"` cards), `5" × 7"`, `5.5" × 8.5"` Half-Letter, and custom dimensions.
- **Flexible Photo Grids & Greeting Tile:** Uniform `1×1`–`4×4` grids, Hero Collage layouts, and a 1-click **Center Greeting Tile** for 8-photo `3×3` cards.
- **Auto-Linked Back / Page-2 Captions:** Switch between **Thumbnail List**, **Matching Spatial Grid**, and **Numbered List + Mini Grid-Key Legend**, with an optional **Family Note** and **Clean B&W Ink-Saver** mode.
- **6 Holiday Stationery Themes:** Pine & Holly Botanical, Candy-Cane Stripe, Cream & Gold Line Art, Winter Navy Snowflake, Tartan Plaid, and Clean Minimalist, with multi-line headers/footers.
- **300 DPI Print Exports:** Generates print-ready PDFs for **FedEx Office / Kinko's Duplex**, **Home Photo Paper + Page 2**, and **Home Manual Duplex** (with mm alignment nudges, `1/16"` bleed, and outer corner crop marks).
- **100% Private:** All photos and captions stay in your browser (`IndexedDB`) with JSON backup/restore and a downloadable single-file offline `.html` build.

## Local Development

```bash
npm install
npm run dev
```

## Run Tests & Build

```bash
npm test -- --run
npm run build:offline
npm run build
```
