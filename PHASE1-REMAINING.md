# Phase 1 — Remaining Work

_Last updated: 1 Dec 2026_

What is left in Phase 1, apart from Airtable data cleanup and deployment settings. Sources: [HANDOVER.md](HANDOVER.md), [UAT-PHASE1-CHECKLIST.md](UAT-PHASE1-CHECKLIST.md) and the git log.

Tick a box when the item is finished and checked on live data.

## To build

- [ ] **Sidebar from Airtable.** The menu is typed into the code now. It should read the "Site Map & Architecture" table, so pages and their "Soon" labels can change without touching code. _(UAT checklist, Global)_
  - Needs: nothing from the client.
- [ ] **Per-person sign-in.** Everyone shares one password today. Each person needs their own login, with their name and avatar shown, owner pickers, and admin vs member access. _(UAT checklist, Global; COM-20, COM-26)_
  - Needs: a decision from the client on how people sign in. Team Members already holds email and Intranet Role.

## Built, waiting on the client's keys or setup

- [ ] **Share invite emails.** The code is ready, but it needs a Brevo key to send anything. _(OPS-22)_
  - Needs: Brevo API key, a verified sender address, and emails filled in on Team Members.
- [ ] **Slack notifications.** The bell works inside the app, but nothing is sent to Slack. _(COM-24)_
  - Needs: Slack key and the channels to post to.
- [ ] **CRM connections.** Email Intake Scan, Snov.io, Brevo, the site-form, chatbot and forum webhooks, and Slack channels all need the client's keys and setup. _(COM-20, COM-32)_
  - Needs: the keys and the webhook details from the client.
- [ ] **Apify scrapers.** The code was added recently, but it needs the Apify token to run.
  - Needs: Apify token.
- [ ] **AI features.** The ANT chat and AI reports can't answer until the Anthropic account has credits.
  - Needs: Anthropic credits and a monthly spend limit.

## Blocked on information from the client

- [ ] **Tool Library corrections.** Blocked until the client sends the list of fixes.
- [ ] **ClickUp links.** Blocked until the client sends the URLs for team hierarchies, the Resource Hub, SOPs and manuals.

## Progress

| Group | Items | Done |
|---|---|---|
| To build | 2 | 0 |
| Waiting on keys or setup | 5 | 0 |
| Blocked on client information | 2 | 0 |
| **Total** | **9** | **0** |
