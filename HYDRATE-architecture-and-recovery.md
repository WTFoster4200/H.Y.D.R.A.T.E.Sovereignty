# H.Y.D.R.A.T.E. Sovereignty — System Architecture & Recovery Guide

**Purpose of this document:** if something breaks, an account gets lost, or you need to hand this project to a developer you've never met, this document should be enough — on its own — for them to understand how everything fits together and rebuild it from zero if needed. It is written to be read by someone who has never seen this project before.

Keep this document itself somewhere durable and separate from any single service listed in it (a password manager's notes section, a cloud drive, a printed copy) — the whole point is that it survives even if any one piece below doesn't.

---

## 1. What this system is, in one paragraph

H.Y.D.R.A.T.E. Sovereignty is a two-tier recovery program. **Tier 1, the System Re-Write (SRW),** is a daily word-selection exercise where users pick and handwrite "asset" words in cursive with their non-dominant hand over 70 days. **Tier 2, the POND (Pattern Observation of Neural Data),** is an AI reflection tool — users drop their day's words in and an AI (Claude, via Anthropic's API) reflects patterns back to them, in one of three modes (interview-style, user-led, or AI-led). The POND is the primary paid product; the SRW is a lower-cost standalone tier, included free with a POND subscription.

---

## 2. The moving pieces, and what each one actually does

| Service | What it does here | What's stored there |
|---|---|---|
| **Netlify** | Hosts the actual website files, and runs the one piece of server-side code (`pond.js`) that talks to Anthropic's API on the site's behalf | Your site files, your deploy history, your environment variables (including the Anthropic API key) |
| **Supabase** | A real database, separate from Netlify. Handles user login/signup and is meant to hold trial status, POND access, and session history | User accounts (`auth.users`), profile rows (`profiles` table), daily session history (`daily_sessions` table) |
| **Anthropic API** | The actual AI that generates POND reflections | Nothing persists here — it's called fresh each time, no memory between calls |
| **GitHub** *(in progress)* | Will become the permanent home of your actual code, replacing manual file uploads | Every version of every file, with full history |
| **Stripe** *(not yet built)* | Will eventually handle real payment and subscription status | Not yet connected to anything |

**Critical thing to understand:** these are four/five *independent* services. None of them depend on each other's continued existence to keep functioning on their own — but your *site* depends on all of them being correctly connected together. Losing access to one doesn't destroy the others; it breaks the connection between them, which is recoverable if you still have this document and your code.

---

## 3. How a single POND request actually flows

1. Someone opens `the-pond.html` (served by Netlify) in their browser.
2. They drop in 12–24 words and click through.
3. Their browser calls `/.netlify/functions/pond` — a small piece of server code (`pond.js`) that lives on Netlify.
4. `pond.js` reads the Anthropic API key from Netlify's environment variables (never visible to the browser) and calls Anthropic's API with the person's words.
5. Anthropic sends back a reflection; `pond.js` passes it straight back to the browser.
6. The browser displays it.

Separately, for login: `system-rewrite.html` and `the-pond.html` both talk *directly* to Supabase from the browser (using the public "publishable" key, which is safe to expose) to handle sign-up, sign-in, and — eventually — reading trial/access status.

---

## 4. Full file inventory — what needs to exist, and where

| File | Lives in | Purpose |
|---|---|---|
| `system-rewrite.html` | Netlify root | Tier 1 — the 70-day word-selection exercise |
| `the-pond.html` | Netlify root | Tier 2 — the AI reflection tool |
| `index.html` | Netlify root | Main site / landing page |
| `logo.png` | Netlify root | Site logo (previously broken as embedded base64; now a proper standalone file) |
| `The Pond.mp3` | Netlify root | The song that plays once someone completes their SRW selection |
| `netlify.toml` | Netlify root | Configuration — tells Netlify where the functions folder is, and sets extended timeouts for AI-calling functions |
| `netlify/functions/pond.js` | Netlify functions folder | The server-side code that safely calls Anthropic's API for the POND |
| `netlify/functions/calibrate.js` | Netlify functions folder | **Legacy** — the old Daily Calibration feature, since replaced by the POND in the System Re-Write's UI. Worth confirming whether anything still calls this before deleting it. |
| `supabase-schema.sql` | Not deployed anywhere — a one-time setup script | Recreates both database tables and their security rules from scratch if the Supabase project is ever lost |

