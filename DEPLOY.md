# Hosting `araqah.ng`

Your app is a single full-stack Node.js server (Express 5 + React/Vite build + `node:sqlite` + local image uploads).  
Using the included `Dockerfile`, it deploys cleanly with **one persistent volume** mounted at `/data`.

---

## Option 1 (Recommended): Railway (~$5/mo, easiest)

1. Push this project to a GitHub repository.
2. Sign in at [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub Repo**.
3. Railway automatically detects the `Dockerfile`.
4. Add a **Volume** to your service:
   - Mount Path: `/data`
   - *(This keeps your SQLite database and uploaded product/banner images safe across every redeploy.)*
5. Under **Variables**, add:
   - `ARAQAH_SECRET` = a long random string (e.g. from `openssl rand -hex 32`)
   - `DATA_DIR` = `/data`
   - `PORT` = `3001`
6. Under **Settings → Networking → Custom Domain**, add `araqah.ng` and `www.araqah.ng`.
7. Copy the DNS records Railway gives you into your `.ng` domain registrar.

---

## Option 2: Render (Web Service + Disk)

1. Push to GitHub → sign in at [render.com](https://render.com) → **New → Web Service**.
2. Choose **Docker** runtime.
3. Attach a **Persistent Disk** mounted at `/data`.
4. Set environment variables:
   - `ARAQAH_SECRET` = long random string
   - `DATA_DIR` = `/data`
   - `PORT` = `3001`
5. Add custom domain `araqah.ng` under **Settings → Custom Domains**.

---

## Option 3: Buy & Connect the `araqah.ng` Domain

Purchase `araqah.ng` from a NiRA-accredited registrar (e.g., **Whogohost**, **QServers**, **GO54**, or **DomainKing**), then point DNS to your host:
- `CNAME` for `www` → your Railway/Render hostname
- `ALIAS` / `ANAME` or `A` record for `@` (`araqah.ng`) → provided by your host (or route DNS through free **Cloudflare** for easy CNAME flattening + extra speed/DDoS protection).

---

## Before Accepting Real Customers

- [ ] **Change the default Admin password** (`admin@araqah.ng` / `Admin1234!`) immediately after going live.
- [ ] Set a strong unique `ARAQAH_SECRET` env variable.
- [ ] Replace the simulated Paystack checkout modal with real **Paystack Inline + Webhook verification** using your live secret/public keys.
- [ ] Add transactional emails (e.g., **Resend** or **ZeptoMail**) for order receipts and password resets.
- [ ] Schedule periodic backups of `/data/araqah.sqlite`.
