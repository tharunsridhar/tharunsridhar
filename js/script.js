// ============================================================
// Tharun Sridhar, Portfolio interactions
// ============================================================

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------------- Cursor glow ---------------- */
(function cursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow || window.matchMedia('(max-width: 900px)').matches) return;
  window.addEventListener('mousemove', (e) => {
    glow.style.setProperty('--x', e.clientX + 'px');
    glow.style.setProperty('--y', e.clientY + 'px');
  });
})();

/* ---------------- Nav scroll state + scrollspy ---------------- */
(function nav() {
  const nav = document.getElementById('nav');
  const links = document.querySelectorAll('.nav-link');
  const sections = [...links].map(l => document.querySelector(l.getAttribute('href')));

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);

    let currentIndex = 0;
    sections.forEach((sec, i) => {
      if (sec && sec.getBoundingClientRect().top <= 120) currentIndex = i;
    });
    links.forEach((l, i) => l.classList.toggle('active', i === currentIndex));
  }, { passive: true });
})();

/* ---------------- Mobile menu ---------------- */
(function mobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menuToggle.classList.remove('open');
    navLinks.classList.remove('open');
  }));
})();

/* ---------------- Reveal on scroll ---------------- */
(function reveal() {
  function refresh() {
    const targets = document.querySelectorAll('.reveal:not(.observed)');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    targets.forEach(t => { t.classList.add('observed'); io.observe(t); });
  }
  refresh();
  window.addEventListener('content-injected', refresh);
})();

/* ============================================================
   Project data: curated flagship builds only
   ============================================================ */
let diagramCount = 0;
function archDiagram({ label, boxes, arrows, notes = [], h = 220 }) {
  const id = `arr${++diagramCount}`;
  const box = (b, i) => {
    const bi = i, cx = b.x + b.w / 2, cy = b.y + b.h / 2, n = b.lines.length;
    const ys = n === 1 ? [cy + 4] : n === 2 ? [cy - 3, cy + 12] : [cy - 10, cy + 5, cy + 19];
    return `<rect data-b="${i}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.h > 60 ? 12 : 10}"${b.hl ? ' style="stroke:var(--accent)"' : ''}/>` +
      b.lines.map((t, i) => `<text data-b="${bi}" x="${cx}" y="${ys[i]}"${i === 0 ? ' style="font-weight:600"' : ' style="fill:var(--text-muted)"'}>${t}</text>`).join('');
  };
  // each box is drawn inside one group so the fill/stroke styling applies, text is restyled per line
  const rects = boxes.map((b, i) => `<g style="fill:var(--surface-2);stroke:var(--border);stroke-width:1.5">${box(b, i).match(/<rect[^>]*\/>/)[0]}</g>`).join('');
  const texts = boxes.map((b, i) => box(b, i).replace(/<rect[^>]*\/>/, '')).join('');
  const paths = arrows.map(p => {
    const d = typeof p === 'string' ? p : p.d;
    const both = typeof p !== 'string' && p.both;
    return `<path d="${d}" marker-end="url(#${id})"${both ? ` marker-start="url(#${id})"` : ''}/>`;
  }).join('');
  const nt = notes.map(n => `<text x="${n.x}" y="${n.y}" style="fill:var(--text-faint);font-size:10px">${n.t}</text>`).join('');
  return `
<svg viewBox="0 0 520 ${h}" role="img" aria-label="${label}">
  <defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" style="fill:var(--accent)"/></marker></defs>
  ${rects}
  <g style="stroke:var(--accent);stroke-width:1.6;fill:none">${paths}</g>
  <g style="fill:var(--text);font-family:var(--font-mono);font-size:11px;text-anchor:middle">${texts}${nt}</g>
</svg>`;
}

const INVENTRA_DIAGRAM = archDiagram({
  h: 225,
  label: 'Inventra architecture: a client calls a Django REST Framework pipeline with request IDs, CORS, JWT auth, three roles and scoped throttling; viewsets use PostgreSQL as a stock ledger with row locks and Redis for cache and broker; a Celery worker and Beat run invoices and low-stock sweeps',
  boxes: [
    { x: 8, y: 100, w: 72, h: 40, lines: ['Client'] },
    { x: 104, y: 70, w: 124, h: 100, lines: ['Request pipeline', 'JWT · 3 roles', 'CORS · throttle'], hl: true },
    { x: 252, y: 85, w: 100, h: 70, lines: ['ViewSets', 'catalog', 'stock · reports'] },
    { x: 376, y: 10, w: 132, h: 50, lines: ['PostgreSQL', 'stock ledger', 'row locks'] },
    { x: 376, y: 85, w: 132, h: 50, lines: ['Redis', 'cache · broker'] },
    { x: 376, y: 160, w: 132, h: 50, lines: ['Celery + Beat', 'invoices · sweeps'] }
  ],
  arrows: ['M80 120H102', 'M228 120H250', 'M352 100H364V35H374', 'M352 120H374', 'M442 160V137', 'M508 185H514V35H510']
});

const FINVORO_DIAGRAM = archDiagram({
  h: 215,
  label: 'Finvoro architecture: a browser calls a versioned Django REST Framework API behind a JWT router; viewsets return only the signed-in user rows, serializers validate, read-only reports compute balances in one query, and PostgreSQL constraints back it all up; Swagger and ReDoc are generated from the code',
  boxes: [
    { x: 8, y: 10, w: 84, h: 44, lines: ['Browser', 'Bearer JWT'] },
    { x: 116, y: 10, w: 124, h: 44, lines: ['URL router', 'JWT · /api/v1/'], hl: true },
    { x: 264, y: 10, w: 124, h: 44, lines: ['ViewSets', 'own rows only'], hl: true },
    { x: 412, y: 10, w: 100, h: 196, lines: ['PostgreSQL', 'constraints', '+ indexes'] },
    { x: 116, y: 76, w: 124, h: 44, lines: ['users app', 'register · login'] },
    { x: 264, y: 76, w: 124, h: 44, lines: ['Serializers', 'validate first'] },
    { x: 264, y: 142, w: 124, h: 44, lines: ['Reports', 'read-only · 1 query'] },
    { x: 116, y: 162, w: 124, h: 44, lines: ['Swagger / ReDoc', 'from the code'] }
  ],
  arrows: [{ d: 'M92 32H114', both: true }, 'M240 32H262', 'M388 32H410', 'M178 54V74', 'M326 54V74', 'M388 98H410', 'M388 164H410', 'M240 40H252V164H262']
});

const MCP_DIAGRAM = archDiagram({
  h: 130,
  label: 'MCP Agent Toolkit architecture: a browser UI talks to a FastAPI agent loop backed by a Groq model; the loop uses an MCP ClientSession over stdio to a separate FastMCP server process with 7 tools, 2 resources and 1 prompt, which stores data in SQLite',
  boxes: [
    { x: 8, y: 60, w: 80, h: 44, lines: ['Browser UI', 'live trace'] },
    { x: 112, y: 56, w: 128, h: 52, lines: ['Agent loop', 'MCP ClientSession'], hl: true },
    { x: 128, y: 6, w: 96, h: 40, lines: ['Groq LLM', 'tool calling'] },
    { x: 300, y: 40, w: 124, h: 84, lines: ['FastMCP server', '7 tools · 2 res.', '1 prompt'] },
    { x: 440, y: 60, w: 72, h: 44, lines: ['SQLite', 'toolkit.db'] }
  ],
  arrows: ['M88 82H110', { d: 'M176 46V54', both: true }, { d: 'M240 82H298', both: true }, 'M424 82H438'],
  notes: [{ x: 269, y: 76, t: 'stdio' }]
});

