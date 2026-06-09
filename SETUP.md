# JobTrack — Setup Guide

## Step 1 — Google Sheet + Apps Script

1. Go to [sheets.google.com](https://sheets.google.com) → create a new sheet
2. Name it anything (e.g. **JobTrack DB**)
3. Click **Extensions → Apps Script**
4. Delete all default code in the editor
5. Paste the entire content of **`APPSCRIPT.gs`** (from this project)
6. Click 💾 Save → name the project **JobTrack API**

### Deploy as Web App

7. Click **Deploy → New deployment**
8. Click the ⚙️ gear icon → select **Web app**
9. Set:
   - **Description**: JobTrack API
   - **Execute as**: Me
   - **Who has access**: Anyone
10. Click **Deploy** → Authorize when prompted
11. **Copy the Web App URL** — it looks like:
    ```
    https://script.google.com/macros/s/AKfycb.../exec
    ```

> ⚠️ Every time you edit the Apps Script, you must create a **New deployment** to pick up changes.

---

## Step 2 — Local Development

```bash
# Clone or download this project, then:
npm install

# Create environment file
cp .env.example .env.local

# Paste your Web App URL
# Edit .env.local:
VITE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ID/exec

npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Step 3 — Deploy to Vercel

### Option A — Vercel CLI
```bash
npm install -g vercel
vercel
# Follow prompts, then add env var:
vercel env add VITE_SCRIPT_URL
```

### Option B — Vercel Dashboard (recommended)
1. Push this project to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
3. Framework: **Vite** (auto-detected)
4. Before deploying, go to **Environment Variables** and add:
   - Key: `VITE_SCRIPT_URL`
   - Value: your Apps Script Web App URL
5. Click **Deploy** 🚀

---

## How it works

```
React App (Vercel)
      │
      │  fetch (GET/POST)
      ▼
Apps Script Web App
      │
      │  SpreadsheetApp API
      ▼
Google Sheet (your DB)
```

| Action        | HTTP       | Apps Script          |
|---------------|------------|----------------------|
| Load jobs     | GET        | `doGet` → `getAll`   |
| Add job       | POST       | `doPost` → `create`  |
| Edit job      | POST       | `doPost` → `update`  |
| Delete job    | POST       | `doPost` → `delete`  |
| Update status | POST       | `doPost` → `update`  |

---

## Notes

- The Google Sheet will auto-create a **Jobs** tab on first use
- You can view/edit data directly in the sheet anytime
- Free — no paid services needed
- Data is yours, stored in your Google account
