# LeadPulse — Automated Lead Management & Email Tracking

A full-stack **MERN** application that captures leads through a form, stores them in MongoDB, automatically sends each lead a personalized email containing a trackable link, and reports email **open** and **link-click** engagement on a live analytics dashboard. An AI step classifies every lead by **category** and **priority**.

Built with MongoDB, Express, React, Node.js, and Tailwind CSS — no other UI frameworks.

---

## What it does

- **Lead capture form** — Full Name, Email, Phone, Company (optional), Requirement/Message, with client-side validation.
- **Database storage** — every submission is persisted in MongoDB with its submission timestamp. Only user-submitted data (plus tracking state the system itself generates) is stored.
- **Automated personalized email** — on submission the backend emails the lead, using their name and requirement dynamically, with a trackable "Learn more" link.
- **Open tracking** — an invisible tracking pixel records when the email is opened.
- **Click tracking** — the in-email link is logged on click, then redirects the recipient to the real destination.
- **Analytics dashboard** — Total Leads, Emails Sent, Emails Opened, Open Rate, Links Clicked, Click Rate, an engagement funnel, and a per-lead table.
- **AI classification (bonus)** — each requirement is classified into a category (e.g. *AI Automation*) and priority (*High / Medium / Low*). Works fully offline with a rule-based classifier, or with a real Anthropic LLM if you supply a key.

---

## Tech stack

| Layer | Choice |
|---|---|
| Database | **MongoDB** (via Mongoose) |
| Backend | **Node.js** + **Express** (ES modules) |
| Email | **Nodemailer** over SMTP |
| Frontend | **React 18** + **Vite** |
| Styling | **Tailwind CSS v3** |
| Routing | React Router |
| HTTP | Axios |
| AI (bonus) | Rule-based classifier (default) or Anthropic SDK (optional) |

---

## Architecture

The system is two independent apps that talk over HTTP.

```
                          ┌──────────────────────────────────────────┐
   Browser (React/Vite)   │              Express backend               │
   ────────────────────   │  ────────────────────────────────────────  │
   Lead form  ──POST──────┼─▶ /api/leads ─▶ classify ─▶ save ─▶ email   │──▶ MongoDB
   Dashboard  ──GET───────┼─▶ /api/analytics  (totals + rates)          │
              ──GET───────┼─▶ /api/leads      (list)                    │
                          │                                            │
   Recipient's inbox      │   tracking endpoints:                      │
   ────────────────────   │   /api/track/open/:id.gif  ─▶ mark opened  │
   opens email  ──────────┼─▶ (loads pixel)                            │
   clicks link  ──────────┼─▶ /api/track/click/:id ─▶ log ─▶ 302 redirect
                          └──────────────────────────────────────────┘
```

**Backend** (`/backend`) is a layered Express app:

- `models/Lead.js` — the single Mongoose schema. It holds the user-submitted fields, the AI `category`/`priority`, the email lifecycle (`emailSent`, `emailSentAt`, `emailError`), and the tracking counters (`opened`/`openCount`, `clicked`/`clickCount`). Mongoose `timestamps` give us `createdAt`, which is the spec's "Submission Time."
- `services/aiClassifier.js` — turns a free-text requirement into `{ category, priority }`.
- `services/emailService.js` — builds the personalized HTML (including the tracking pixel and trackable link) and sends it via Nodemailer.
- `controllers/` — `leadController` (validate → classify → save → send), `trackingController` (open + click), `analyticsController` (counts + rates).
- `routes/` — thin route definitions mounted under `/api/leads`, `/api/track`, `/api/analytics`.

**Frontend** (`/frontend`) is a Vite + React SPA with two routes:

- `/` — the lead capture form (this is your **demo link**).
- `/dashboard` — the analytics dashboard (this is your **dashboard link**).

All metrics on the dashboard come live from `/api/analytics` and `/api/leads`; nothing is hard-coded.

---

## How tracking works

Both mechanisms are the standard email-marketing techniques, implemented from scratch.

**Open tracking — the invisible pixel.** The email HTML embeds a 1×1 transparent GIF whose `src` points at `/api/track/open/<leadId>.gif`. An image can't run code, but the recipient's mail client *fetches* it to display it — and that fetch is the signal. When the request reaches the backend it flips that lead's `opened` flag to `true`, bumps `openCount`, stamps the first/last open time, and returns the transparent pixel. The image is served with no-cache headers so repeat opens can register.

**Click tracking — the redirect hop.** The "Learn more" link in the email doesn't point at the final destination directly. It points at `/api/track/click/<leadId>`. When clicked, the backend logs the click (sets `clicked`, increments `clickCount`, timestamps it) and **then** issues an HTTP 302 redirect to the real URL (`REDIRECT_TARGET_URL`). From the user's perspective it's one seamless click; behind the scenes we recorded the event first. A click also marks the email as opened, since you can't click what you haven't opened — this keeps clicks ≤ opens.

**Rates.** `openRate = opened / sent` and `clickRate = clicked / sent`, rounded to whole percents — matching the percentages in the problem statement's examples.