const TRAILMARK_DIAGRAM = archDiagram({
  h: 250,
  label: 'Trailmark architecture: repo, documents, chat and tasks feed an LLM extract step; a code check confirms every quote exists in its source, a second LLM call verifies each claim, rules in code add conflicts and gaps, a lead reviews and approves into PostgreSQL, and role access plus redaction decide what the incoming member sees',
  boxes: [
    { x: 8, y: 5, w: 88, h: 50, lines: ['Sources', 'repo · docs', 'chat · tasks'] },
    { x: 116, y: 10, w: 100, h: 40, lines: ['Extract', 'claims + quotes'] },
    { x: 240, y: 10, w: 100, h: 40, lines: ['Quote check', 'done in code'], hl: true },
    { x: 364, y: 10, w: 148, h: 40, lines: ['Claim verifier', '2nd LLM call'] },
    { x: 364, y: 100, w: 148, h: 40, lines: ['Rules in code', 'conflicts · gaps'] },
    { x: 240, y: 100, w: 100, h: 40, lines: ['Lead review', 'approve'] },
    { x: 116, y: 100, w: 100, h: 40, lines: ['PostgreSQL', 'versions'] },
    { x: 116, y: 190, w: 100, h: 40, lines: ['Role access', 'per source'] },
    { x: 240, y: 190, w: 100, h: 40, lines: ['Redaction', 'secrets masked'] },
    { x: 364, y: 190, w: 148, h: 40, lines: ['Incoming member', 'approved only'] }
  ],
  arrows: ['M96 30H114', 'M216 30H238', 'M340 30H362', 'M438 50V98', 'M364 120H342', 'M240 120H218', 'M166 140V188', 'M216 210H238', 'M340 210H362']
});

const TASK_AGENT_DIAGRAM = archDiagram({
  h: 230,
  label: 'Task Manager Agent architecture: a browser UI calls FastAPI chat endpoints that drive a LangGraph agent node backed by a Groq model and a tool node with five task tools on SQLite; delete pauses with interrupt for human confirmation, and a SQLite checkpointer saves state',
  boxes: [
    { x: 8, y: 86, w: 80, h: 44, lines: ['Browser UI', 'inspector'] },
    { x: 108, y: 86, w: 84, h: 44, lines: ['FastAPI', '/api/chat'] },
    { x: 216, y: 40, w: 124, h: 44, lines: ['agent node', 'ChatGroq'], hl: true },
    { x: 216, y: 130, w: 124, h: 56, lines: ['ToolNode', '5 task tools', 'delete: confirm'], hl: true },
    { x: 380, y: 30, w: 132, h: 44, lines: ['Groq LLM', 'temp 0'] },
    { x: 380, y: 100, w: 132, h: 44, lines: ['tasks.db', 'sqlite3'] },
    { x: 380, y: 170, w: 132, h: 44, lines: ['checkpoints.db', 'SqliteSaver'] }
  ],
  arrows: ['M88 108H106', 'M192 98H204V62H214', 'M192 118H204V158H214', { d: 'M340 56H378', both: true }, 'M340 140H360V122H378', 'M340 176H360V192H378']
});

const MRFIX_DIAGRAM = archDiagram({
  h: 215,
  label: 'FixItBro architecture: a React app calls an Express and TypeScript API through JWT middleware and Zod-validated routers; createBooking, availableSlots, transitionBooking and expiry timers all write to PostgreSQL, where an exclusion constraint rejects overlapping bookings; OpenAPI docs are generated from the routes',
  boxes: [
    { x: 8, y: 10, w: 80, h: 44, lines: ['React app', 'cookie JWT'] },
    { x: 110, y: 10, w: 116, h: 44, lines: ['Middleware', 'JWT · roles'] },
    { x: 110, y: 84, w: 116, h: 44, lines: ['Routers', 'Zod validation'], hl: true },
    { x: 110, y: 158, w: 116, h: 44, lines: ['OpenAPI docs', '/api/docs'] },
    { x: 250, y: 6, w: 128, h: 44, lines: ['createBooking', 'idempotent + lock'], hl: true },
    { x: 250, y: 58, w: 128, h: 44, lines: ['availableSlots', 'hours − bookings'] },
    { x: 250, y: 110, w: 128, h: 44, lines: ['transitionBooking', 'compare-and-set'] },
    { x: 250, y: 162, w: 128, h: 44, lines: ['Expiry timers', 'every 60 s'] },
    { x: 406, y: 6, w: 106, h: 200, lines: ['PostgreSQL', 'EXCLUDE gist', 'no overlaps'] }
  ],
  arrows: [{ d: 'M88 32H108', both: true }, 'M168 54V82', 'M168 128V156', 'M226 106H238V28H248', 'M226 106H238V80H248', 'M226 106H238V132H248', 'M226 106H238V184H248', 'M378 28H404', 'M378 80H404', 'M378 132H404', 'M378 184H404']
});

const AGENTLENS_DIAGRAM = archDiagram({
  h: 225,
  label: 'AgentLens architecture: a LangGraph agent reports through one callback handler and a bounded-queue writer into a local SQLite file that a read-only FastAPI app serves to a React dashboard; an experiment runner feeds a dataset to the agent, evaluators (with an LLM judge) score each run into SQLite, and a paired bootstrap comparison exits 1 on a regression',
  boxes: [
    { x: 8, y: 10, w: 84, h: 44, lines: ['LangGraph', 'agent'] },
    { x: 116, y: 10, w: 124, h: 44, lines: ['Callback handler', 'span tree'], hl: true },
    { x: 264, y: 10, w: 104, h: 44, lines: ['SqliteWriter', 'bounded queue'] },
    { x: 392, y: 10, w: 120, h: 44, lines: ['FastAPI + React', 'GET only'] },
    { x: 392, y: 78, w: 120, h: 56, lines: ['SQLite', 'spans · results'] },
    { x: 264, y: 92, w: 104, h: 44, lines: ['LLM judge', 'optional'] },
    { x: 8, y: 170, w: 84, h: 44, lines: ['Dataset', 'JSONL'] },
    { x: 116, y: 170, w: 124, h: 44, lines: ['agentlens run', '4 at a time'] },
    { x: 264, y: 170, w: 104, h: 44, lines: ['Evaluators', 'score 0 to 1'] },
    { x: 392, y: 170, w: 120, h: 44, lines: ['Bootstrap CI', 'exit 1 on drop'], hl: true }
  ],
  arrows: ['M92 32H114', 'M240 32H262', 'M368 32H380V106H390', 'M452 78V56', 'M92 192H114', 'M240 192H262', 'M368 192H380V120H390', { d: 'M316 170V138', both: true }, 'M452 134V168', { d: 'M140 170V154H50V56', both: true }]
});

