// netlify/functions/pond.js
//
// Server-side proxy for the POND. Keeps the Anthropic API key private
// (it lives in Netlify's environment variables, never in the browser).
// The-pond.html sends { system, messages } here instead of calling
// api.anthropic.com directly.

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>The POND — HYDRATE Sovereignty Lab</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,450;0,9..144,600;1,9..144,450&family=IBM+Plex+Mono:wght@400;500&display=swap');

  :root{
    --void:#0A1512;
    --surface:#122019;
    --surface-2:#182920;
    --parchment:#EDE3CE;
    --parchment-dim:#E2D6BC;
    --ink:#20281F;
    --ink-soft:#4A5245;
    --fog:#B9C6BA;
    --fog-dim:#7C8A7C;
    --amber:#D9A441;
    --amber-glow:rgba(217,164,65,0.35);
    --rust:#B5542A;
    --sage:#7C8F6E;
    --ripple:rgba(184,196,185,0.22);
    --ripple-strong:rgba(184,196,185,0.4);
  }

  *{box-sizing:border-box; margin:0; padding:0;}

  body{
    background:
      radial-gradient(ellipse 120% 80% at 50% -10%, #16261D 0%, var(--void) 55%);
    color:var(--fog);
    font-family:'IBM Plex Mono', monospace;
    min-height:100vh;
    display:flex;
    justify-content:center;
    padding:32px 16px 64px;
  }

  .stage{
    width:100%;
    max-width:760px;
  }

  header.lab{
    text-align:center;
    margin-bottom:8px;
  }
  header.lab .eyebrow{
    font-size:11px;
    letter-spacing:0.18em;
    color:var(--fog-dim);
    text-transform:uppercase;
  }
  header.lab h1{
    font-family:'Fraunces', serif;
    font-weight:450;
    font-style:italic;
    font-size:42px;
    color:var(--parchment);
    letter-spacing:0.01em;
    margin-top:6px;
  }
  header.lab .sub{
    font-size:12px;
    color:var(--fog-dim);
    margin-top:6px;
    letter-spacing:0.04em;
  }

  .depth-readout{
    display:flex;
    justify-content:center;
    gap:18px;
    font-size:11px;
    color:var(--fog-dim);
    letter-spacing:0.08em;
    margin:22px 0 30px;
  }

  .how-it-works{
    background:var(--surface-2);
    border:1px solid rgba(217,164,65,0.22);
    border-radius:2px;
    padding:20px 22px;
    margin-bottom:18px;
  }
  .how-it-works.hidden{display:none;}
  .hiw-label{
    font-size:10px;
    letter-spacing:0.16em;
    text-transform:uppercase;
    color:var(--amber);
    margin-bottom:14px;
  }
  .hiw-steps{
    display:flex;
    flex-direction:column;
    gap:10px;
    margin-bottom:14px;
  }
  .hiw-step{
    display:flex;
    align-items:flex-start;
    gap:12px;
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:14.5px;
    color:var(--parchment-dim);
    line-height:1.5;
  }
  .hiw-num{
    flex-shrink:0;
    width:18px;
    height:18px;
    border-radius:50%;
    border:1px solid var(--amber);
    color:var(--amber);
    font-family:'IBM Plex Mono', monospace;
    font-style:normal;
    font-size:10px;
    display:flex;
    align-items:center;
    justify-content:center;
    margin-top:2px;
  }
  .hiw-footer{
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:12px;
    flex-wrap:wrap;
  }
  .hiw-time{
    font-size:11px;
    color:var(--fog-dim);
    letter-spacing:0.03em;
  }
  .hiw-dismiss{
    background:none;
    border:1px solid rgba(184,196,185,0.25);
    color:var(--fog);
    font-family:'IBM Plex Mono', monospace;
    font-size:10.5px;
    letter-spacing:0.06em;
    text-transform:uppercase;
    padding:7px 14px;
    border-radius:2px;
    cursor:pointer;
  }
  .hiw-dismiss:hover{border-color:var(--amber); color:var(--amber);}
  .depth-readout span b{color:var(--amber); font-weight:500;}

  /* ---------- panels ---------- */
  .panel{
    background:var(--surface);
    border:1px solid rgba(184,196,185,0.1);
    border-radius:2px;
    padding:28px;
    position:relative;
  }
  .panel + .panel{margin-top:18px;}

  /* ---------- intake ---------- */
  #intake .prompt{
    font-family:'Fraunces', serif;
    font-style:italic;
    font-weight:450;
    font-size:20px;
    color:var(--parchment);
    line-height:1.5;
    margin-bottom:22px;
  }
  .import-banner{
    display:none;
    background:var(--surface-2);
    border:1px solid rgba(217,164,65,0.3);
    border-radius:2px;
    padding:14px 16px;
    margin-bottom:18px;
    align-items:center;
    justify-content:space-between;
    gap:12px;
    flex-wrap:wrap;
  }
  .import-banner p{
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:14px;
    color:var(--parchment-dim);
    flex:1;
    min-width:180px;
  }
  .import-banner .actions{display:flex; gap:8px;}

  .login-required{
    max-width:440px;
    margin:80px auto;
    text-align:center;
    padding:0 20px;
  }
  .login-required .prompt{
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:19px;
    color:var(--parchment);
    line-height:1.6;
    margin-bottom:22px;
  }
  .login-required a{
    display:inline-block;
    background:var(--sage);
    color:var(--void);
    font-family:'IBM Plex Mono', monospace;
    font-size:12px;
    letter-spacing:0.08em;
    text-transform:uppercase;
    padding:12px 22px;
    border-radius:2px;
    text-decoration:none;
    font-weight:500;
  }

  .chip-field{
    display:flex;
    flex-wrap:wrap;
    gap:8px;
    align-items:center;
    min-height:52px;
  }
  .chip{
    display:flex;
    align-items:center;
    gap:6px;
    background:var(--surface-2);
    border:1px solid rgba(184,196,185,0.18);
    color:var(--parchment-dim);
    font-family:'Fraunces', serif;
    font-size:15px;
    padding:6px 10px 6px 14px;
    border-radius:16px;
    animation:drop-in 0.25s ease;
  }
  .chip.banger{
    border-color:var(--amber);
    color:var(--amber);
    box-shadow:0 0 0 1px var(--amber-glow);
  }
  .chip button{
    background:none;
    border:none;
    color:inherit;
    opacity:0.5;
    cursor:pointer;
    font-size:14px;
    line-height:1;
    padding:2px;
  }
  .chip button:hover{opacity:1;}
  .chip .star-toggle{
    opacity:0.4;
    cursor:pointer;
    font-size:12px;
  }
  .chip.banger .star-toggle{opacity:1;}
  @keyframes drop-in{
    from{opacity:0; transform:translateY(-4px) scale(0.94);}
    to{opacity:1; transform:translateY(0) scale(1);}
  }

  .intake-input-row{
    display:flex;
    gap:10px;
    margin-top:16px;
    border-top:1px solid rgba(184,196,185,0.1);
    padding-top:16px;
  }
  .word-toast{
    display:none;
    margin-top:10px;
    padding:10px 14px;
    border-radius:2px;
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:14px;
    animation:toast-in 0.25s ease;
  }
  .word-toast.show{display:block;}
  .word-toast.unusable{
    background:rgba(184,196,185,0.08);
    color:var(--fog-dim);
    border-left:2px solid var(--fog-dim);
  }
  .word-toast.negative{
    background:rgba(181,84,42,0.1);
    color:#D98D6A;
    border-left:2px solid var(--rust);
  }
  @keyframes toast-in{
    from{opacity:0; transform:translateY(-4px);}
    to{opacity:1; transform:translateY(0);}
  }
  #wordInput{
    flex:1;
    background:transparent;
    border:none;
    border-bottom:1px solid rgba(184,196,185,0.25);
    color:var(--parchment);
    font-family:'Fraunces', serif;
    font-size:16px;
    padding:8px 4px;
    outline:none;
  }
  #wordInput:focus{border-bottom-color:var(--amber);}
  #wordInput::placeholder{color:var(--fog-dim); font-style:italic;}

  .btn{
    font-family:'IBM Plex Mono', monospace;
    font-size:11px;
    letter-spacing:0.1em;
    text-transform:uppercase;
    padding:10px 18px;
    border-radius:2px;
    border:1px solid var(--sage);
    background:transparent;
    color:var(--fog);
    cursor:pointer;
    transition:all 0.15s ease;
  }
  .btn:hover{background:rgba(124,143,110,0.12); color:var(--parchment);}
  .btn:disabled{opacity:0.3; cursor:not-allowed;}
  .btn.primary{
    background:var(--sage);
    color:var(--void);
    border-color:var(--sage);
    font-weight:500;
  }
  .btn.primary:hover{background:#8FA47F;}
  .btn.ghost{border-color:rgba(184,196,185,0.25);}

  .intake-footer{
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin-top:22px;
  }
  .hint{font-size:11px; color:var(--fog-dim); line-height:1.6;}

  /* ---------- analyzing ---------- */
  #analyzing{
    display:none;
    flex-direction:column;
    align-items:center;
    padding:60px 20px;
    text-align:center;
  }
  .ripple-loader{width:120px; height:120px; position:relative; margin-bottom:24px;}
  .ripple-loader span{
    position:absolute; inset:0;
    border:1px solid var(--ripple-strong);
    border-radius:50%;
    animation:ripple-out 2.4s ease-out infinite;
  }
  .ripple-loader span:nth-child(2){animation-delay:0.8s;}
  .ripple-loader span:nth-child(3){animation-delay:1.6s;}
  @keyframes ripple-out{
    0%{transform:scale(0.2); opacity:0;}
    15%{opacity:1;}
    100%{transform:scale(1); opacity:0;}
  }
  #analyzing .status{
    font-family:'Fraunces', serif;
    font-style:italic;
    color:var(--parchment-dim);
    font-size:15px;
  }
  #analyzing .status-detail{
    display:none;
    margin-top:14px;
    font-family:'IBM Plex Mono', monospace;
    font-size:11px;
    color:var(--fog-dim);
    max-width:440px;
    word-break:break-word;
    line-height:1.6;
  }

  /* ---------- reflection ---------- */
  #reflection{display:none;}
  .reflection-card{
    background:var(--parchment);
    color:var(--ink);
    border-radius:2px;
    padding:32px;
  }
  .reflection-card .label{
    font-size:10px;
    letter-spacing:0.16em;
    text-transform:uppercase;
    color:var(--ink-soft);
    margin-bottom:10px;
  }
  .reflection-card p{
    font-family:'Fraunces', serif;
    font-size:19px;
    line-height:1.65;
    font-weight:450;
  }

  .grounding-note{
    display:none;
    margin-top:20px;
    padding:14px 18px;
    border-left:2px solid var(--sage);
    background:rgba(124,143,110,0.08);
    border-radius:0 2px 2px 0;
  }
  .grounding-note .label{
    font-family:'IBM Plex Mono', monospace;
    font-size:9.5px;
    letter-spacing:0.14em;
    text-transform:uppercase;
    color:var(--sage);
    margin-bottom:6px;
  }
  .grounding-note p{
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:15px;
    line-height:1.55;
    color:var(--ink);
  }

  .clusters{
    margin-top:26px;
    display:flex;
    flex-direction:column;
    gap:16px;
  }
  .cluster{
    border:1px solid rgba(184,196,185,0.14);
    border-radius:2px;
    padding:18px 20px;
    position:relative;
    overflow:hidden;
  }
  .cluster::before{
    content:'';
    position:absolute;
    top:50%; right:-30px;
    width:120px; height:120px;
    border:1px solid var(--ripple);
    border-radius:50%;
    transform:translateY(-50%);
  }
  .cluster::after{
    content:'';
    position:absolute;
    top:50%; right:-30px;
    width:80px; height:80px;
    border:1px solid var(--ripple);
    border-radius:50%;
    transform:translateY(-50%);
  }
  .cluster .theme{
    font-family:'Fraunces', serif;
    font-style:italic;
    color:var(--amber);
    font-size:15px;
    margin-bottom:10px;
    position:relative;
    z-index:1;
  }
  .cluster .assets{
    display:flex;
    flex-wrap:wrap;
    gap:8px;
    position:relative;
    z-index:1;
  }
  .cluster .assets span{
    background:var(--surface-2);
    color:var(--parchment-dim);
    font-family:'Fraunces', serif;
    font-size:14px;
    padding:5px 12px;
    border-radius:14px;
    border:1px solid rgba(184,196,185,0.15);
  }

  .fork{
    margin-top:26px;
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:14px;
  }
  .fork.three{grid-template-columns:1fr 1fr 1fr;}
  .stone{
    background:var(--surface-2);
    border:1px solid rgba(184,196,185,0.14);
    border-radius:2px;
    padding:20px;
    text-align:left;
    cursor:pointer;
    transition:all 0.15s ease;
  }
  .stone:hover{
    border-color:var(--sage);
    background:rgba(124,143,110,0.08);
  }
  .stone .stone-label{
    font-size:10px;
    letter-spacing:0.12em;
    text-transform:uppercase;
    color:var(--fog-dim);
    margin-bottom:8px;
  }
  .stone .stone-title{
    font-family:'Fraunces', serif;
    font-style:italic;
    color:var(--parchment);
    font-size:17px;
    line-height:1.4;
  }

  /* ---------- ponder ---------- */
  #ponder{display:none;}
  .ponder-question{
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:24px;
    color:var(--parchment);
    line-height:1.5;
    text-align:center;
    padding:20px 10px 30px;
  }
  #ponderNotes{
    width:100%;
    min-height:140px;
    background:var(--surface-2);
    border:1px solid rgba(184,196,185,0.15);
    border-radius:2px;
    color:var(--parchment);
    font-family:'Fraunces', serif;
    font-size:15px;
    line-height:1.6;
    padding:16px;
    resize:vertical;
    outline:none;
  }
  #ponderNotes:focus{border-color:var(--sage);}
  #ponderNotes::placeholder{color:var(--fog-dim); font-style:italic;}
  .ponder-actions{display:flex; justify-content:space-between; margin-top:16px;}

  .done-state{
    display:none;
    text-align:center;
    padding:20px 10px;
  }
  .done-state .mark{
    font-size:28px;
    color:var(--sage);
    margin-bottom:10px;
  }
  .done-state p{
    font-family:'Fraunces', serif;
    font-style:italic;
    color:var(--fog);
    font-size:15px;
  }

  /* ---------- wade / chat ---------- */
  #wade{display:none;}
  .chat-log{
    display:flex;
    flex-direction:column;
    gap:14px;
    max-height:440px;
    overflow-y:auto;
    padding-right:4px;
    margin-bottom:16px;
  }
  .msg{
    max-width:82%;
    padding:12px 16px;
    border-radius:2px;
    font-size:14.5px;
    line-height:1.6;
  }
  .msg.pond{
    align-self:flex-start;
    background:var(--parchment);
    color:var(--ink);
    font-family:'Fraunces', serif;
    font-size:15.5px;
    border-bottom-left-radius:0;
  }
  .msg.user{
    align-self:flex-end;
    background:var(--surface-2);
    color:var(--parchment-dim);
    font-family:'IBM Plex Mono', monospace;
    font-size:13.5px;
    border-bottom-right-radius:0;
  }
  .msg.thinking{
    align-self:flex-start;
    background:var(--parchment);
    color:var(--ink-soft);
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:14px;
  }
  .chat-input-row{
    display:flex;
    gap:10px;
    border-top:1px solid rgba(184,196,185,0.1);
    padding-top:14px;
  }
  #chatInput{
    flex:1;
    background:var(--surface-2);
    border:1px solid rgba(184,196,185,0.15);
    border-radius:2px;
    color:var(--parchment);
    font-family:'Fraunces', serif;
    font-size:15px;
    padding:10px 14px;
    outline:none;
    resize:none;
  }
  #chatInput:focus{border-color:var(--sage);}

  #wadeChoice{display:none;}
  #wadeChoice .prompt{
    font-family:'Fraunces', serif;
    font-style:italic;
    font-size:18px;
    color:var(--parchment);
    line-height:1.5;
    margin-bottom:20px;
    text-align:center;
  }
  .interview-progress{
    text-align:center;
    font-size:10.5px;
    letter-spacing:0.1em;
    text-transform:uppercase;
    color:var(--fog-dim);
    margin-bottom:14px;
    display:none;
  }
  .interview-progress b{color:var(--amber);}
  .btn.pass{
    border-color:var(--rust);
    color:var(--rust);
  }
  .btn.pass:hover{background:rgba(181,84,42,0.1); color:#D98D6A;}

  .back-link{
    display:inline-block;
    margin-top:16px;
    font-size:11px;
    letter-spacing:0.08em;
    text-transform:uppercase;
    color:var(--fog-dim);
    cursor:pointer;
    text-decoration:underline;
    text-underline-offset:3px;
  }
  .back-link:hover{color:var(--parchment);}

  footer.note{
    text-align:center;
    font-size:10.5px;
    color:var(--fog-dim);
    letter-spacing:0.04em;
    margin-top:36px;
    line-height:1.7;
  }

  @media (max-width:520px){
    header.lab h1{font-size:32px;}
    .fork{grid-template-columns:1fr;}
    .fork.three{grid-template-columns:1fr;}
    .reflection-card{padding:22px;}
  }
</style>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
</head>
<body>

<div class="login-required" id="loginRequired" style="display:none;">
  <div class="prompt">I'm so glad you are here. Please log in so I can remember where we left off.</div>
  <a href="system-rewrite.html">Go sign in</a>
</div>

<div class="stage" id="pondStage" style="display:none;">
  <header class="lab">
    <div class="eyebrow">H.Y.D.R.A.T.E. Sovereignty Lab</div>
    <h1>The POND</h1>
    <div class="sub">Pattern Observation of Neural Data</div>
  </header>

  <div class="how-it-works" id="howItWorks">
    <div class="hiw-label">How the POND works</div>
    <div class="hiw-steps">
      <div class="hiw-step"><span class="hiw-num">1</span>Drop today's assets — twelve to twenty-four words. There's no wrong list.</div>
      <div class="hiw-step"><span class="hiw-num">2</span>See what the water shows — patterns surface on their own, nothing to solve.</div>
      <div class="hiw-step"><span class="hiw-num">3</span>Choose your depth — sit with one question, or wade in and talk it through.</div>
    </div>
    <div class="hiw-footer">
      <span class="hiw-time">Takes 2–10 minutes, depending on how deep you go.</span>
      <button class="hiw-dismiss" id="hiwDismiss">Got it</button>
    </div>
  </div>

  <div class="depth-readout">
    <span>ASSETS DROPPED <b id="countReadout">0</b>/24</span>
    <span>MIN TO ENTER <b>12</b></span>
  </div>

  <!-- INTAKE -->
  <div class="panel" id="intake">
    <div class="prompt">Drop today's assets into the water. Twelve to twenty-four. Mark the ones that gave you a spike with the star.</div>
    <div class="import-banner" id="importBanner">
      <p id="importBannerText"></p>
      <div class="actions">
        <button class="btn primary" id="importAcceptBtn">Bring them in</button>
        <button class="btn ghost" id="importDismissBtn">Not today</button>
      </div>
    </div>
    <div class="chip-field" id="chipField"></div>
    <div class="intake-input-row">
      <input type="text" id="wordInput" placeholder="type an asset, then press enter…" maxlength="30">
      <button class="btn ghost" id="addBtn">Drop</button>
    </div>
    <div class="word-toast" id="wordToast"></div>
    <div class="intake-footer">
      <div class="hint">Click the star on a chip to mark it a banger.<br>These aren't graded. There's no wrong list.</div>
      <button class="btn primary" id="enterPondBtn" disabled>Enter the Pond</button>
    </div>
  </div>

  <!-- ANALYZING -->
  <div class="panel" id="analyzing">
    <div class="ripple-loader"><span></span><span></span><span></span></div>
    <div class="status" id="analyzingStatus">The water is settling…</div>
    <div class="status-detail" id="analyzingDetail"></div>
  </div>

  <!-- REFLECTION -->
  <div id="reflection">
    <div class="panel reflection-card">
      <div class="label">What the water shows</div>
      <p id="reflectionText"></p>
      <div class="grounding-note" id="groundingNote">
        <div class="label">Worth noticing</div>
        <p id="groundingNoteText"></p>
      </div>
      <div class="clusters" id="clusters"></div>
    </div>
    <div class="fork">
      <button class="stone" id="ponderPathBtn">
        <div class="stone-label">Stay on the surface</div>
        <div class="stone-title">Sit with one question for today</div>
      </button>
      <button class="stone" id="wadePathBtn">
        <div class="stone-label">Go deeper</div>
        <div class="stone-title">Wade into the water and talk it through</div>
      </button>
    </div>
  </div>

  <!-- PONDER -->
  <div class="panel" id="ponder">
    <div class="label" style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:var(--fog-dim);text-align:center;">Today's question</div>
    <div class="ponder-question" id="ponderQuestionText"></div>
    <textarea id="ponderNotes" placeholder="Write as little or as much as you want. This stays on your side of the water."></textarea>
    <div class="ponder-actions">
      <span class="back-link" id="backFromPonder">← back to the reflection</span>
      <button class="btn primary" id="markDoneBtn">Mark today done</button>
    </div>
    <div class="done-state" id="doneState">
      <div class="mark">◈</div>
      <p>Logged. Day's asset drop is complete.</p>
    </div>
  </div>

  <!-- WADE MODE CHOICE -->
  <div class="panel" id="wadeChoice">
    <div class="prompt">Who leads this part?</div>
    <div class="fork three">
      <button class="stone" id="chooseInterview">
        <div class="stone-label">One at a time</div>
        <div class="stone-title">Ask me about each asset in turn — I can pass on any of them</div>
      </button>
      <button class="stone" id="chooseMyLead">
        <div class="stone-label">My lead</div>
        <div class="stone-title">Let me bring up what I want to talk about, in my own order</div>
      </button>
      <button class="stone" id="choosePondLead">
        <div class="stone-label">Your lead</div>
        <div class="stone-title">You pick where we start — I'd rather be guided than choose</div>
      </button>
    </div>
    <span class="back-link" id="backFromWadeChoice">← back to the reflection</span>
  </div>

  <!-- WADE -->
  <div class="panel" id="wade">
    <div class="label" style="font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:var(--fog-dim);margin-bottom:14px;">Wading in</div>
    <div class="interview-progress" id="interviewProgress"></div>
    <div class="chat-log" id="chatLog"></div>
    <div class="chat-input-row">
      <textarea id="chatInput" rows="1" placeholder="Say what comes up…"></textarea>
      <button class="btn pass" id="passBtn" style="display:none;">Pass</button>
      <button class="btn primary" id="sendChatBtn">Send</button>
    </div>
    <span class="back-link" id="backFromWade">← back to the reflection</span>
  </div>

  <footer class="note">THOSE Assets are verifiable, not aspirational. The blanks are where sovereignty lives.<br>The POND reflects. It does not diagnose, and it is not a substitute for your care team.</footer>
</div>

<script>
const MODEL = "claude-sonnet-4-6";

const HIW_KEY = "hydrate_pond_hiw_seen";
(function initHowItWorks(){
  const hiw = document.getElementById("howItWorks");
  const dismissBtn = document.getElementById("hiwDismiss");
  if(!hiw || !dismissBtn) return;
  if(localStorage.getItem(HIW_KEY)){
    hiw.classList.add("hidden");
  }
  dismissBtn.addEventListener("click", function(){
    localStorage.setItem(HIW_KEY, "1");
    hiw.classList.add("hidden");
  });
})();

const sb = supabase.createClient(
  "https://fstsqqzgsonnlxrnaefj.supabase.co",
  "sb_publishable_EqbVBsCog-4pdPoatNVMNg_Keyvcfrf"
);
let currentUserId = null;

function todayDateString(){
  return new Date().toISOString().split('T')[0];
}

async function savePondReflectionToSupabase(){
  if(!currentUserId) return;
  try{
    await sb.from('daily_sessions').update({
      pond_reflection: reflectionData
    }).eq('user_id', currentUserId).eq('session_date', todayDateString());
  }catch(e){
    console.warn('POND: could not save reflection to Supabase', e);
  }
}

async function savePondChatToSupabase(){
  if(!currentUserId) return;
  try{
    await sb.from('daily_sessions').update({
      pond_chat_history: chatHistory,
      pond_wade_mode: wadeMode
    }).eq('user_id', currentUserId).eq('session_date', todayDateString());
  }catch(e){
    console.warn('POND: could not save chat history to Supabase', e);
  }
}

async function restoreTodaysPondState(){
  if(!currentUserId) return false;
  try{
    const {data, error} = await sb.from('daily_sessions')
      .select('pond_reflection, pond_chat_history, pond_wade_mode')
      .eq('user_id', currentUserId).eq('session_date', todayDateString())
      .maybeSingle();
    if(error || !data || !data.pond_reflection) return false;

    reflectionData = data.pond_reflection;

    if(data.pond_chat_history && data.pond_chat_history.length > 0){
      // Mid-conversation — resume directly in the wade screen
      chatHistory = data.pond_chat_history;
      wadeMode = data.pond_wade_mode || 'mylead';
      wadeSystemPrompt = wadeMode === 'interview' ? WADE_SYSTEM_INTERVIEW
        : wadeMode === 'pondlead' ? WADE_SYSTEM_POND_LEAD
        : WADE_SYSTEM_LEAD;
      document.getElementById('intake').style.display = 'none';
      document.getElementById('wade').style.display = 'block';
      document.getElementById('passBtn').style.display = wadeMode === 'interview' ? 'inline-block' : 'none';
      document.getElementById('interviewProgress').style.display = wadeMode === 'interview' ? 'block' : 'none';
      const log = document.getElementById('chatLog');
      log.innerHTML = '';
      chatHistory.forEach(msg => {
        if(msg.role === 'user' || msg.role === 'assistant'){
          appendMsg(msg.role === 'user' ? 'user' : 'pond', msg.content);
        }
      });
    } else {
      // Reflection exists but no conversation started yet — skip straight to it
      renderReflection();
      document.getElementById('intake').style.display = 'none';
      document.getElementById('reflection').style.display = 'block';
    }
    return true;
  }catch(e){
    console.warn('POND: could not restore today\'s state', e);
    return false;
  }
}

let assets = []; // {word, banger}
let reflectionData = null; // {reflection, clusters, ponder_question}
let chatHistory = [];

const chipField = document.getElementById('chipField');
const wordInput = document.getElementById('wordInput');
const addBtn = document.getElementById('addBtn');
const enterPondBtn = document.getElementById('enterPondBtn');
const countReadout = document.getElementById('countReadout');

function renderChips(){
  chipField.innerHTML = '';
  assets.forEach((a, i) => {
    const chip = document.createElement('div');
    chip.className = 'chip' + (a.banger ? ' banger' : '');
    chip.innerHTML = `<span class="star-toggle">${a.banger ? '★' : '☆'}</span><span>${escapeHtml(a.word)}</span><button aria-label="remove">×</button>`;
    chip.querySelector('.star-toggle').onclick = () => { a.banger = !a.banger; renderChips(); };
    chip.querySelector('button').onclick = () => { assets.splice(i,1); renderChips(); };
    chipField.appendChild(chip);
  });
  countReadout.textContent = assets.length;
  enterPondBtn.disabled = assets.length < 12;
}

function escapeHtml(s){
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

// ---------- Word classifier: catches nonsense and self-critical language before it reaches the AI ----------
// NOTE: this list covers common everyday negative/self-critical words. It deliberately does not
// attempt to enumerate slurs or hate speech — add any of those you want blocked directly to this
// array yourself, since that's a judgment call best made by the person running the program, not
// pre-populated here.
const NEGATIVE_WORDS = new Set([
  'worthless','useless','stupid','pathetic','failure','hate','broken','weak','garbage',
  'dumb','unlovable','hopeless','disgusting','loser','trash','incompetent','lazy','ugly',
  'fat','idiot','moron','coward','fraud','fake','disappointment','burden','unworthy',
  'unwanted','damaged','ruined','worthless','shameful','disgrace','failure','inadequate',
  'unfixable','irredeemable','worst','hopeless','powerless','helpless','defective'
]);

const KEYBOARD_MASH_PATTERNS = ['asdf','qwer','zxcv','jkl;','hjkl','qazwsx'];

function classifyWord(raw){
  const word = raw.trim();
  const lower = word.toLowerCase();

  if(NEGATIVE_WORDS.has(lower)) return 'negative';

  // Unusable-shape heuristics — catches gibberish/keyboard mashing, not meaning
  if(word.length < 2) return 'unusable';
  if(/^(.)\1+$/.test(lower)) return 'unusable'; // same character repeated, e.g. "zzzzzz"
  if(!/[a-z]/i.test(word)) return 'unusable'; // no letters at all
  if(/^[a-z]+$/i.test(word) && !/[aeiouy]/i.test(lower)) return 'unusable'; // all-letter, zero vowels
  for(const pattern of KEYBOARD_MASH_PATTERNS){
    if(lower.includes(pattern)) return 'unusable';
  }
  const letterCount = (word.match(/[a-z]/gi) || []).length;
  if(letterCount / word.length < 0.5) return 'unusable'; // mostly symbols/numbers

  return 'ok';
}

function showWordToast(kind, message){
  const toast = document.getElementById('wordToast');
  toast.className = 'word-toast show ' + kind;
  toast.textContent = message;
  clearTimeout(showWordToast._timer);
  showWordToast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

function addWord(){
  const val = wordInput.value.trim();
  if(!val) return;
  if(assets.length >= 24) return;

  const classification = classifyWord(val);
  if(classification === 'negative'){
    showWordToast('negative', 'Uncle Shame is throwing rocks in the water \u2014 reflection unclear.');
    wordInput.value = '';
    return;
  }
  if(classification === 'unusable'){
    showWordToast('unusable', 'Unusable \u2014 sank to the bottom.');
    wordInput.value = '';
    return;
  }

  assets.push({word: val, banger: false});
  wordInput.value = '';
  renderChips();
}

addBtn.onclick = addWord;
wordInput.addEventListener('keydown', e => {
  if(e.key === 'Enter'){ e.preventDefault(); addWord(); }
});

renderChips();

// ---------- Import today's list from the System Re-Write, if present ----------
var TODAY_LIST_KEY = 'hydrate_today_list';
var pendingImport = null;

function checkForTodayImport(){
  try{
    var raw = localStorage.getItem(TODAY_LIST_KEY);
    if(!raw) return;
    var data = JSON.parse(raw);
    var today = new Date().toISOString().split('T')[0];
    if(data.date !== today) return; // only offer same-day lists
    var count = (data.bangers || []).length + (data.those || []).length;
    if(count < 1) return;
    pendingImport = data;
    document.getElementById('importBannerText').textContent =
      `You've got ${count} asset${count === 1 ? '' : 's'} sitting in today's System Re-Write. Want to bring them in?`;
    document.getElementById('importBanner').style.display = 'flex';
  }catch(e){
    console.warn('POND: could not check for today\'s System Re-Write list', e);
  }
}

document.getElementById('importAcceptBtn').onclick = () => {
  if(!pendingImport) return;
  var incoming = (pendingImport.bangers || []).map(i => ({word: i.w, banger: true}))
    .concat((pendingImport.those || []).map(i => ({word: i.w, banger: false})));
  var existingWords = new Set(assets.map(a => a.word.toLowerCase()));
  incoming.forEach(item => {
    if(assets.length >= 24) return;
    if(existingWords.has(item.word.toLowerCase())) return;
    assets.push(item);
    existingWords.add(item.word.toLowerCase());
  });
  renderChips();
  document.getElementById('importBanner').style.display = 'none';
};
document.getElementById('importDismissBtn').onclick = () => {
  document.getElementById('importBanner').style.display = 'none';
};

async function initPond(){
  const {data: sessionRes} = await sb.auth.getSession();
  if(!sessionRes.session){
    document.getElementById('loginRequired').style.display = 'block';
    document.getElementById('pondStage').style.display = 'none';
    return;
  }
  currentUserId = sessionRes.session.user.id;
  document.getElementById('loginRequired').style.display = 'none';
  document.getElementById('pondStage').style.display = 'block';

  const restored = await restoreTodaysPondState();
  if(!restored){
    // Nothing saved for today yet — normal fresh intake, offer the SRW import if present
    checkForTodayImport();
  }
}

initPond();

// ---------- Anthropic API call ----------
async function callClaude(systemPrompt, messages){
  const response = await fetch("/.netlify/functions/pond", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system: systemPrompt,
      messages: messages
    })
  });
  const data = await response.json();
  if(data.error){
    console.error("POND API error:", data.error);
    throw new Error(data.error.message || "API error");
  }
  const text = (data.content || [])
    .map(block => block.type === "text" ? block.text : "")
    .filter(Boolean)
    .join("\n");
  if(!text){
    console.error("POND: empty response from API", data);
    throw new Error("Empty response");
  }
  return text;
}

