# H.Y.D.R.A.T.E. Sovereignty — Setup Instructions

## Files to upload to Netlify
Upload everything in this folder to your Netlify site root.
The folder structure matters — keep `netlify/functions/` exactly as named.

---

## Step 1 — Set environment variables in Netlify

In your Netlify dashboard → Site settings → Environment variables, add:

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (from console.anthropic.com) |
| `RESEARCH_KEY` | A password you choose — used to access your research data |

---

## Step 2 — Get your Anthropic API key

1. Go to console.anthropic.com
2. Sign up or log in
3. Click API Keys → Create Key
4. Copy it and paste into Netlify as ANTHROPIC_API_KEY

Cost: roughly $0.003 per calibration session (less than half a cent).
You'll get billed monthly. $5 covers ~1,600 sessions.

---

## Step 3 — Deploy

Drag your site folder into Netlify's deploy area.
The functions install automatically on first deploy.

---

## Step 4 — Access your research data

Once users are generating calibrations, visit:

```
https://hydratesovereignty.com/.netlify/functions/research?key=YOURPASSWORD
```

Replace YOURPASSWORD with whatever you set as RESEARCH_KEY.

You'll see:
- Total sessions, unique users
- Top words chosen across all users
- Most skipped letters
- Day distribution
- Session duration averages
- Gap warnings (users who missed 3+ days)
- Recent day labels

---

## How the streak and gap warnings work

- Streak counts consecutive days with no more than 1.5 days between sessions
- A gap warning shows if someone hasn't visited in 4+ days
- The calibration panel shows users their own streak and progress bar
- Your research endpoint flags users with concerning gaps

---

## Day 35 and Day 70 unlocks

These trigger automatically based on session count (not calendar days).
Day 35 = 35 completed sessions. Day 70 = 70 completed sessions.

At each milestone the calibration includes a special section and an optional 
one-sentence prompt ("One thing that has shifted.") — completely optional, 
never required. If they answer, it saves locally and logs to the research backend.