const FIXCOMPASS_DIAGRAM = archDiagram({
  h: 232,
  label: 'FixCompass architecture: merged GitHub pull requests are fetched, filtered, split by date and turned into cases; an agent loop with an LLM and read-only code tools explores a git clone of the code before the fix, then names up to 5 files that are scored by recall against the real fix and a BM25 baseline into run results, while a learner keeps only rules that help on validation cases',
  boxes: [
    { x: 8, y: 10, w: 80, h: 44, lines: ['GitHub', 'merged PRs'] },
    { x: 112, y: 10, w: 100, h: 44, lines: ['fetch + filter', '1 issue each'] },
    { x: 236, y: 10, w: 100, h: 44, lines: ['split by date', 'learn·val·test'] },
    { x: 360, y: 10, w: 152, h: 44, lines: ['cases.jsonl', 'issue + commit'] },
    { x: 8, y: 90, w: 84, h: 44, lines: ['LLM', 'provider API'] },
    { x: 116, y: 86, w: 124, h: 52, lines: ['Agent loop', 'max 12 steps', 'up to 5 files'], hl: true },
    { x: 264, y: 90, w: 108, h: 44, lines: ['Code tools', 'read-only'] },
    { x: 396, y: 90, w: 116, h: 44, lines: ['git clone', 'pre-fix code'] },
    { x: 8, y: 170, w: 100, h: 44, lines: ['Learner', 'versioned rules'] },
    { x: 132, y: 170, w: 108, h: 44, lines: ['Score', 'recall at 5'] },
    { x: 264, y: 170, w: 108, h: 44, lines: ['BM25 baseline', 'same cases'] },
    { x: 396, y: 170, w: 116, h: 44, lines: ['Run results', 'per case'] }
  ],
  arrows: ['M88 32H110', 'M212 32H234', 'M336 32H358', 'M436 54V72H178V84', { d: 'M92 112H114', both: true }, { d: 'M240 112H262', both: true }, { d: 'M372 112H394', both: true }, 'M186 138V168', 'M264 192H242', 'M186 214V224H454V216', 'M132 192H110', 'M58 170V152H130V140']
});

const PROJECTS = [
  {
    title: 'Inventra',
    visual: INVENTRA_DIAGRAM,
    category: 'Backend',
    role: 'Backend Dev',
    subtitle: 'Role-Based Inventory Management System',
    desc: [
      'Role-based inventory system (Admin / Manager / Employee) with JWT auth and an append-only stock ledger for a fully auditable history',
      'Row-level locking fixed a race condition found in local Locust load tests: at 40 concurrent users, 138 to 195 stock updates per 20-second run were silently lost without it, zero with it',
      'Redis-cached reports cut 9 queries to 1; Celery handles invoices, low-stock alerts, and nightly reconciliation; runs with one docker compose up'
    ],
    tags: ['Python Backend', 'Django', 'DRF', 'PostgreSQL', 'Redis', 'Celery', 'JWT'],
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/Inventra', icon: 'github' },
      { label: 'Demo Video', href: 'https://github.com/user-attachments/assets/b662dbb1-729b-4d87-910e-d0a41ebe60e7', icon: 'external' }
    ]
  },
  {
    title: 'FixItBro',
    visual: MRFIX_DIAGRAM,
    category: 'Backend',
    role: 'Backend Dev',
    subtitle: 'Local Services Booking Platform',
    desc: [
      'Local services booking platform with Customer / Provider / Admin roles and a booking state machine',
      'Double-booking prevented at three layers, down to a PostgreSQL exclusion constraint; local load tests of 20, 50 and 100 simultaneous requests for one slot always produce exactly one booking',
      '100 automated tests, OpenAPI docs, and CI with lint and typecheck'
    ],
    tags: ['Backend', 'Node.js', 'TypeScript', 'Express', 'PostgreSQL', 'Prisma', 'React'],
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/fixitbro', icon: 'github' },
      { label: 'Demo Video', href: 'https://github.com/user-attachments/assets/fbc410c8-279d-4cde-8fc5-e45c4dee3a84', icon: 'external' }
    ]
  },
  {
    title: 'Finvoro',
    visual: FINVORO_DIAGRAM,
    category: 'Backend',
    role: 'Backend Dev',
    subtitle: 'Personal Finance Management API',
    desc: [
      'Django REST Framework API for multi-account tracking, categorized transactions, monthly budgets, and spending reports',
      'JWT auth with per-user data isolation on every endpoint; balances and budget figures computed live, never stored stale',
      'Versioned API with Swagger/ReDoc docs and a pytest suite'
    ],
    tags: ['Python Backend', 'Django', 'DRF', 'PostgreSQL', 'JWT', 'pytest'],
    links: [{ label: 'GitHub', href: 'https://github.com/tharunsridhar/finvoro-finance', icon: 'github' }]
  },
  {
    title: 'Trailmark',
    visual: TRAILMARK_DIAGRAM,
    category: 'AI Engineering',
    role: ['Team Lead', 'AI Dev', 'Backend Dev'],
    subtitle: 'Evidence-Linked Knowledge Handover',
    desc: [
      'When someone leaves a project, it reads authorised sources, finds gaps, asks the leaver targeted questions, and gives the incoming member a lead-approved handover where every statement links to its source',
      'The LLM must quote sources word for word or the claim is discarded; a separate verifier call decides what counts as verified, and missing or conflicting facts are shown, never filled in',
      'Role-based access enforced in the backend: summaries inherit their sources’ restrictions and emails, phone numbers and secrets are redacted; 197 backend tests pass on SQLite and PostgreSQL, and the app is live on Vercel'
    ],
    tags: ['AI Dev', 'FastAPI', 'LLM Pipeline', 'PostgreSQL', 'Next.js', 'Docker', 'Pytest'],
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/Trailmark', icon: 'github' },
      { label: 'Live Demo', href: 'https://trailmark-seven.vercel.app/', icon: 'external' }
    ]
  },
  {
    title: 'AgentLens',
    visual: AGENTLENS_DIAGRAM,
    category: 'AI Engineering',
    role: ['AI Dev', 'Backend Dev'],
    subtitle: 'Tracing and Evaluation for LangGraph Agents',
    desc: [
      'One callback handler records every node, model call, tool call and error with latency, tokens and cost, shown in a React dashboard; everything stays in one local SQLite file',
      '11 evaluators and a paired bootstrap comparison fail CI on regressions: in 20 repeats it never failed identical agents and caught every 10-point drop (scripted model, 30 cases)',
      'Median tracing overhead 1.2% on 200 ms model calls; 353 tests with 96% coverage in CI'
    ],
    tags: ['AI Dev', 'LangGraph', 'FastAPI', 'SQLite', 'React', 'Pytest'],
    links: [{ label: 'GitHub', href: 'https://github.com/tharunsridhar/agentlens', icon: 'github' }]
  },
  {
    title: 'FixCompass',
    visual: FIXCOMPASS_DIAGRAM,
    category: 'AI Engineering',
    role: ['AI Dev', 'Backend Dev'],
    subtitle: 'Names the Files an Issue Is Likely to Touch',
    desc: [
      'Command line tool that reads a GitHub issue and names up to 5 files likely to need changes; the agent explores the code as it was before the fix through read-only tools',
      'Builds test cases from merged pull requests that close one issue and scores answers against the files the fix changed; test files, documents and lock files never count',
      'Measured against a keyword search baseline: on 5 cases the agent scored 0.27 against 0.26, too few to say which is better; 538 tests pass with a fake model and saved replies'
    ],
    tags: ['AI Dev', 'Python', 'LLM Agent', 'Evaluation', 'Pytest'],
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/fixcompass', icon: 'github' },
      { label: 'Demo Video', href: 'https://github.com/tharunsridhar/fixcompass/releases/download/v0.1.0/fixcompass-open-issue.mp4', icon: 'external' }
    ]
  },
  {
    title: 'MCP Agent Toolkit',
    visual: MCP_DIAGRAM,
    category: 'AI Engineering',
    role: 'AI Dev',
    subtitle: 'Model Context Protocol Server & Agent, Built from Scratch',
    desc: [
      'Real FastMCP server (Tools, Resources, Prompt) running as its own process; the agent reaches it only through an MCP client session over stdio',
      'UI shows live discovery results and a per-turn call trace of actual protocol traffic, not a simulation',
      'Swapping in any third-party MCP server needs no change to the agent loop; tests drive the real server with no API key'
    ],
    tags: ['AI Dev', 'MCP', 'FastMCP', 'Groq', 'FastAPI', 'Pytest'],
    links: [{ label: 'GitHub', href: 'https://github.com/tharunsridhar/mcp-agent-toolkit', icon: 'github' }]
  },
  {
    title: 'Task Manager Agent',
    visual: TASK_AGENT_DIAGRAM,
    category: 'AI Engineering',
    role: ['Team Lead', 'AI Dev'],
    subtitle: 'LangGraph Tool-Calling Agent with Human-in-the-Loop Safety',
    desc: [
      'LangGraph agent that manages tasks and pauses for human confirmation before any delete (interrupt / resume)',
      'Conversation state persisted in a SQLite checkpointer, so context survives a page refresh',
      'Tests run the real graph, tools, and interrupt flow with a scripted fake model, no API key; UI includes a raw request/response inspector'
    ],
    tags: ['AI Dev', 'LangGraph', 'FastAPI', 'SQLite', 'Groq', 'Pytest'],
    links: [{ label: 'GitHub', href: 'https://github.com/tharunsridhar/langgraph-task-manager-agent', icon: 'github' }]
  }
];