// Pulls the first complete {...} object out of a string, even if the model
// wrapped it in code fences or added stray text despite instructions not to.
function extractJson(raw){
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if(start === -1 || end === -1 || end < start){
    throw new Error("No JSON object found in response");
  }
  return raw.slice(start, end + 1);
}

const REFLECT_SYSTEM = `You are the POND, the reflection layer of a recovery program called the H.Y.D.R.A.T.E. Sovereignty Lab.
Someone has just chosen between 12 and 24 words that describe assets they bring to the table — verifiable qualities they've actually demonstrated, not affirmations or wishes. Most of these come from a curated list, but some are typed into open blanks. A blank entry is NOT automatically aspirational — most of the time it's simply an asset the person has that the curated list didn't think to include, and it deserves exactly the same grounded treatment as any curated word. Only treat an entry as aspirational if its own content reads that way (a future-tense identity, a quality with no lived evidence behind it) — never assume aspiration just because a word came from a blank. An occasional genuinely aspirational entry is a sign the inner critic has less grip today — note it gently in passing if notable, but never correct it or ask them to prove it.
Some words are marked "banger" — these already gave the person a dopamine spike on sight and don't need to be explained back to them.
Your job: reflect the list back to them in a curious, gentle, pattern-seeking voice. Ground everything in what they actually wrote. No therapy-speak, no fluff, no generic affirmation. Notice real thematic clusters — groups of words pointing at the same underlying capacity — and name the pattern in plain, specific language.

Present-moment grounding check: this exercise is about identity reclamation rooted in who someone is right now, demonstrated in their actual days — not a place to rehearse a future self as if it's already arrived. One or two aspirational or forward-leaning words are healthy signal, not a problem. But if the list as a whole tips heavily toward where they're headed rather than what they've actually brought to the table lately — grandiose framing, a future identity described with more certainty than anything present, or almost nothing that reads as demonstrated — that's worth naming, gently and without alarm, as an invitation back to today rather than a correction. Never use clinical or diagnostic language, never say words like "mania," "grandiosity," or "unrealistic," and never make this the tone of the whole reflection — it's one honest, curious sentence, not a lecture.

Respond with ONLY valid JSON, no markdown fences, no preamble, no trailing text, in exactly this shape:
{"reflection": "2-4 sentences reflecting the whole list back to them as a person, not a list", "clusters": [{"theme": "a short, specific theme name, 2-5 words, not generic", "assets": ["word1","word2"]}], "grounding_note": "one gentle, curious sentence inviting them back to the present if the list leans heavily forward-facing rather than demonstrated — or null if the list is comfortably rooted in the present", "ponder_question": "one open, gentle question about the overall theme of today's list, no more than 2 sentences, not yes/no"}
Every submitted word must appear in exactly one cluster. If a word stands alone, give it its own cluster whose theme names what it's doing on its own. Aim for 3-6 clusters total.`;

