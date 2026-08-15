// Research endpoint — password protected
// Access: GET /.netlify/functions/research
// Set RESEARCH_KEY in Netlify environment variables

exports.handler = async (event) => {
  const headers = { "Content-Type": "application/json" };

  // Auth check
  const key =
    event.queryStringParameters?.key ||
    event.headers["x-research-key"];
  if (key !== process.env.RESEARCH_KEY) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: "Unauthorized" }) };
  }

  try {
    const { getStore } = require("@netlify/blobs");
    const store = getStore({ name: "hydrate-sessions", consistency: "eventual" });
    const { blobs } = await store.list({ paginate: false });

    const sessions = [];
    for (const blob of blobs.slice(0, 1000)) {
      try {
        const data = JSON.parse(await store.get(blob.key));
        if (data) sessions.push(data);
      } catch (e) {
        // skip malformed entries
      }
    }

    // ── Aggregate analysis ────────────────────────────────────────────────────
    const wordFreq = {};
    const letterFreq = {};
    const skipFreq = {};
    const dayDistrib = {};
    const reshuffleByLetter = {};
    const durations = [];
    const uniqueMembers = new Set();

    sessions.forEach((s) => {
      uniqueMembers.add(s.memberId);
      if (s.duration) durations.push(s.duration);

      const dn = Math.min(s.dayNumber || 1, 70);
      dayDistrib[dn] = (dayDistrib[dn] || 0) + 1;

      (s.words || []).forEach((w) => {
        wordFreq[w] = (wordFreq[w] || 0) + 1;
        const l = w[0].toUpperCase();
        letterFreq[l] = (letterFreq[l] || 0) + 1;
      });

      (s.skipped || []).forEach((l) => {
        skipFreq[l] = (skipFreq[l] || 0) + 1;
      });

      Object.entries(s.reshuffles || {}).forEach(([l, count]) => {
        reshuffleByLetter[l] = (reshuffleByLetter[l] || 0) + count;
      });
    });

    const topWords = Object.entries(wordFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([word, count]) => ({ word, count }));

    const mostSkipped = Object.entries(skipFreq)
      .sort((a, b) => b[1] - a[1])
      .map(([letter, count]) => ({ letter, count }));

    const mostReshuffled = Object.entries(reshuffleByLetter)
      .sort((a, b) => b[1] - a[1])
      .map(([letter, count]) => ({ letter, count }));

    const avgDuration = durations.length
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 0;

    const recentLabels = sessions
      .slice(-30)
      .map((s) => s.label)
      .filter(Boolean);

    // Day gap analysis
    const memberSessions = {};
    sessions.forEach((s) => {
      if (!memberSessions[s.memberId]) memberSessions[s.memberId] = [];
      memberSessions[s.memberId].push(s.date);
    });
    const gapWarnings = [];
    Object.entries(memberSessions).forEach(([mid, dates]) => {
      dates.sort();
      for (let i = 1; i < dates.length; i++) {
        const gap = (new Date(dates[i]) - new Date(dates[i - 1])) / 86400000;
        if (gap > 3) gapWarnings.push({ memberId: mid, gap: Math.round(gap), after: dates[i - 1] });
      }
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        summary: {
          totalSessions: sessions.length,
          uniqueUsers: uniqueMembers.size,
          avgSessionDurationSeconds: avgDuration,
          avgWordsPerSession:
            sessions.length
              ? Math.round(sessions.reduce((s, r) => s + (r.words || []).length, 0) / sessions.length)
              : 0,
        },
        topWords,
        mostSkippedLetters: mostSkipped,
        mostReshuffledLetters: mostReshuffled,
        dayDistribution: dayDistrib,
        recentDayLabels: recentLabels,
        gapWarnings: gapWarnings.slice(0, 20),
      }),
    };
  } catch (e) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
  }
};
