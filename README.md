# Multi-tenant AI Assistant

A production-style multi-tenant AI assistant platform with a config-driven admin dashboard, built with Next.js 14 App Router, MongoDB, and Gemini AI.

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Gemini API key (free tier at https://aistudio.google.com) — optional, falls back to mock responses

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
MONGODB_URI=mongodb://localhost:27017/multi-tenant-ai
GEMINI_API_KEY=your_key_here          # optional — mock responses used if missing
SESSION_SECRET=change-me-in-production
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Seed the database
```bash
npm run seed
```

This creates:
- 2 projects: **Acme Corp** (`/projects/acme`) and **Globex Inc** (`/projects/globex`)
- 4 users (see below)
- 2 product instances with Shopify + CRM integrations
- Sample conversations
- Dashboard config documents (the ones that drive the admin UI)

### 4. Run the app
```bash
npm run dev
```

Open http://localhost:3000

---

## Demo Users

| Email | Role | Project | Admin Dashboard |
|-------|------|---------|-----------------|
| alice@acme.com | Admin | Acme Corp | ✅ /projects/acme/admin |
| bob@acme.com | Member | Acme Corp | ❌ |
| carol@globex.com | Admin | Globex Inc | ✅ /projects/globex/admin |
| dave@globex.com | Member | Globex Inc | ❌ |

Login is email-only (no password) — this is a demo stub.

---

## Config-Driven Admin Dashboard

### How it works

The admin dashboard layout is **entirely driven by a MongoDB document** in the `dashboardconfigs` collection. No code changes are needed to modify the dashboard.

**Collection:** `dashboardconfigs`  
**Key field:** `projectId` (links to a project)

The document structure:
```json
{
  "projectId": "<ObjectId>",
  "title": "Dashboard Title",
  "description": "Subtitle shown on the page",
  "sections": [
    {
      "id": "overview",
      "title": "Overview",
      "order": 1,
      "visible": true,
      "widgets": [
        {
          "id": "stat-total",
          "type": "stat_card",
          "title": "Total Conversations",
          "order": 1,
          "visible": true,
          "config": { "statKey": "total_conversations" }
        }
      ]
    }
  ]
}
```

### Verifying config-driven behavior

**Step 1:** Login as `alice@acme.com` and go to `/projects/acme/admin`

**Step 2:** Open MongoDB (Compass or shell) and find the `dashboardconfigs` document for Acme:
```js
db.dashboardconfigs.findOne({ /* acme project */ })
```

**Step 3:** Hide a section by setting `visible: false`:
```js
db.dashboardconfigs.updateOne(
  { "sections.id": "team" },
  { $set: { "sections.$.visible": false } }
)
```

**Step 4:** Refresh the admin dashboard — the "Team & Products" section disappears immediately.

**Step 5:** Hide a specific widget:
```js
db.dashboardconfigs.updateOne(
  { "sections.id": "overview" },
  { $set: { "sections.$[s].widgets.$[w].visible": false } },
  { arrayFilters: [{ "s.id": "overview" }, { "w.id": "stat-users" }] }
)
```

**Step 6:** Change the dashboard title:
```js
db.dashboardconfigs.updateOne(
  {},
  { $set: { "title": "My Custom Dashboard Title" } }
)
```

### Available widget types

| Type | Description |
|------|-------------|
| `stat_card` | Single metric card. `config.statKey` controls which stat |
| `conversation_list` | Recent conversations list. `config.limit` controls count |
| `integration_status` | Shows enabled/disabled integrations per product instance |
| `recent_activity` | Activity feed of recent conversations |
| `user_list` | Team members with roles |
| `product_instances` | Product instances with integration status |

### `statKey` values for `stat_card`
- `total_conversations`
- `conversations_today`
- `conversations_week`
- `total_users`
- `total_products`

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        UI Layer                          │
│  Next.js App Router pages + React components            │
│  TanStack Query hooks (no direct DB calls from UI)      │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP
┌────────────────────▼────────────────────────────────────┐
│                    Route Handlers                        │
│  /api/auth/*  /api/projects/[slug]/**                   │
│  Thin: parse request → call service → return response   │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                   Access Layer                           │
│  src/access/rules.ts — pure functions, no DB calls      │
│  assertAdmin(), assertProjectAccess(), canRead*()       │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                  Service Layer                           │
│  projectService, conversationService, dashboardService  │
│  Business logic + data access + AI orchestration        │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                  Data Layer                              │
│  Mongoose models: Project, User, ProductInstance,       │
│  Conversation, DashboardConfig                          │
│  MongoDB (multi-tenant via projectId scoping)           │
└─────────────────────────────────────────────────────────┘
```

### Multi-tenant model

- **Project** = tenant boundary. Every resource is scoped by `projectId`.
- **User** belongs to exactly one project with a role (`admin` | `member`).
- **ProductInstance** links a product type to a project (e.g., "AI Sales Assistant" for Acme).
- **Conversation** is scoped to `projectId` + `productInstanceId` + `userId`.
- **DashboardConfig** is one document per project, drives the admin UI layout.

### Authorization (server-enforced)

All authorization happens in route handlers before any service call:
1. `assertAuthenticated(session)` — must be logged in
2. `assertProjectAccess(session, projectId)` — must belong to the project
3. `assertAdmin(session)` — admin-only routes (dashboard, integration toggles)

Members cannot access other tenants' data or the admin dashboard.

### AI flow

The service layer (`conversationService.ts`) controls when AI is called:
1. User message is saved
2. Enabled integrations are checked → step messages added
3. System prompt is built based on product type + active integrations
4. Gemini API is called (with rate-limit fallback)
5. Assistant response is saved

---

## Running Tests

```bash
npm test
```

Tests cover all pure access rule functions (21 tests).

---

## What's Mocked

- **Authentication**: Email-only login (no passwords). Session is a base64-encoded cookie. In production, use JWT or NextAuth.
- **Integrations**: Shopify and CRM integrations are simulated. The service checks which are enabled and adds step messages + adjusts the AI system prompt. No real API calls are made to Shopify/CRM.
- **AI responses**: If `GEMINI_API_KEY` is not set or is the placeholder value, mock responses are returned based on keyword matching. With a real key, Gemini 1.5 Flash is used.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `GEMINI_API_KEY` | Optional | Gemini AI API key. Falls back to mock if missing |
| `SESSION_SECRET` | ✅ | Secret for session signing |
| `NEXT_PUBLIC_APP_URL` | Optional | App URL for absolute links |

---

## Deployment (Vercel)

1. Push to GitHub
2. Import in Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

The `MONGODB_URI` should point to MongoDB Atlas for production.