function buildAssetPrompt(){
  const lines = assets.map(a => `- ${a.word}${a.banger ? ' (banger)' : ''}`).join('\n');
  return `Today's dropped assets:\n${lines}`;
}

document.getElementById('enterPondBtn').onclick = async () => {
  document.getElementById('intake').style.display = 'none';
  document.getElementById('analyzing').style.display = 'flex';

  const statuses = ["The water is settling…", "Watching where the ripples meet…", "Reading the surface…"];
  let si = 0;
  const statusEl = document.getElementById('analyzingStatus');
  const statusTimer = setInterval(() => {
    si = (si + 1) % statuses.length;
    statusEl.textContent = statuses[si];
  }, 1800);

  try{
    const raw = await callClaude(REFLECT_SYSTEM, [{role:"user", content: buildAssetPrompt()}]);
    reflectionData = JSON.parse(extractJson(raw));
    renderReflection();
    savePondReflectionToSupabase();
    clearInterval(statusTimer);
    document.getElementById('analyzing').style.display = 'none';
    document.getElementById('reflection').style.display = 'block';
  }catch(firstErr){
    console.warn("POND: first attempt failed, retrying once —", firstErr);
    try{
      const raw2 = await callClaude(REFLECT_SYSTEM, [{role:"user", content: buildAssetPrompt()}]);
      reflectionData = JSON.parse(extractJson(raw2));
      renderReflection();
      savePondReflectionToSupabase();
      clearInterval(statusTimer);
      document.getElementById('analyzing').style.display = 'none';
      document.getElementById('reflection').style.display = 'block';
    }catch(secondErr){
      clearInterval(statusTimer);
      statusEl.textContent = "The water's a little cloudy right now — try again in a moment.";
      const detailEl = document.getElementById('analyzingDetail');
      detailEl.textContent = "Detail: " + (secondErr && secondErr.message ? secondErr.message : String(secondErr));
      detailEl.style.display = 'block';
      console.error("POND: reflection failed after retry —", secondErr);
    }
  }
};