**An honest caveat about opens.** Pixel-based open tracking is inherently approximate, and this is true of every email platform, not just this one. Some clients (Gmail image proxy, Apple Mail Privacy Protection) pre-fetch or cache images, which can inflate or suppress open counts. **Click tracking is reliable** because it requires a deliberate user action. This is expected industry behavior, not a bug.

**Why the backend URL must be public for a live demo.** The open pixel and click link are fetched by software running on the *recipient's* machine (their mail client, their browser) — not by your server. If `BACKEND_URL` is `http://localhost:5000`, the recipient's device can't reach it, so no opens or clicks register. For live tracking, the backend must be reachable from the open internet (a deployed URL, or an [ngrok](https://ngrok.com) tunnel during local testing). The app still runs fine locally without this; the tracking events just won't fire.

---

## Project structure

```
lead-tracker/
├── backend/
│   ├── server.js                 # Express app + route mounting
│   ├── .env.example              # copy to .env and fill in
│   └── src/
│       ├── config/db.js
│       ├── models/Lead.js
│       ├── services/aiClassifier.js
│       ├── services/emailService.js
│       ├── controllers/{lead,tracking,analytics}Controller.js
│       ├── routes/{lead,tracking,analytics}Routes.js
│       └── utils/pixel.js
└── frontend/
    ├── index.html
    ├── tailwind.config.js
    ├── .env.example              # copy to .env and fill in
    └── src/
        ├── main.jsx              # routes
        ├── App.jsx               # layout + nav
        ├── lib/api.js            # axios client
        └── components/
            ├── LeadForm.jsx
            ├── Dashboard.jsx
            ├── StatCard.jsx
            ├── Funnel.jsx
            └── LeadsTable.jsx
```

---

## Running locally

**Prerequisites:** Node.js 18+, and a MongoDB you can connect to (local `mongod`, or a free MongoDB Atlas cluster).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # then edit .env (see below)
npm run dev                 # starts on http://localhost:5000
```

Minimum `.env` to get running:

- `MONGODB_URI` — your connection string (`mongodb://127.0.0.1:27017/lead_tracker` locally, or your Atlas URI).
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `MAIL_FROM` — any SMTP provider. For a real inbox where open tracking actually fires, Gmail with an **App Password** is easiest (instructions are in `.env.example`). For testing without sending to real inboxes, [Mailtrap](https://mailtrap.io) works well.
- `REDIRECT_TARGET_URL` — where the trackable link ultimately sends people.
- `BACKEND_URL` — leave as localhost for local dev; set to your public URL for live open/click tracking (see the tracking caveat above).
- `AI_PROVIDER` — leave as `rules` for zero-config AI classification.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm run dev                 # starts on http://localhost:5173
```

Open `http://localhost:5173` for the form, `http://localhost:5173/dashboard` for the dashboard.

> Optional: from the project root, `npm install` then `npm run dev:backend` / `npm run dev:frontend` are convenience shortcuts (see root `package.json`).

---

## Testing the full loop

1. Start MongoDB, the backend, and the frontend.
2. Submit the form using **an email address you can actually open** (so SMTP delivers somewhere real).
3. Watch the lead appear on `/dashboard` with its AI category and priority, and **Emails Sent** increment.
4. Open the received email → **Emails Opened** registers (requires a public `BACKEND_URL` — use ngrok locally).
5. Click "Learn more" → you're redirected to the target site and **Links Clicked** registers.
6. Hit **Refresh** on the dashboard to see updated totals, rates, and the engagement funnel.

---

## Deploying (to get real demo + dashboard links)

A clean, free-tier-friendly split:

- **Database** → MongoDB Atlas (free M0 cluster). Put its URI in the backend's `MONGODB_URI`.
- **Backend** → Render / Railway / Fly. Set every backend env var there. Crucially set `BACKEND_URL` to the service's **public** URL so tracking works, and set `CORS_ORIGIN` to your frontend URL.
- **Frontend** → Vercel / Netlify (static build). Set `VITE_API_URL` to the deployed backend URL, build with `npm run build`, serve `dist/`.

After deploying, your **demo link** is the frontend root and your **dashboard link** is `/dashboard` on the same host.

---

## The AI feature (bonus)

`AI_PROVIDER=rules` (the default) uses an offline keyword classifier — no API key, no network, deterministic. It scores the requirement across categories (AI Automation, Web Development, E-commerce, Mobile App, Data & Analytics, Marketing & SEO), picks the best match, and assigns a priority, with urgency words ("urgent", "asap") bumping priority up. So *"I need a chatbot for my website"* → **AI Automation / High**, exactly like the spec's example.

To use a real LLM instead, set `AI_PROVIDER=anthropic`, run `npm i @anthropic-ai/sdk` in `backend/`, and add `ANTHROPIC_API_KEY`. If the key or SDK is missing, it safely falls back to the rule-based classifier, so the app never breaks.

---

## A note on the "only user-submitted data" requirement

The spec says the database should contain only user-submitted data. The `Lead` document stores exactly the submitted fields plus the data the system must generate to do its job: the AI category/priority and the email/open/click tracking state. No third-party or scraped data is added.
# LeadPlease
