const Anthropic = require("@anthropic-ai/sdk");

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: "Method not allowed" };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid JSON" }) };
  }

  const {
    words = [],
    skipped = [],
    dayNumber = 1,
    reshuffles = {},
    duration = 0,
    memberId = "anon",
    history = [],
    date = new Date().toISOString().split("T")[0],
  } = body;

  // Build history context for milestone days
  let historyContext = "";
  const isMidpoint = dayNumber === 35;
  const isSovereignty = dayNumber === 70;

  if ((isMidpoint || isSovereignty) && history.length > 0) {
    const allWords = history.flatMap((s) => s.words || []);
    const freq = {};
    allWords.forEach((w) => { freq[w] = (freq[w] || 0) + 1; });
    const topWords = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map((e) => e[0]);
    const labels = history
      .map((s) => s.label)
      .filter(Boolean)
      .slice(-20);
    const skippedHist = {};
    history.forEach((s) => {
      (s.skipped || []).forEach((l) => { skippedHist[l] = (skippedHist[l] || 0) + 1; });
    });
    const consistentSkips = Object.entries(skippedHist)
      .filter((e) => e[1] > history.length * 0.5)
      .map((e) => e[0]);

    historyContext = `\n\nMost chosen words across all sessions: ${topWords.join(", ")}.`;
    if (labels.length) historyContext += `\nRecent day labels: ${labels.join(" \u2192 ")}.`;
    if (consistentSkips.length) historyContext += `\nLetters consistently avoided (may carry signal): ${consistentSkips.join(", ")}.`;
  }

  // Reshuffle insight
  const reshuffleInsight =
    Object.keys(reshuffles).length > 0
      ? `They reshuffled these letters before selecting: ${Object.entries(reshuffles)
          .map((e) => `${e[0]} (${e[1]}x)`)
          .join(", ")}.`
      : "";

  const prompt = `You are the H.Y.D.R.A.T.E. Sovereignty\u2122 calibration system. This is a nervous system regulation and recovery program built on neuroplasticity, polyvagal theory, and shame-free practice.

A person has completed their System Re-Write for day ${dayNumber} of 70. They selected these personal assets today:
${words.join(", ")}.

Letters they did not engage with today: ${skipped.join(", ") || "none"}.
Session duration: approximately ${Math.round((duration || 60) / 60)} minutes.
${reshuffleInsight}${historyContext}

Generate a daily calibration reading with EXACTLY these fields:

REFLECTION: 2-3 sentences about what these specific words reveal about where their nervous system is today. Be warm, grounded, honest, and specific to their actual word choices. Do not use generic encouragement. No toxic positivity. Speak to the actual pattern you see in their list.

ACTION: One specific, subtle thing they can carry into the next few hours that embodies their list. Body-based or behavioral. One sentence only. Concrete and doable.

LABEL: A chapter title for this day. 1-3 words only.${
    isMidpoint
      ? `

MIDPOINT: This is their 35-day mark. 2-3 sentences about what pattern has emerged across their sessions, what they have been consistently reaching for, and what that reveals about the direction their nervous system is moving. Be honest and specific. Make it feel earned.`
      : ""
  }${
    isSovereignty
      ? `

SOVEREIGNTY: This is day 70 \u2014 the program complete. Write 3-4 sentences that reflect the full arc of what 70 days of daily self-naming has built. This is the payoff moment. Make it real, make it earned, make it theirs.`
      : ""
  }

Respond ONLY with valid JSON. No markdown, no extra text. Format:
{"reflection":"...","action":"...","label":"..."${isMidpoint ? ',"midpoint":"..."' : ""}${isSovereignty ? ',"sovereignty":"..."' : ""}}`;

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 800,
      messages: [{ role: "user", content: prompt }],
    });

    const text = response.content[0].text.trim();
    const clean = text.replace(/```json\n?|\n?```/g, "").trim();
    const data = JSON.parse(clean);

    // Log session for research (non-blocking)
    logSession({
      memberId,
      date,
      dayNumber,
      words,
      skipped,
      reshuffles,
      duration,
      label: data.label || "",
    }).catch((e) => console.error("Log error:", e.message));

    return { statusCode: 200, headers, body: JSON.stringify(data) };

  } catch (err) {
    console.error("Calibration error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Calibration failed", detail: err.message }),
    };
  }
};

async function logSession(data) {
  try {
    const { getStore } = require("@netlify/blobs");
    const store = getStore({ name: "hydrate-sessions", consistency: "eventual" });
    const key = `${data.date}__${data.memberId}__${Date.now()}`;
    await store.set(key, JSON.stringify(data), {
      metadata: { date: data.date, dayNumber: String(data.dayNumber) },
    });
  } catch (e) {
    console.error("Blob store error:", e.message);
  }
}