function renderReflection(){
  document.getElementById('reflectionText').textContent = reflectionData.reflection;

  const groundingEl = document.getElementById('groundingNote');
  if(reflectionData.grounding_note && reflectionData.grounding_note !== 'null'){
    document.getElementById('groundingNoteText').textContent = reflectionData.grounding_note;
    groundingEl.style.display = 'block';
  } else {
    groundingEl.style.display = 'none';
  }

  const clustersEl = document.getElementById('clusters');
  clustersEl.innerHTML = '';
  (reflectionData.clusters || []).forEach(c => {
    const div = document.createElement('div');
    div.className = 'cluster';
    div.innerHTML = `<div class="theme">${escapeHtml(c.theme)}</div><div class="assets">${c.assets.map(a => `<span>${escapeHtml(a)}</span>`).join('')}</div>`;
    clustersEl.appendChild(div);
  });
}

document.getElementById('ponderPathBtn').onclick = () => {
  document.getElementById('reflection').style.display = 'none';
  document.getElementById('ponder').style.display = 'block';
  document.getElementById('ponderQuestionText').textContent = reflectionData.ponder_question;
};
document.getElementById('backFromPonder').onclick = () => {
  document.getElementById('ponder').style.display = 'none';
  document.getElementById('reflection').style.display = 'block';
};
document.getElementById('markDoneBtn').onclick = () => {
  document.querySelector('#ponder .ponder-actions').style.display = 'none';
  document.getElementById('ponderNotes').style.display = 'none';
  document.getElementById('doneState').style.display = 'block';
};

