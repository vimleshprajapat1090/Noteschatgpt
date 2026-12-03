# Perfect Note Ultimate

A responsive, installable notebook workspace built with React, TypeScript and Vite. This project is a browser/PWA application, not a native Android APK.

## Features

- Handwriting canvas with five pen presets, colour and thickness controls
- Highlighter with straight/orthogonal line mode
- Laser pointer (line and dot modes)
- Rectangle, circle, triangle, line and arrow drawing
- Three eraser modes: stroke removal, point/segment pixel erasing, and broad selection erasing
- Text tool: tap the page and type a text label
- Undo/redo for ink strokes
- Multiple notebooks and independently saved pages
- Seven page templates: blank, ruled, grid, dotted, Cornell, music and planner
- Image/file attachment import
- Per-device autosave using browser local storage
- JSON backup export and JSON backup restore
- Print-to-PDF export (use the browser/system “Save as PDF” option)
- Responsive layout for desktop, tablet and mobile
- PWA manifest and service worker for installability and an offline app shell

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Data and limitations

Notes are stored in the current browser on the current device. They do not automatically sync to another device. Export JSON backups regularly and keep them somewhere safe. Importing a JSON backup restores the saved workspace. General document attachments are currently stored as file references/names; image attachments are embedded in the local workspace. PDF export prints the active page. Cloud sync, accounts, handwriting recognition, PDF annotation/import rendering, collaboration and native Android packaging are not configured because no backend or signing credentials were supplied.