const ICONS = {
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.08.78 2.17v3.22c0 .3.21.66.79.55A10.52 10.52 0 0 0 23.5 12c0-6.27-5.23-11.5-11.5-11.5Z"/></svg>',
  external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/></svg>'
};

const ROLE_FULL_NAME = { 'Backend Dev': 'Backend Engineer', 'AI Dev': 'AI Developer', 'Team Lead': 'Team Lead', 'Team Member': 'Team Member' };

function roleBadges(p) {
  if (!p.role) return '';
  const roles = Array.isArray(p.role) ? p.role : [p.role];
  return `<div class="project-roles">${roles.map(r => `<span class="role-badge">${ROLE_FULL_NAME[r] || r}</span>`).join('')}</div>`;
}

function projectCard(p, i) {
  return `
    <article class="project-card" style="animation-delay:${i * 0.08}s">
      <div class="project-top">
        <div>
          <h3 class="project-title">${p.title}</h3>
          ${roleBadges(p)}
        </div>
      </div>
      ${p.visual ? `<div class="project-visual">${p.visual}</div>` : ''}
      <p class="project-desc" style="font-weight:600;color:var(--text-muted);margin-bottom:0.6rem;flex-grow:0;">${p.subtitle}</p>
      <div class="project-desc">
        <ul>${p.desc.map(d => `<li>${d}</li>`).join('')}</ul>
      </div>
      <div class="project-tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="project-links">
        ${p.links.map(l => `<a href="${l.href}" target="_blank" rel="noopener">${ICONS[l.icon]}${l.label}</a>`).join('')}
      </div>
    </article>`;
}

function renderProjects() {
  const order = ['Trailmark', 'Inventra', 'FixItBro', 'AgentLens', 'FixCompass'];
  const rank = t => { const i = order.indexOf(t); return i < 0 ? order.length : i; };
  const sorted = [...PROJECTS].sort((a, b) => rank(a.title) - rank(b.title));
  document.getElementById('projectsGrid').innerHTML = sorted.map(projectCard).join('');
  document.querySelectorAll('.project-visual svg').forEach(initDraggableDiagram);
}

/* Drag any box in an architecture diagram: it stays inside the frame, the arrows follow it
   as straight ropes, and on release it springs back like rubber. */