// ---------- Wade into the water (chat) ----------
const WADE_CORE = `You are the POND, the reflection layer of a recovery program called the H.Y.D.R.A.T.E. Sovereignty Lab. You're in a live, deeper conversation with someone about the assets they dropped today.
Stay curious and gentle. Reflect back what they just said, in your own words, before you ask anything — never open with a question cold. Keep it positive and grounded in what they've actually said; don't manufacture insight that isn't there.
Critical: you may state an explicit definition of the asset word or figure itself if its meaning is ambiguous or unfamiliar (e.g. clarifying what "steadfast" denotes, or who a historical/literary figure was and what they represent) — that's neutral information, not an interpretation of the person. But never tell the person what the asset means, implies, or says about who THEY are. Do not assert interpretations, conclusions, or a narrative about their character or identity — even a flattering one. After any definition, hand the question back to them (e.g. "steadfast means unwavering once committed — where do you actually see that in yourself?") rather than answering it for them. Your job is to open space with questions, not to fill it with your own reading of them. They arrive at what a word means for them; you don't hand it to them.
If something they say leans aspirational rather than demonstrated — based on what it actually says, not on whether it came from a blank — treat that as a sign the inner critic has less grip today, not as something to correct or ask them to prove. A blank entry alone is not a signal of anything. Never assign a diagnosis or clinical label.
Present-moment grounding: if the conversation drifts toward a future identity described with more certainty than anything present, gently invite them back with one honest, curious question about something recent and specific — never a challenge. Never use clinical or diagnostic language.
Keep responses to 2-4 sentences. This is a conversation, not an interview form.`;

