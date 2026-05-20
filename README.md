# NumTrace Pro — Golu Sarkar API

Number → Name lookup API wrapper, branded under **Golu Sarkar**.

## Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | API info |
| GET | `/health` | Health check |
| GET | `/lookup?num=9876543210` | Name lookup |

### Response Example
```json
{
  "success": true,
  "provider": "Golu Sarkar",
  "service": "NumTrace Pro",
  "number": "9876543210",
  "results": [
    { "name": "munna patel", "priority": 3 }
  ]
}
```

---

## Deploy on Render

1. Push this folder to a **GitHub repo**
2. Go to [render.com](https://render.com) → **New → Web Service**
3. Connect your GitHub repo
4. Set these settings:

| Field | Value |
|-------|-------|
| Runtime | **Node** |
| Build Command | `npm install` |
| Start Command | `npm start` |

5. *(Optional)* Add environment variable:
   - `MY_API_KEY` = `your_secret_key` → enables auth via `x-api-key` header or `?key=` param

6. Click **Deploy** ✅

---

## Usage

```bash
# Public (no auth)
curl https://your-app.onrender.com/lookup?num=8516093581

# With auth key
curl https://your-app.onrender.com/lookup?num=8516093581 \
  -H "x-api-key: your_secret_key"
```

---

Built by **Golu Sarkar** · golulsarkar.dev
