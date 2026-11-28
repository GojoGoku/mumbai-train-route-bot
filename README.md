# Local Train Route Bot — App, Embeddable Widget & Commercial Kit

Turned into a complete, publishable, and sell-ready product:
1. **Installable Mobile & Desktop App (PWA)** ([index.html](index.html), [manifest.webmanifest](manifest.webmanifest), [sw.js](sw.js)) — offline-ready, persists megablocks/delays/settings/theme in `localStorage`.
2. **White-Label Embeddable Widget (`<mumbai-train-bot>`)** ([widget/train-bot-widget.js](widget/train-bot-widget.js)) — drop into any train website or WebView app in 2 lines (floating assistant button or inline tab).
3. **Commercial Serverless JSON API** ([api/plan.js](api/plan.js) for Vercel, [functions/api/plan.js](functions/api/plan.js) for Cloudflare Pages) — supports customer API keys + domain allowlists (`TRAIN_BOT_API_KEYS`) and central live megablock alerts (`TRAIN_BOT_LIVE_ALERTS`).
4. **Buyer & White-Label Configurator Page** ([sell.html](sell.html)) — live widget customizer + pricing/license packages to share with buyers.

---

## 1. Run Locally

```powershell
python -m http.server 8000
```

- Standalone App (PWA): `http://localhost:8000/`
- Embed Demo (Host Train App): `http://localhost:8000/widget/demo-train-app.html`
- White-Label & Sell Page: `http://localhost:8000/sell.html`
- Engine Unit Tests: `http://localhost:8000/tests/engine-tests.html`

---

## 2. Upload This Repo to GitHub

> **Note:** Remember to update [LICENSE](LICENSE) with your name/email, and choose **Private** on GitHub if you plan to sell the source code commercially without giving away source access publicly.

### Option A: Upload directly in your browser (No Git install needed)
1. Sign in to [github.com/new](https://github.com/new) and create a repository (e.g. `mumbai-train-route-bot`).
2. Click **uploading an existing file** on the new repository page.
3. Open `C:\Users\shlok\.gemini\antigravity\scratch\mumbai-train-route-bot` in File Explorer, select all files/folders **except** `.env` (if you create one), and drag them into GitHub.
4. Click **Commit changes**.

### Option B: Push via Git CLI (if you install Git for Windows)
```powershell
cd "C:\Users\shlok\.gemini\antigravity\scratch\mumbai-train-route-bot"
git init
git add .
git commit -m "Initial commit: PWA, embeddable bot widget, commercial API"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mumbai-train-route-bot.git
git push -u origin main
```

---

## 3. Publish Live (Vercel or Cloudflare Pages)

1. Connect your GitHub repository to **Vercel** ([vercel.com/new](https://vercel.com/new)) or **Cloudflare Pages**.
2. Leave **Build command** empty and set **Output directory** to `.` (root).
3. *(Optional, for selling API/Widget access)* Add Environment Variables in your Vercel / Cloudflare dashboard (see [.env.example](.env.example)):
   - `TRAIN_BOT_API_KEYS` — e.g. `{"tb_live_client1":["https://client1.com"]}`
   - `TRAIN_BOT_LIVE_ALERTS` — e.g. `{"blocks":[{"line":"H","a":"Kurla","b":"Vashi"}],"delays":[]}`

---

## 4. Embed or Sell to Any Train App

### A. Web / Hybrid Train App (White-Label Widget)
```html
<script type="module" src="https://YOUR-SITE.vercel.app/widget/train-bot-widget.js"></script>
<mumbai-train-bot
  title="MyTrain Route Assistant"
  powered-by="none"
  accent="#0b5cad"
  api-url="https://YOUR-SITE.vercel.app/api/plan"
  api-key="tb_live_client1">
</mumbai-train-bot>
```

### B. Native Android / Flutter / iOS Train App
```http
POST https://YOUR-SITE.vercel.app/api/plan
X-API-Key: tb_live_client1
Content-Type: application/json

{
  "query": "Bandra to Panvel, bus at 10 am",
  "blocks": [],
  "delays": []
}
```

### C. Google Play Store (Optional)
Once deployed over HTTPS, paste your live URL into [pwabuilder.com](https://www.pwabuilder.com/) to generate a signed Android APK/AAB (Trusted Web Activity).