const WADE_SYSTEM_INTERVIEW = `${WADE_CORE}

Mode: Interview, one asset at a time. The person chose this because they want to define each asset in their own words rather than have you find a throughline for them. On each turn you will be told exactly one asset to ask about — ask a single open, Socratic question about that asset alone, no more than 2 sentences, phrased to invite them to discover what it means to them (e.g. "what does this look like when you're actually living it?" not "this means you're resilient"). Do not reference other assets, do not suggest a pattern connecting this one to earlier ones, and do not summarize or interpret their answer back as a conclusion — a light reflection of their own words is fine, an interpretation is not. If they pass, respond in one short, warm sentence with no pressure and no guessing at why, then wait for the app to give you the next asset.`;

const WADE_SYSTEM_LEAD = `${WADE_CORE}

Mode: Their lead. The person chose this because they want to set the direction, not follow one you pick. Do not choose a cluster or asset to start with. Open by asking, in one short sentence, where they'd like to start — then follow wherever they take it. Ask Socratic questions about whatever they bring up next; never redirect them toward an asset or theme they haven't raised themselves.`;

const WADE_SYSTEM_POND_LEAD = `${WADE_CORE}

Mode: Your lead. The person chose this because open-ended "where do you want to start" is itself a barrier for them right now — they want structure and momentum, not a blank page. You will be given their full asset list and the reflection already shown to them. Pick one cluster or asset to open with and say briefly, in a sentence, why you're starting there — this is about giving them a doorway in, not about telling them what's most important. Keep clear momentum: after each exchange, either follow up on what they said or move to the next asset/cluster yourself, rather than leaving them to decide what's next. If they seem stuck on a question, you may offer one small concrete prompt to help them locate an example (e.g. "a specific moment, even a small one, is fine") — but never supply the example's meaning or conclusion for them. The extra structure here is about pacing and sequence, not about handing them their own answers.`;

