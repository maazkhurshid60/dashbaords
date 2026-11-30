# Phase 1 — Remaining Work

_Last updated: 1 Dec 2026_

What is left in Phase 1, apart from Airtable data cleanup. Sources: [HANDOVER.md](HANDOVER.md), [UAT-PHASE1-CHECKLIST.md](UAT-PHASE1-CHECKLIST.md), the git log, and a scan of the code. Items tagged _(found in code)_ are not in the handover or the checklist.

Tick a box when the item is finished and checked on live data.

## To build

- [x] **Sidebar from Airtable.** The menu now reads the "Site Map & Architecture" table (Product = "VCG Intranet"), ordered by the "Menu Order" column, and falls back to the built-in menu if Airtable has none. Merged in PR #3. _(UAT checklist, Global)_
- [ ] **Per-person sign-in.** Everyone shares one password today. Each person needs their own login, with their name and avatar shown, owner pickers, and admin vs member access. Plan: Supabase for sign-in, roles from Team Members › Intranet Role. _(UAT checklist, Global; COM-20, COM-26)_
  - Needs: the client's decision on how people sign in (magic link, Google, Microsoft or password), who is an admin, and a Supabase project the client owns.
- [ ] **Commenter and Editor roles on shared links.** Every shared page is view only today. Real commenting and editing need sign-in first. _(OPS-22)_
  - Needs: per-person sign-in.
- [ ] **Start a PRANT sweep from the dashboard (Product).** The route answers "not implemented" (501) because no sweep runner is connected. _(found in code)_
  - Needs: the client to say what runs the sweeps. For now they ask PRANT directly through ANT Requests.

## Needs a change in Airtable first

- [ ] **Assign a fix to a person (Product).** Needs a "Fix Task" field in IT & Systems Registry, which doesn't exist. Only ANTs can be picked today. _(found in code)_
- [ ] **"Paused" task status (Productivity).** Tasks Planning has no matching status, so "Paused" is kept in the browser session only. Either add the status or drop "Paused". _(found in code)_

## Built, waiting on the client's keys or setup

- [ ] **Share invite emails.** The code is ready, but it needs a Brevo key to send anything. _(OPS-22)_
  - Needs: Brevo API key, a verified sender address, and emails filled in on Team Members (only 14 of 60 have one).
- [ ] **Slack notifications.** The bell works inside the app, but nothing is sent to Slack. _(COM-24)_
  - Needs: Slack key and the channels to post to.
- [ ] **CRM connections.** Email Intake Scan, Snov.io, Brevo (the Campaigns buttons say "needs an API key"), the site-form, chatbot and forum webhooks, and Slack channels. _(COM-20, COM-32)_
  - Needs: the keys and the webhook details from the client.
- [ ] **Apify scrapers (Social Impact).** The code was added recently, but it needs the Apify token to run.
  - Needs: Apify token.
- [ ] **AI features.** The ANT chat, AI reports and AI email drafting can't answer until the Anthropic account has credits.
  - Needs: Anthropic credits and a monthly spend limit.
- [ ] **Vercel deployment controls (Product).** The controls change nothing until they are configured. _(found in code)_
  - Needs: `VERCEL_TOKEN` and `VERCEL_PROJECT_ID` on the server.
- [ ] **Site monitor (Product).** It shows sample state with "isn't connected yet". _(found in code)_
  - Needs: to be confirmed. I haven't checked what it connects to.

## Blocked on information from the client

- [ ] **Tool Library corrections.** Blocked until the client sends the list of fixes.
- [ ] **ClickUp links.** Blocked until the client sends the URLs for team hierarchies, the Resource Hub, SOPs and manuals.

## Small gap to check

- [ ] **Older Operations record drawer.** It keeps the Task Planning mirror in the browser session only. The Master Card, the main screen, saves it properly. Check whether the old drawer can still be reached, then remove it or finish it. _(found in code)_

## Progress

| Group | Items | Done |
|---|---|---|
| To build | 4 | 1 |
| Needs a change in Airtable first | 2 | 0 |
| Waiting on keys or setup | 7 | 0 |
| Blocked on client information | 2 | 0 |
| Small gap to check | 1 | 0 |
| **Total** | **16** | **1** |

## Documents to update

- [ ] HANDOVER.md and UAT-PHASE1-CHECKLIST.md still list the sidebar and Share as open, and don't mention the Supabase plan, Apify, sync to calendar or the deployment controls.