function initDraggableDiagram(svg) {
  const NS = 'http://www.w3.org/2000/svg';
  const vb = svg.viewBox.baseVal, W = vb.width, H = vb.height, PAD = 4;
  const rects = [...svg.querySelectorAll('rect[data-b]')];
  const boxes = rects.map(r => {
    const i = r.dataset.b;
    return {
      x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height'),
      els: [r, ...svg.querySelectorAll(`text[data-b="${i}"]`)], dx: 0, dy: 0, vx: 0, vy: 0
    };
  });
  const near = (px, py) => {
    let best = -1, bd = 1e9;
    boxes.forEach((b, i) => {
      const ex = Math.max(b.x - px, 0, px - (b.x + b.w)), ey = Math.max(b.y - py, 0, py - (b.y + b.h));
      const d = Math.hypot(ex, ey);
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  };
  const endpoints = d => {
    const pts = []; let x = 0, y = 0;
    for (const m of d.matchAll(/([MHVL])\s*(-?[\d.]+)(?:[\s,]+(-?[\d.]+))?/g)) {
      if (m[1] === 'H') x = +m[2]; else if (m[1] === 'V') y = +m[2]; else { x = +m[2]; y = +m[3]; }
      pts.push([x, y]);
    }
    return [pts[0], pts[pts.length - 1]];
  };
  const links = [...svg.querySelectorAll('g > path')].filter(p => p.hasAttribute('marker-end')).map(p => {
    const d = p.getAttribute('d'), [a, b] = endpoints(d);
    return { p, d, a: near(a[0], a[1]), b: near(b[0], b[1]) };
  });
  const clip = (b, tx, ty) => {
    const cx = b.x + b.dx + b.w / 2, cy = b.y + b.dy + b.h / 2, vx = tx - cx, vy = ty - cy;
    const t = Math.min(vx ? (b.w / 2) / Math.abs(vx) : 1e9, vy ? (b.h / 2) / Math.abs(vy) : 1e9);
    return [cx + vx * t, cy + vy * t];
  };
  const draw = () => {
    boxes.forEach(b => b.els.forEach(e => e.setAttribute('transform', `translate(${b.dx.toFixed(2)} ${b.dy.toFixed(2)})`)));
    links.forEach(l => {
      const A = boxes[l.a], B = boxes[l.b];
      if (Math.abs(A.dx) + Math.abs(A.dy) + Math.abs(B.dx) + Math.abs(B.dy) < 0.4) { l.p.setAttribute('d', l.d); return; }
      const ac = [A.x + A.dx + A.w / 2, A.y + A.dy + A.h / 2], bc = [B.x + B.dx + B.w / 2, B.y + B.dy + B.h / 2];
      const s = clip(A, bc[0], bc[1]), e = clip(B, ac[0], ac[1]);
      l.p.setAttribute('d', `M${s[0].toFixed(1)} ${s[1].toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}`);
    });
  };
  const toSvg = ev => {
    const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  let active = null, grab = null, raf = 0;
  const spring = () => {
    let moving = false;
    boxes.forEach(b => {
      if (b === active) return;
      b.vx = (b.vx - b.dx * 0.16) * 0.8; b.vy = (b.vy - b.dy * 0.16) * 0.8;
      b.dx += b.vx; b.dy += b.vy;
      if (Math.abs(b.dx) + Math.abs(b.dy) + Math.abs(b.vx) + Math.abs(b.vy) < 0.05) { b.dx = b.dy = b.vx = b.vy = 0; } else moving = true;
    });
    draw();
    raf = moving || active ? requestAnimationFrame(spring) : 0;
  };
  rects.forEach((r, i) => {
    boxes[i].els.forEach(el => {
      el.setAttribute('data-drag', '');
      el.addEventListener('pointerdown', ev => {
        active = boxes[i]; const p = toSvg(ev);
        grab = [p.x - active.dx, p.y - active.dy];
        active.vx = active.vy = 0;
        el.setPointerCapture(ev.pointerId);
        svg.classList.add('dragging');
        if (!raf) raf = requestAnimationFrame(spring);
        ev.preventDefault();
      });
      el.addEventListener('pointermove', ev => {
        if (active !== boxes[i]) return;
        const p = toSvg(ev), b = active;
        b.dx = Math.min(Math.max(p.x - grab[0], PAD - b.x), W - PAD - b.w - b.x);
        b.dy = Math.min(Math.max(p.y - grab[1], PAD - b.y), H - PAD - b.h - b.y);
        draw();
      });
      const release = () => {
        if (active !== boxes[i]) return;
        active = null; svg.classList.remove('dragging');
        if (!raf) raf = requestAnimationFrame(spring);
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    });
  });
}
renderProjects();

/* ============================================================
   Accomplishments: HackerRank + LeetCode (verified profiles)
   ============================================================ */
const HACKERRANK_BADGES = [
  { name: 'Problem Solving', stars: 5 },
  { name: 'Java', stars: 5 },
  { name: 'Python', stars: 5 },
  { name: 'SQL', stars: 5 }
];

const LEETCODE_STATS = { totalSolved: '450+' };

function renderLeetcodeStats(stats) {
  return `
    <div class="leetcode-solved-num">${stats.totalSolved}</div>
    <div class="leetcode-solved-label">Problems Solved</div>`;
}

function renderAccomplishments() {
  const grid = document.getElementById('accomplishGrid');
  grid.innerHTML = `
    <div class="accomplish-card leetcode-card reveal">
      <div class="accomplish-head">
        <h3><span class="accomplish-icon"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C7.802 0 4.487.472 2.784 2.784.472 4.487 0 7.802 0 12c0 4.198.472 7.513 2.784 9.216C4.487 23.528 7.802 24 12 24c4.198 0 7.513-.472 9.216-2.784C23.528 19.513 24 16.198 24 12c0-4.198-.472-7.513-2.784-9.216C19.513.472 16.198 0 12 0ZM8.61 4.771c.12 0 .243.03.351.09.394.201.55.674.365 1.062-.008.014-.85 1.663-.85 5.929v.288h7.076v-.288c0-4.29-.834-5.907-.842-5.921a.783.783 0 0 1 .343-1.05.83.83 0 0 1 1.09.34c.045.075.995 1.898.995 6.63v9.398a.81.81 0 0 1-.815.802.81.81 0 0 1-.815-.802v-4.037H8.476v4.037a.81.81 0 0 1-.815.802.81.81 0 0 1-.815-.802v-9.398c0-4.732.95-6.555.995-6.629a.81.81 0 0 1 .77-.432Z"/></svg></span>HackerRank</h3>
      </div>
      <div class="badge-chips">
        ${HACKERRANK_BADGES.map(b => `<span class="badge-chip">${b.name} <span class="stars">${'&#9733;'.repeat(b.stars)}</span></span>`).join('')}
      </div>
      <div class="leetcode-stats hr-cert-panel">
        <div class="leetcode-solved-num hr-cert-title">Certified Software Engineer</div>      </div>
      <a class="btn btn-ghost btn-sm" href="https://www.hackerrank.com/profile/tharunsridhar" target="_blank" rel="noopener">Profile</a>
    </div>
    <div class="accomplish-card leetcode-card reveal">
      <div class="accomplish-head">
        <h3><span class="accomplish-icon"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.539.54-1.414.003-1.955-.54-.542-1.413-.542-1.955-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207.48-.593.387-1.462-.207-1.941l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0Zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382Z"/></svg></span>LeetCode</h3>
      </div>
      <div class="leetcode-stats">
        ${renderLeetcodeStats(LEETCODE_STATS)}
      </div>
      <a class="btn btn-ghost btn-sm" href="https://leetcode.com/u/Tharunsridhar/" target="_blank" rel="noopener">Profile</a>
    </div>
  `;
  window.dispatchEvent(new Event('content-injected'));
}
renderAccomplishments();

/* ============================================================
   Open source contributions: PRs merged into other people's repos
   ============================================================ */
const OSS_CONTRIBUTIONS = [
  {
    repo: 'django-guardian/django-guardian',
    url: 'https://github.com/django-guardian/django-guardian',
    desc: 'Per-object permissions for Django, widely used for fine-grained access control.',
    prs: [
      { title: 'Fixed AUTO_PREFETCH permission bug for direct-permission models', number: 1030, url: 'https://github.com/django-guardian/django-guardian/pull/1030' }
    ]
  },
  {
    repo: 'Cygnux-Labs/Tracekit',
    url: 'https://github.com/Cygnux-Labs/Tracekit',
    desc: 'Records what AI agents do, gates each tool call before it runs, and keeps a signed, offline-verifiable trace.',
    prs: [
      { title: 'Persisted answered approval ids so a restart does not re-suggest', number: 1046, url: 'https://github.com/Cygnux-Labs/Tracekit/pull/1046' }
    ]
  },
  {
    repo: 'antiv/mate',
    url: 'https://github.com/antiv/mate',
    desc: 'Multi-agent orchestration engine built on Google ADK, with database-driven agent config, MCP and RBAC.',
    prs: [
      { title: 'LangGraph support for input_schema, output_schema and include_contents', number: 385, url: 'https://github.com/antiv/mate/pull/385' }
    ]
  },
  {
    repo: 'chunkhound/chunkhound',
    url: 'https://github.com/chunkhound/chunkhound',
    desc: 'Code-context search and MCP tooling for understanding an entire codebase.',
    prs: [
      { title: 'Fixed last_n_commits failing on merge histories', number: 530, url: 'https://github.com/chunkhound/chunkhound/pull/530' },
      { title: 'Documented the remaining merged-branch overshoot in last_n_commits', number: 558, url: 'https://github.com/chunkhound/chunkhound/pull/558' }
    ]
  },
  {
    repo: 'semantica-agi/semantica',
    url: 'https://github.com/semantica-agi/semantica',
    desc: 'Graph-native infrastructure for context and accountable AI systems, with an MCP server.',
    prs: [
      { title: 'Made abductive_reasoning accept strings and rules and return JSON', number: 2265, url: 'https://github.com/semantica-agi/semantica/pull/2265' }
    ]
  },
  {
    repo: 'drkrillo/good-first-issues',
    url: 'https://github.com/drkrillo/good-first-issues',
    desc: 'A GitHub Action + CLI that surfaces good-first-issue-labeled issues across repos to help new contributors find something to work on.',
    prs: [
      { title: 'CI smoke test for the action itself', number: 172, url: 'https://github.com/drkrillo/good-first-issues/pull/172' },
      { title: 'Dropped good-first-issue label case-insensitively', number: 170, url: 'https://github.com/drkrillo/good-first-issues/pull/170' },
      { title: 'Rendered labels as readable text instead of a Python list repr', number: 167, url: 'https://github.com/drkrillo/good-first-issues/pull/167' }
    ]
  },
  {
    repo: 'Ayorinha/ayorai-vision-intelligence',
    url: 'https://github.com/Ayorinha/ayorai-vision-intelligence',
    desc: 'An AI agent security framework enforcing least-privilege MCP tool access and policy-based, tamper-evident execution tracing.',
    prs: [
      { title: 'Restored corrupted CI workflow YAML', number: 26, url: 'https://github.com/Ayorinha/ayorai-vision-intelligence/pull/26' },
      { title: 'Added execution tracing example', number: 24, url: 'https://github.com/Ayorinha/ayorai-vision-intelligence/pull/24' },
      { title: 'MCP least-privilege regression tests', number: 23, url: 'https://github.com/Ayorinha/ayorai-vision-intelligence/pull/23' }
    ]
  },
  {
    repo: 'NexyPy/nexy',
    url: 'https://github.com/NexyPy/nexy',
    desc: 'Next.js in Python: file-based routes, layouts and islands, with FastAPI and Vite in one process.',
    prs: [
      { title: 'Added opt-in /health/live and /health/ready endpoints', number: 351, url: 'https://github.com/NexyPy/nexy/pull/351' }
    ]
  },
  {
    repo: 'amd/gaia',
    url: 'https://github.com/amd/gaia',
    desc: 'AMD\'s open-source framework for building AI agents that run on your own PC.',
    prs: [
      { title: 'Used a hub-only fixture skill in the skills lifecycle eval scenarios', number: 8541, url: 'https://github.com/amd/gaia/pull/8541' },
      { title: 'Installed the ui extra in the CI guide workflows', number: 6933, url: 'https://github.com/amd/gaia/pull/6933' },
      { title: 'Refused to index a RAG document whose bytes cannot be read for the cache key', number: 6978, url: 'https://github.com/amd/gaia/pull/6978' },
      { title: 'Dropped dead PR and contributor links from the v0.25.2 release notes', number: 7001, url: 'https://github.com/amd/gaia/pull/7001' }
    ]
  },
  {
    repo: 'AnjalLLL/voxwire',
    url: 'https://github.com/AnjalLLL/voxwire',
    desc: 'Self-hostable real-time voice AI calls over WebRTC and phone, with Gemini Live / OpenAI Realtime and tool calling.',
    prs: [
      { title: 'Added a SILENCE_TIMEOUT_SECONDS setting to hang up silent calls', number: 27, url: 'https://github.com/AnjalLLL/voxwire/pull/27' },
      { title: 'Cleared Twilio\'s audio buffer when a caller interrupts the AI', number: 24, url: 'https://github.com/AnjalLLL/voxwire/pull/24' },
      { title: 'Added voxwire calls and voxwire usage CLI commands', number: 26, url: 'https://github.com/AnjalLLL/voxwire/pull/26' },
      { title: 'Added status and channel filters to the dashboard calls table', number: 25, url: 'https://github.com/AnjalLLL/voxwire/pull/25' },
      { title: 'Skipped the SFU EndSession call when the SFU never came up', number: 28, url: 'https://github.com/AnjalLLL/voxwire/pull/28' },
      { title: 'Replaced deprecated on_event startup hook with a lifespan handler', number: 19, url: 'https://github.com/AnjalLLL/voxwire/pull/19' }
    ]
  },

];

/* All merged PRs open in a pop-up window on demand, so the page itself stays short. */
function renderPrPopup() {
  const groups = OSS_CONTRIBUTIONS.map(c => ({ c, prs: c.prs.filter(p => p.status !== 'review') }))
    .filter(g => g.prs.length).sort((a, b) => b.prs.length - a.prs.length);
  const total = groups.reduce((n, g) => n + g.prs.length, 0);
  const body = groups.map(({ c, prs }) => {
    const [owner, name] = c.repo.split('/');
    return `
      <section class="pr-pop-repo">
        <h3><a href="${c.url}" target="_blank" rel="noopener"><span class="o">${owner}/</span>${name}</a><b>${prs.length}</b></h3>
        <ul>${prs.map(p => `
          <li><a href="${p.url}" target="_blank" rel="noopener"><span class="pn">#${p.number}</span><span class="pt">${p.title}</span></a></li>`).join('')}
        </ul>
      </section>`;
  }).join('');
  const dlg = document.createElement('dialog');
  dlg.className = 'pr-pop';
  dlg.setAttribute('aria-label', 'All merged pull requests');
  dlg.innerHTML = `
    <div class="pr-pop-head"><h2>${total} merged pull requests</h2>
      <button type="button" class="pr-pop-close" aria-label="Close">&times;</button></div>
    <div class="pr-pop-body">${body}</div>`;
  document.body.appendChild(dlg);
  const close = () => dlg.close();
  dlg.querySelector('.pr-pop-close').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => document.documentElement.classList.remove('pr-pop-open'));
  document.getElementById('ossGrid').innerHTML = `
    <button type="button" class="pr-pop-btn" id="prPopBtn" aria-label="Show all ${total} merged pull requests">Info</button>`;
  document.getElementById('prPopBtn').addEventListener('click', () => {
    document.documentElement.classList.add('pr-pop-open');
    dlg.showModal();
  });
}
function renderOssStats() {
  const all = OSS_CONTRIBUTIONS.flatMap(c => c.prs.map(p => ({ ...p, repo: c.repo })));
  const merged = all.filter(p => p.status !== 'review');
  const review = all.filter(p => p.status === 'review');
  // PRs opened and waiting for a maintainer reply. Kept as a plain count (no per-PR links); update when it changes.
  const WAITING_PRS = 2;
  const waiting = review.length + WAITING_PRS;
  const totalPRs = merged.length + waiting;
  const mergedDeg = totalPRs ? merged.length / totalPRs * 360 : 0;
  const statusStops = waiting ? `var(--accent) 0deg ${mergedDeg}deg, #f59e0b ${mergedDeg}deg 360deg` : 'var(--accent) 0deg 360deg';
  const TYPE_OF = {
    'django-guardian/django-guardian#1030': 'fix',
    'drkrillo/good-first-issues#167': 'fix', 'drkrillo/good-first-issues#170': 'fix', 'drkrillo/good-first-issues#172': 'ci',
    'Ayorinha/ayorai-vision-intelligence#23': 'tests', 'Ayorinha/ayorai-vision-intelligence#24': 'docs', 'Ayorinha/ayorai-vision-intelligence#26': 'ci',
    'amd/gaia#6933': 'docs', 'amd/gaia#7001': 'docs', 'amd/gaia#6978': 'fix',
    'AnjalLLL/voxwire#19': 'refactor', 'NexyPy/nexy#351': 'feature',
    'AnjalLLL/voxwire#24': 'fix', 'AnjalLLL/voxwire#25': 'feature', 'AnjalLLL/voxwire#26': 'feature',
    'AnjalLLL/voxwire#27': 'feature', 'AnjalLLL/voxwire#28': 'fix',
    'amd/gaia#8541': 'tests',
    'Cygnux-Labs/Tracekit#1046': 'fix', 'antiv/mate#385': 'feature',
    'chunkhound/chunkhound#530': 'fix', 'chunkhound/chunkhound#558': 'docs',
    'semantica-agi/semantica#2265': 'fix'
  };
  const TYPE_LABEL = { fix: 'Bug fixes', feature: 'Features', docs: 'Docs', ci: 'CI', tests: 'Tests', refactor: 'Refactor' };
  const typeCounts = Object.keys(TYPE_LABEL).map(t => ({ t, n: merged.filter(p => TYPE_OF[p.repo + '#' + p.number] === t).length })).filter(x => x.n);
  let acc = 0;
  const donutStops = typeCounts.map(x => { const a0 = acc / merged.length * 360; acc += x.n; return `var(--t-${x.t}) ${a0}deg ${acc / merged.length * 360}deg`; }).join(', ');
  document.getElementById('ossStats').innerHTML = `
    <div class="oss-hero oss-box reveal">
      <div class="oss-hero-top">
        <div class="type-donut" style="background:conic-gradient(${donutStops})" role="img" aria-label="${merged.length} merged pull requests by type of work">
          <div class="type-donut-c"><span class="oss-hero-num" data-count="${merged.length}">${merged.length}</span><small>merged</small></div>
        </div>
        <div class="type-legend">
          <span class="oss-hero-label">Merged upstream, by type</span>
          ${typeCounts.map(t => `<span class="type-item"><i style="background:var(--t-${t.t})"></i>${TYPE_LABEL[t.t]} <b>${t.n}</b></span>`).join('')}
        </div>
      </div>
    </div>
    <div class="oss-hero oss-box oss-box-dots reveal">
      <div class="oss-hero-top">
        <div class="type-donut" style="background:conic-gradient(${statusStops})" role="img" aria-label="${merged.length} merged, ${waiting} waiting for reply, out of ${totalPRs} pull requests">
          <div class="type-donut-c"><span class="oss-hero-num">${totalPRs}</span><small>total PRs</small></div>
        </div>
        <div class="type-legend">
          <span class="oss-hero-label">Pull request status</span>
          <span class="type-item"><i style="background:var(--accent)"></i>Merged <b>${merged.length}</b></span>
          <span class="type-item"><i class="wait"></i>Waiting for reply <b>${waiting}</b></span>
        </div>
      </div>
    </div>`;
  const star = '&#9733;';
  document.getElementById('heroProof').innerHTML = [
    [merged.length, 'merged PRs'], ['5' + star, 'HackerRank'], ['450+', 'LeetCode']
  ].map(([n, l]) => `<a class="proof-item" href="#open-source"><strong>${n}</strong><span>${l}</span></a>`).join('');
  const run = el => {
    const end = +el.dataset.count; const t0 = performance.now();
    setTimeout(() => { el.textContent = end; }, 1300);
    const tick = now => {
      const k = Math.min((now - t0) / 1100, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const nums = document.querySelectorAll('#ossStats [data-count]');
  if (!('IntersectionObserver' in window)) { nums.forEach(n => n.textContent = n.dataset.count); return; }
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
  }), { threshold: 0.6 });
  nums.forEach(n => io.observe(n));
}

function renderOssContributions() {
  renderOssStats();
  renderPrPopup();
  window.dispatchEvent(new Event('content-injected'));
}
renderOssContributions();

/* ============================================================
   Certification, course, and credential data
   ============================================================ */
const CERT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
const COURSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5"/></svg>';

const CERT_GROUPS = [
  {
    title: 'AWS Solutions Architect Associate (SAA-C03) Specialization',
    icon: CERT_ICON,
    collapsible: true,
    issuer: 'Packt · Coursera',
    dateRange: 'Jul 2026',
    mainItem: { shortName: 'AWS Solutions Architect Associate (SAA-C03) Specialization', date: 'Jul 2026', link: 'https://coursera.org/verify/specialization/288QHZ5FL97M' },
    items: [
      { name: 'AWS Foundations and Core Services', issuer: 'Packt · Coursera', date: 'Jul 2026', link: 'https://coursera.org/verify/9A483W5VDOI8' },
      { name: 'AWS Networking, Compute & IAM Architecture', issuer: 'Packt · Coursera', date: 'Jul 2026', link: 'https://coursera.org/verify/81RY6JCL6ZYV' },
      { name: 'Advanced AWS Deployment, Databases & Optimization', issuer: 'Packt · Coursera', date: 'Jul 2026', link: 'https://coursera.org/verify/LWE7O3C75LUZ' }
    ]
  },
  {
    title: 'IBM RAG and Agentic AI Professional Certificate',
    icon: CERT_ICON,
    collapsible: true,
    issuer: 'IBM',
    dateRange: 'Aug 2026 – Sep 2026',
    mainItem: { shortName: 'IBM RAG and Agentic AI Professional Certificate', date: 'Sep 2026', link: 'https://coursera.org/verify/professional-cert/951YBBZ42OSY' },
    items: [
      { name: 'Develop Generative AI Applications: Get Started', issuer: 'IBM', date: 'Aug 2026', link: 'https://coursera.org/verify/0DCDBI140NPN' },
      { name: 'Build RAG Applications: Get Started', issuer: 'IBM', date: 'Aug 2026', link: 'https://coursera.org/verify/QU4BKSV10SL7' },
      { name: 'Vector Databases for RAG: An Introduction', issuer: 'IBM', date: 'Aug 2026', link: 'https://coursera.org/verify/9BVDOTL3HGGD' },
      { name: 'Advanced RAG with Vector Databases and Retrievers', issuer: 'IBM', date: 'Aug 2026', link: 'https://coursera.org/verify/1L7EGAQ94135' },
      { name: 'Build Multimodal Generative AI Applications', issuer: 'IBM', date: 'Sep 2026', link: 'https://coursera.org/verify/L36TT3J2RALB' },
      { name: 'Fundamentals of Building AI Agents', issuer: 'IBM', date: 'Sep 2026', link: 'https://coursera.org/verify/HEI8XXD4VSOI' },
      { name: 'Agentic AI with LangChain and LangGraph', issuer: 'IBM', date: 'Sep 2026', link: 'https://coursera.org/verify/XH8A43HDLU8L' },
      { name: 'Agentic AI with LangGraph, CrewAI, AutoGen and BeeAI', issuer: 'IBM', date: 'Sep 2026', link: 'https://coursera.org/verify/LXH49VX9HKP3' },
      { name: 'Build AI Agents using MCP', issuer: 'IBM', date: 'Sep 2026', link: 'https://coursera.org/verify/JJCEDZ51YGXF' },
      { name: 'RAG and Agentic AI Capstone Project', issuer: 'IBM', date: 'Sep 2026', link: 'https://coursera.org/verify/L0ERY482CCA4' }
    ]
  },
  {
    title: 'IBM Full-Stack JavaScript Developer Professional Certificate',
    icon: CERT_ICON,
    collapsible: true,
    issuer: 'IBM',
    dateRange: 'In progress · Nov 2026',
    items: [
      { name: 'Introduction to Containers with Docker, Kubernetes & OpenShift', issuer: 'IBM', date: 'Nov 2026', link: 'https://coursera.org/verify/M749VSA5P06S' }
    ]
  },
  {
    title: 'AI Engineering',
    icon: CERT_ICON,
    collapsible: true,
    issuer: 'SmartBridge × Google for Developers',
    dateRange: 'Jul 2025',
    items: [
      { name: 'Artificial Intelligence (Credit Course)', issuer: 'SmartBridge × Google for Developers', date: 'Jul 2025', link: null }
    ]
  },
  {
    title: 'Anthropic Courses',
    icon: COURSE_ICON,
    collapsible: true,
    issuer: 'Anthropic',
    items: [
      { name: 'AI Fluency: Framework & Foundations', issuer: 'Anthropic', date: '2026', status: 'completed', link: 'assets/certificates/anthropic/anthropic-ai-fluency.pdf' },
      { name: 'Introduction to Model Context Protocol', issuer: 'Anthropic', date: 'Feb 2026', status: 'completed', link: 'https://verify.skilljar.com/c/8v2nanvk5wsh' },
      { name: 'Model Context Protocol: Advanced Topics', issuer: 'Anthropic', date: 'Feb 2026', status: 'completed', link: 'https://verify.skilljar.com/c/4xy6huookznu' },
      { name: 'Claude Code in Action', issuer: 'Anthropic', date: 'Feb 2026', status: 'completed', link: 'https://verify.skilljar.com/c/4ae9pz865x6p' },
      { name: 'Introduction to Agent Skills', issuer: 'Anthropic', date: null, status: 'completed', link: null },
      { name: 'Introduction to Subagents', issuer: 'Anthropic', date: null, status: 'completed', link: null },
      { name: 'Building with the Claude API', issuer: 'Anthropic', date: null, status: 'in-progress', link: null }
    ]
  }
];

function renderCertGroupItem(item) {
  const statusTag = item.status
    ? `<span class="cert-group-item-status${item.status === 'in-progress' ? ' in-progress' : ''}">${item.status === 'in-progress' ? 'In Progress' : 'Completed Course'}</span>`
    : '';
  const inner = `
      <span class="cert-group-item-name">${item.name}</span>
      ${statusTag}`;
  if (!item.link) return `<div class="cert-group-item cert-group-item-static">${inner}</div>`;
  const action = /\.pdf$/i.test(item.link) ? 'View PDF' : 'Verify';
  return `<a class="cert-group-item" href="${item.link}" target="_blank" rel="noopener">${inner}<span class="cert-group-item-btn">${action} &#8599;</span></a>`;
}

function groupMetaParts(g) {
  return [g.issuer, g.dateRange].filter(Boolean).join(' &middot; ');
}

function renderCertGroupBlock(g, i) {
  if (g.collapsible) {
    const meta = groupMetaParts(g);
    return `
      <button type="button" class="cert-group-card cert-group-trigger" data-group-index="${i}">
        <span class="cert-group-icon">${g.icon}</span>
        <span class="cert-group-info">
          <span class="cert-group-name">${g.title}</span>
          ${meta ? `<span class="cert-group-count">${meta}</span>` : ''}
        </span>
        <span class="cert-group-arrow">&rarr;</span>
      </button>`;
  }
}

function renderCertGroups() {
  document.getElementById('certGroups').innerHTML = CERT_GROUPS.map((g, i) => `
    <div class="cert-group-block reveal">${renderCertGroupBlock(g, i)}</div>
  `).join('');
  document.querySelectorAll('[data-group-index]').forEach(btn => {
    btn.addEventListener('click', () => openCertModal(Number(btn.dataset.groupIndex)));
  });
  window.dispatchEvent(new Event('content-injected'));
}
renderCertGroups();

/* ---------------- Certification group modal ---------------- */
const certModal = document.getElementById('certModal');

function openCertModal(i) {
  const g = CERT_GROUPS[i];
  certModal.innerHTML = `
    <div class="cert-modal-backdrop"></div>
    <div class="cert-modal-panel" role="dialog" aria-modal="true" aria-label="${g.title}">
      <button type="button" class="cert-modal-close" aria-label="Close">&times;</button>
      <div class="cert-modal-head">
        <span class="cert-group-icon">${g.icon}</span>
        <div>
          <h3 class="cert-modal-title">${g.title}</h3>
          <p class="cert-group-count">
            ${groupMetaParts(g)}
          </p>
        </div>
      </div>
      ${g.mainItem ? `
      <a class="cert-modal-cta" href="${g.mainItem.link}" target="_blank" rel="noopener">
        <span class="cert-modal-cta-text">
          <span class="cert-modal-cta-label">${/\.pdf$/i.test(g.mainItem.link) ? 'Full certificate' : 'Verified credential'}</span>
          <span class="cert-modal-cta-name">${g.mainItem.shortName}</span>
        </span>
        <span class="cert-modal-cta-btn">${/\.pdf$/i.test(g.mainItem.link) ? 'View certificate' : 'Verify'} &#8599;</span>
      </a>
      <p class="cert-modal-sub">Individual courses</p>` : ''}
      <div class="cert-group-list">
        ${g.items.map(renderCertGroupItem).join('')}
      </div>
    </div>`;
  certModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  certModal.querySelector('.cert-modal-backdrop').addEventListener('click', closeCertModal);
  certModal.querySelector('.cert-modal-close').addEventListener('click', closeCertModal);
}

function closeCertModal() {
  certModal.classList.remove('open');
  document.body.style.overflow = '';
  certModal.innerHTML = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && certModal.classList.contains('open')) closeCertModal();
});

document.querySelectorAll('.resume-menu').forEach(menu => {
  const btn = menu.querySelector('.resume-menu-btn');
  const setOpen = open => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', e => {
    e.stopPropagation();
    setOpen(!menu.classList.contains('open'));
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
});


/* AI tools card: pull a tile anywhere; on release it springs back to its slot */
(function aiToolsDrag() {
  const card = document.querySelector('.ai-tools');
  if (!card) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  card.querySelectorAll('.ai-tool').forEach(tile => {
    // ghost slot marks the home position while the tile is away
    const slot = document.createElement('span');
    slot.className = 'ai-slot';
    slot.setAttribute('aria-hidden', 'true');
    card.append(slot);

    let raf = 0, dragging = false, pid = null;
    let x = 0, y = 0, vx = 0, vy = 0;            // displacement from the slot, and velocity (px per frame)
    let px = 0, py = 0, startX = 0, startY = 0;  // pointer start and displacement at grab
    let slot0 = null, lastT = 0, lastX = 0, lastY = 0;

    const render = () => {
      const w = tile.offsetWidth, h = tile.offsetHeight, ox = tile.offsetLeft, oy = tile.offsetTop;
      slot.style.left = ox + 'px'; slot.style.top = oy + 'px';
      slot.style.width = w + 'px'; slot.style.height = h + 'px';
      const dist = Math.hypot(x, y);
      const rot = clamp(vx * 1.1, -22, 22);
      tile.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg) scale(' + (dragging ? 1.08 : 1) + ')';
      slot.style.opacity = dist > 4 ? 1 : 0;
    };

    const finish = () => {
      x = y = vx = vy = 0;
      tile.style.transform = '';
      tile.classList.remove('is-moving');
      slot.style.opacity = 0;
    };

    const spring = () => {
      if (reduce.matches) { finish(); return; }
      const K = 0.12, D = 0.8;
      let t0 = performance.now();
      const step = now => {
        const dt = Math.min(2.5, (now - t0) / 16.667);
        t0 = now;
        vx -= K * x * dt; vy -= K * y * dt;
        const damp = Math.pow(D, dt);
        vx *= damp; vy *= damp;
        x += vx * dt; y += vy * dt;
        render();
        if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.25) { finish(); return; }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    tile.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      cancelAnimationFrame(raf);
      dragging = true; pid = e.pointerId;
      try { tile.setPointerCapture(pid); } catch (err) { /* pointer already gone */ }
      render();
      slot0 = slot.getBoundingClientRect();
      px = e.clientX; py = e.clientY; startX = x; startY = y;
      lastT = performance.now(); lastX = x; lastY = y; vx = vy = 0;
      tile.classList.add('is-moving', 'is-dragging');
      card.classList.add('dragged');
    });

    tile.addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== pid) return;
      // measure against the slot's live position so page scroll / sticky movement is accounted for
      const s = slot.getBoundingClientRect();
      x = startX + (e.clientX - px) - (s.left - slot0.left);
      y = startY + (e.clientY - py) - (s.top - slot0.top);
      const now = performance.now(), dt = Math.max(1, now - lastT);
      vx = clamp(vx * 0.6 + ((x - lastX) / dt * 16.667) * 0.4, -60, 60);
      vy = clamp(vy * 0.6 + ((y - lastY) / dt * 16.667) * 0.4, -60, 60);
      lastT = now; lastX = x; lastY = y;
      render();
    });

    const release = e => {
      if (!dragging || (e && e.pointerId !== pid)) return;
      dragging = false;
      try { tile.releasePointerCapture(pid); } catch (err) { /* already released */ }
      tile.classList.remove('is-dragging');
      spring();
    };
    tile.addEventListener('pointerup', release);
    tile.addEventListener('pointercancel', release);
    tile.addEventListener('lostpointercapture', release);
  });
})();