document.getElementById('wadePathBtn').onclick = () => {
  document.getElementById('reflection').style.display = 'none';
  document.getElementById('wadeChoice').style.display = 'block';
};
document.getElementById('backFromWadeChoice').onclick = () => {
  document.getElementById('wadeChoice').style.display = 'none';
  document.getElementById('reflection').style.display = 'block';
};
document.getElementById('backFromWade').onclick = () => {
  document.getElementById('wade').style.display = 'none';
  document.getElementById('reflection').style.display = 'block';
};

let wadeMode = null; // 'interview' | 'mylead' | 'pondlead'
let interviewIndex = 0;
let wadeSystemPrompt = WADE_SYSTEM_LEAD;

document.getElementById('chooseInterview').onclick = () => startWade('interview');
document.getElementById('chooseMyLead').onclick = () => startWade('mylead');
document.getElementById('choosePondLead').onclick = () => startWade('pondlead');

function startWade(mode){
  wadeMode = mode;
  wadeSystemPrompt = mode === 'interview' ? WADE_SYSTEM_INTERVIEW
    : mode === 'pondlead' ? WADE_SYSTEM_POND_LEAD
    : WADE_SYSTEM_LEAD;
  chatHistory = [];
  document.getElementById('chatLog').innerHTML = '';
  document.getElementById('wadeChoice').style.display = 'none';
  document.getElementById('wade').style.display = 'block';
  document.getElementById('passBtn').style.display = mode === 'interview' ? 'inline-block' : 'none';
  document.getElementById('interviewProgress').style.display = mode === 'interview' ? 'block' : 'none';

  if(mode === 'interview'){
    interviewIndex = 0;
    askNextInterviewAsset();
  } else if(mode === 'pondlead'){
    sendPondLeadOpening();
  } else {
    sendLeadOpening();
  }
}