---

## 5. Accounts and credentials — what you need, and where to keep the real values

**Do not store actual passwords or API keys in this document.** This is a checklist of *what exists*, not the secrets themselves — keep those in a password manager.

- [ ] Netlify account login
- [ ] Netlify site: `hydratesovereignty.com`
- [ ] Supabase account login
- [ ] Supabase project URL: `https://fstsqqzgsonnlxrnaefj.supabase.co`
- [ ] Supabase **publishable** key (safe to share, already in the site's code)
- [ ] Supabase **service_role** key or **secret** key (⚠️ never share, never put in site code — only needed later for a Stripe webhook)
- [ ] Anthropic Console account login
- [ ] Anthropic API key (stored in Netlify's environment variables as `ANTHROPIC_API_KEY`)
- [ ] Domain registrar login (wherever `hydratesovereignty.com` was purchased)
- [ ] GitHub account login *(once connected)*

---

## 6. Key design decisions, and why they're built this way

- **The `has_pond_access` field can only be changed by a trusted server process, never by a user's own browser.** This is enforced at the database level (column-level permissions in Supabase), not just in the website's code — meaning even a technically skilled user can't grant themselves free access by editing things in their browser.
- **Trial length is 5 days, not 3.** Chosen deliberately so someone has time to try more than one POND conversation mode and start noticing a real pattern before the trial ends — the theory being that's the moment that actually motivates someone to subscribe.
- **The SRW and POND are intentionally loosely coupled.** The only connection between them is a same-day word list handed off via the browser's local storage (`hydrate_today_list`) — not a shared login, not shared logic. This was a deliberate choice to keep the two tiers cleanly separable.
- **Session history is meant to be append-only.** The database rules only allow editing *today's* entry — past days are permanently locked once written, so the 70-day record can't be retroactively rewritten.

---

## 7. Known gaps — what is NOT actually finished yet

Being honest about this is the entire point of a recovery document. As of this writing:

1. **Trial status and POND access are not actually connected to the Supabase account system yet.** Login/signup works and is real. But whether someone is inside their trial, has paid access, or how many days they've done — all of that still reads from the browser's local storage (`localStorage`), completely disconnected from the `profiles` table that was built for exactly this purpose. This means: right now, clearing your browser cache would reset someone's trial and streak, even though they have a real logged-in account. **This is the single most important unfinished piece.**
2. **There is no real payment processing.** `has_pond_access` exists as a field in the database, but nothing sets it to `true` yet — that requires Stripe, which hasn't been built.
3. **`calibrate.js` may be orphaned code** — worth checking whether `index.html` or anything else still calls it before assuming it's safe to delete.
4. **The deploy method is mid-transition.** This project was deployed via Netlify Drop (which does not support the serverless functions at all), then briefly via the Netlify CLI, and is in the process of moving to GitHub-connected auto-deploy for a more durable, terminal-free workflow going forward.

---

## 8. Recovery procedures — what to do if each piece is lost

**If the Netlify site is lost or broken:**
Recreate a new Netlify site, connect it to the GitHub repository (once that's set up), and it will rebuild itself from the code automatically. Re-add the `ANTHROPIC_API_KEY` environment variable — this does not carry over automatically to a new site.

**If the Supabase project is lost:**
Create a new Supabase project, open its SQL Editor, and run `supabase-schema.sql` in full. This recreates both tables and every security rule exactly as they exist now. Update the Project URL and publishable key referenced in `system-rewrite.html` and `the-pond.html` to match the new project.

**If the Anthropic API key is compromised or stops working:**
Generate a new key at console.anthropic.com, then replace the value of `ANTHROPIC_API_KEY` in Netlify's environment variables. No code changes needed.

**If you need to hand this to a new developer with zero context:**
Give them: (1) this document, (2) access to the GitHub repository, (3) access to the password manager entries for Netlify, Supabase, and Anthropic. That combination should be sufficient for a competent developer to understand and continue the project without needing to talk to anyone who built it.

---

*Document generated as part of ongoing development work. Update the "Known gaps" section as features are completed — an out-of-date recovery document is only slightly better than none.*
