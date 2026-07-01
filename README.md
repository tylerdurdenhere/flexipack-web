# FlexiPack Builder — Web App (Dev Setup)

This is the React + Vite frontend for FlexiPack Builder. It connects to the
backend API server you already have running on `http://localhost:3000`.

## Prerequisites

- Node.js 18+ (you already have this — confirmed via `npm -v` = 11.13.0)
- The FlexiPack backend running on port 3000 (`node server.js` in the
  `flexipack-backend` folder)

## Setup

1. Extract this folder anywhere on your machine, e.g.
   `E:\Umair\projects\FlexiPack_builder\flexipack-web`

2. Install dependencies:
   ```bash
   cd flexipack-web
   npm install
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Vite will print a local URL (usually `http://localhost:5173`) and should
   open it automatically in your browser.

## Running both servers together

You need **two terminals open at the same time**:

**Terminal 1 — Backend**
```bash
cd flexipack-backend
node server.js
```
Should show: `FlexiPack API running on http://localhost:3000`

**Terminal 2 — Frontend**
```bash
cd flexipack-web
npm run dev
```
Should show: `Local: http://localhost:5173`

Open `http://localhost:5173` in your browser. The status pill at the top of
the app should show **"Live pricing connected"** (green dot) — this confirms
the frontend can reach the backend.

## Project structure

```
flexipack-web/
├── index.html          ← HTML entry point
├── package.json
├── vite.config.js      ← Dev server config (port 5173)
└── src/
    ├── main.jsx         ← React bootstrap
    └── App.jsx          ← The FlexiPack Builder app
```

## Troubleshooting

**Status pill shows "API offline"**
- Make sure `node server.js` is running in the backend folder and shows no
  errors.
- Check `http://localhost:3000/api/health` directly in your browser — it
  should return JSON.

**CORS errors in browser console**
- The backend's CORS config allows `http://localhost:5173` by default. If
  Vite picks a different port (e.g. 5174 because 5173 is busy), either close
  whatever is using 5173, or update the `cors()` origin list in
  `flexipack-backend/server.js` to include the new port.

**Port 5173 already in use**
- Vite will automatically try 5174, 5175, etc. Just make sure the backend's
  CORS list includes whichever port you land on (see above).

## Making changes

`src/App.jsx` is the entire application. Vite has hot-module-reload, so any
change you save will instantly reflect in the browser without a full reload.