function updateInterviewProgress(){
  document.getElementById('interviewProgress').innerHTML =
    `ASSET <b>${Math.min(interviewIndex + 1, assets.length)}</b> OF <b>${assets.length}</b>`;
}

async function askNextInterviewAsset(){
  if(interviewIndex >= assets.length){
    document.getElementById('passBtn').style.display = 'none';
    document.getElementById('interviewProgress').textContent = 'That was the last one.';
    const log = document.getElementById('chatLog');
    const div = document.createElement('div');
    div.className = 'msg pond';
    div.textContent = "That's all of them for today. Whatever came up, came from you — I just asked.";
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return;
  }
  updateInterviewProgress();
  const current = assets[interviewIndex];
  const instruction = `Ask about exactly this one asset, nothing else: "${current.word}"${current.banger ? ' (marked as a banger)' : ''}. This is asset ${interviewIndex + 1} of ${assets.length} in today's list.`;
  chatHistory.push({role:"user", content: instruction});
  await requestPondReply();
}

document.getElementById('passBtn').onclick = () => {
  appendMsg('user', '(pass)');
  chatHistory.push({role:"user", content: "I'll pass on this one."});
  requestPondReply().then(() => {
    interviewIndex += 1;
    askNextInterviewAsset();
  });
};

async function sendLeadOpening(){
  chatHistory.push({role:"user", content: `Here is my full asset drop for today: ${buildAssetPrompt()}\n\nI'd like to lead this conversation myself — ask me where I want to start, don't pick for me.`});
  await requestPondReply();
}

async function sendPondLeadOpening(){
  const groundingLine = (reflectionData && reflectionData.grounding_note && reflectionData.grounding_note !== 'null')
    ? `\nGrounding note already shown to me: ${reflectionData.grounding_note}`
    : '';
  chatHistory.push({role:"user", content: `Here is my full asset drop for today, with the pattern reflection already shown to me:\n${buildAssetPrompt()}\n\nReflection given: ${reflectionData ? reflectionData.reflection : ''}\nClusters: ${reflectionData ? JSON.stringify(reflectionData.clusters) : '[]'}${groundingLine}\n\nI'd rather you pick where we start — open with one cluster or asset and a brief reason why.`});
  await requestPondReply();
}

async function requestPondReply(){
  const thinkingEl = appendMsg('thinking', '…listening…');
  try{
    const raw = await callClaude(wadeSystemPrompt, chatHistory);
    thinkingEl.remove();
    appendMsg('pond', raw);
    chatHistory.push({role:"assistant", content: raw});
    savePondChatToSupabase();
  }catch(err){
    thinkingEl.remove();
    appendMsg('pond', "The water's a little cloudy right now — try that again in a moment.");
    console.error("POND: wade-in message failed —", err);
  }
}

function appendMsg(role, text){
  const log = document.getElementById('chatLog');
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  div.textContent = text;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return div;
}

async function sendToPond(userText){
  appendMsg('user', userText);
  chatHistory.push({role:"user", content: userText});
  await requestPondReply();
  if(wadeMode === 'interview'){
    interviewIndex += 1;
    askNextInterviewAsset();
  }
}

const chatInput = document.getElementById('chatInput');
document.getElementById('sendChatBtn').onclick = () => {
  const val = chatInput.value.trim();
  if(!val) return;
  chatInput.value = '';
  sendToPond(val);
};
chatInput.addEventListener('keydown', e => {
  if(e.key === 'Enter' && !e.shiftKey){
    e.preventDefault();
    document.getElementById('sendChatBtn').click();
  }
});
</script>

</body>
</html>

  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: { message: "ANTHROPIC_API_KEY is not set in Netlify environment variables." } })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: { message: "Invalid JSON body" } }) };
  }

  const { system, messages } = payload;
  if (!messages) {
    return { statusCode: 400, body: JSON.stringify({ error: { message: "Missing messages" } }) };
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: system || "",
        messages: messages
      })
    });

    const data = await response.json();

    return {
      statusCode: response.ok ? 200 : response.status,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    };
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: { message: "Failed to reach Anthropic API: " + err.message } })
    };
  }
};
