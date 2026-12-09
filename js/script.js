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

    let currentIndex = -1;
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
    const open = navLinks.classList.toggle('open');
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menuToggle.classList.remove('open');
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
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
function archDiagram({ label, boxes, arrows, notes = [] }) {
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
<svg viewBox="0 0 520 220" role="img" aria-label="${label}">
  <defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" style="fill:var(--accent)"/></marker></defs>
  ${rects}
  <g style="stroke:var(--accent);stroke-width:1.6;fill:none">${paths}</g>
  <g style="fill:var(--text);font-family:var(--font-mono);font-size:11px;text-anchor:middle">${texts}${nt}</g>
</svg>`;
}

const INVENTRA_DIAGRAM = archDiagram({
  label: 'Inventra architecture: React client to Django and DRF, backed by PostgreSQL and Redis, with a Celery worker and Beat schedule consuming jobs from Redis',
  boxes: [
    { x: 8, y: 90, w: 100, h: 40, lines: ['React client'] },
    { x: 160, y: 75, w: 140, h: 70, lines: ['Django + DRF', 'JWT · RBAC'], hl: true },
    { x: 352, y: 14, w: 110, h: 44, lines: ['PostgreSQL', 'stock ledger'] },
    { x: 352, y: 88, w: 110, h: 44, lines: ['Redis', 'cache + broker'] },
    { x: 352, y: 162, w: 110, h: 44, lines: ['Celery worker', '+ Beat schedule'] }
  ],
  arrows: ['M108 110H158', 'M300 100H326V36H350', 'M300 110H350', 'M407 132V160', 'M462 184H492V36H464']
});



const TRAILMARK_DIAGRAM = archDiagram({
  label: 'Trailmark architecture: authorised sources (repo export, documents, chat, tasks) feed a FastAPI pipeline where an LLM must quote its sources and a second call checks each claim, then a lead reviews and approves, and the incoming member sees a redacted, permission-filtered handover stored in PostgreSQL',
  boxes: [
    { x: 8, y: 70, w: 104, h: 60, lines: ['Sources', 'repo · docs', 'chat · tasks'] },
    { x: 140, y: 60, w: 160, h: 80, lines: ['FastAPI pipeline', 'quote check', 'claim verifier'], hl: true },
    { x: 340, y: 24, w: 150, h: 44, lines: ['Lead review', 'approve + version'] },
    { x: 340, y: 130, w: 150, h: 66, lines: ['PostgreSQL', 'role access', 'redacted view'] }
  ],
  arrows: ['M112 100H138', 'M300 88H320V46H338', 'M300 112H320V163H338']
});



const MRFIX_DIAGRAM = archDiagram({
  label: 'FixItBro architecture: React client to an Express and TypeScript API with JWT cookies and per-provider advisory locks, backed by PostgreSQL where an exclusion constraint rejects overlapping bookings',
  boxes: [
    { x: 8, y: 90, w: 82, h: 40, lines: ['React app'] },
    { x: 130, y: 70, w: 150, h: 80, lines: ['Express + TS', 'JWT · Zod', 'advisory lock'], hl: true },
    { x: 340, y: 24, w: 150, h: 44, lines: ['OpenAPI docs', 'Swagger UI'] },
    { x: 340, y: 130, w: 150, h: 66, lines: ['PostgreSQL', 'EXCLUDE gist', 'no overlaps'] }
  ],
  arrows: [{ d: 'M90 110H128', both: true }, 'M280 95H300V46H338', 'M280 125H300V163H338']
});

const AGENTLENS_DIAGRAM = archDiagram({
  label: 'AgentLens architecture: a LangGraph agent reports through one callback handler into a local SQLite file shown in a React dashboard, and 11 evaluators with a paired bootstrap comparison fail CI on regressions',
  boxes: [
    { x: 8, y: 90, w: 86, h: 40, lines: ['LangGraph', 'agent'] },
    { x: 114, y: 70, w: 176, h: 80, lines: ['Callback handler', 'nodes · LLM · tools', 'latency · tokens · cost'], hl: true },
    { x: 340, y: 24, w: 150, h: 44, lines: ['SQLite + FastAPI', 'React dashboard'] },
    { x: 340, y: 130, w: 150, h: 66, lines: ['11 evaluators', 'paired bootstrap', 'exit 1 on drop'] }
  ],
  arrows: ['M94 110H112', 'M290 95H314V46H338', 'M290 125H314V163H338']
});

const FIXCOMPASS_DIAGRAM = archDiagram({
  label: 'FixCompass architecture: a GitHub issue goes to an agent that explores the code as it was before the fix through read-only tools and names up to 5 files, which are scored against the files the real fix changed and against a keyword search baseline',
  boxes: [
    { x: 8, y: 90, w: 86, h: 40, lines: ['GitHub', 'issue'] },
    { x: 114, y: 70, w: 176, h: 80, lines: ['Agent loop', 'read-only code tools', 'code before the fix'], hl: true },
    { x: 340, y: 24, w: 150, h: 44, lines: ['Names up to', '5 files'] },
    { x: 340, y: 130, w: 150, h: 66, lines: ['Scored vs real fix', 'recall at 5', 'BM25 baseline'] }
  ],
  arrows: ['M94 110H112', 'M290 95H314V46H338', 'M290 125H314V163H338']
});

const PROJECTS = [
  {
    title: 'Inventra',
    team: 'Team of 2 · Lead',
    shot: 'assets/projects/inventra.webp',
    alt: 'Inventra dashboard showing product, supplier, user and sales order counts',
    visual: INVENTRA_DIAGRAM,
    category: 'Backend',
    subtitle: 'Role-Based Inventory Management System',
    desc: [
      'Problem: concurrent sales silently corrupted stock. Locust runs at 40 users lost 138-195 updates every 20 seconds with zero HTTP errors',
      'Row-level locking brought lost updates to zero; an append-only ledger and idempotent completion block double-applied changes',
      'My part: Django REST API, JWT role-based access, Redis report caching (up to 9 queries down to 1), Celery jobs'
    ],
    tags: ['Django', 'DRF', 'PostgreSQL', 'Redis', 'Celery', 'JWT'],
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/Inventra', icon: 'github' },
      { label: 'Demo Video', href: 'https://github.com/user-attachments/assets/b662dbb1-729b-4d87-910e-d0a41ebe60e7', icon: 'external' }
    ]
  },
  {
    title: 'FixItBro',
    shot: 'assets/projects/fixitbro.webp',
    alt: 'FixItBro booking page rejecting a second booking for an already taken time slot',
    visual: MRFIX_DIAGRAM,
    category: 'Backend',
    subtitle: 'Local Services Booking Platform',
    desc: [
      'Problem: two customers booking the same slot. Prevented by a server recheck, a per-provider advisory lock and a PostgreSQL exclusion constraint',
      '100 simultaneous requests for one slot gave exactly one booking, with zero overlaps across 56 load-test runs',
      'Node.js, Express and TypeScript API with a React front end for three roles; 105 tests, OpenAPI docs, CI'
    ],
    tags: ['Node.js', 'TypeScript', 'Express', 'PostgreSQL', 'Prisma', 'React'],
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/fixitbro', icon: 'github' },
      { label: 'Demo Video', href: 'https://github.com/user-attachments/assets/fbc410c8-279d-4cde-8fc5-e45c4dee3a84', icon: 'external' }
    ]
  },
  {
    title: 'Trailmark',
    team: 'Team of 2 · Lead',
    shot: 'assets/projects/trailmark.webp',
    alt: 'Trailmark review screen listing handover statements, each linked to its source evidence, with source conflicts flagged',
    visual: TRAILMARK_DIAGRAM,
    category: 'AI Engineering',
    subtitle: 'Evidence-Linked Knowledge Handover',
    desc: [
      'Problem: when someone leaves a project, what they knew leaves with them. Trailmark builds a reviewed handover in which every statement links to its source',
      'The LLM must quote a source word for word or the claim is dropped; a second model call verifies it (96.4% of 110 claims matched their source in one synthetic benchmark run)',
      'My part: AI pipeline, FastAPI backend, role-based access and redaction, Docker. 197 backend tests on SQLite and PostgreSQL. Teammate built the frontend'
    ],
    tags: ['FastAPI', 'LLM Pipeline', 'PostgreSQL', 'Next.js', 'Docker', 'pytest'],
    note: 'No sign-up: pick a role on the first screen. First load can take about 45 s (free hosting).',
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/Trailmark', icon: 'github' },
      { label: 'Live Demo', href: 'https://trailmark-seven.vercel.app/', icon: 'external' },
      { label: 'Demo Video', href: 'https://github.com/user-attachments/assets/5552cd44-3b1b-4dc4-938c-a0edf2d2e217', icon: 'external' }
    ]
  },
  {
    title: 'AgentLens',
    shot: 'assets/projects/agentlens.webp',
    alt: 'AgentLens failed run showing why it failed, the input, output and expected values, and the trace',
    visual: AGENTLENS_DIAGRAM,
    category: 'AI Engineering',
    subtitle: 'Tracing and Evaluation for LangGraph Agents',
    desc: [
      'Problem: you cannot tell whether a new version of an agent is worse. AgentLens traces LangGraph runs, scores them with 11 evaluators and fails CI on a regression',
      'On a scripted model it caught 422 of 422 injected faults with 0 false alarms in 298 clean checks; median tracing overhead 0.9-1.2% on 200 ms model calls',
      '353 tests, 96% coverage in CI. Limit: the LLM judge is not yet calibrated against human labels'
    ],
    tags: ['LangGraph', 'FastAPI', 'SQLite', 'React', 'pytest'],
    links: [{ label: 'GitHub', href: 'https://github.com/tharunsridhar/agentlens', icon: 'github' },
      { label: 'Demo Video', href: 'https://github.com/tharunsridhar/agentlens/blob/main/docs/demo/agentlens-demo.mp4', icon: 'external' }
    ]
  },
  {
    title: 'FixCompass',
    shot: 'assets/projects/fixcompass.webp',
    alt: 'FixCompass saved run on a django-guardian issue listing suggested files and a recall score',
    visual: FIXCOMPASS_DIAGRAM,
    category: 'AI Engineering',
    subtitle: 'Names the Files an Issue Is Likely to Touch',
    desc: [
      'Command line agent that reads a GitHub issue and names up to 5 files likely to need changes, using read-only tools on the pre-fix code',
      'Built an evaluation harness that turns merged pull requests into test cases (395 qualifying from amd/gaia) and scores the agent against a BM25 baseline',
      'Current result: level with BM25 on a small sample, so improvement is ongoing. 538 tests, 97% coverage in CI'
    ],
    tags: ['Python', 'LLM Agent', 'Evaluation', 'pytest'],
    links: [
      { label: 'GitHub', href: 'https://github.com/tharunsridhar/fixcompass', icon: 'github' },
      { label: 'Demo Video', href: 'https://github.com/tharunsridhar/fixcompass/releases/download/v0.1.0/fixcompass-open-issue.mp4', icon: 'external' }
    ]
  }
];

const ICONS = {
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-2.14c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.08.78 2.17v3.22c0 .3.21.66.79.55A10.52 10.52 0 0 0 23.5 12c0-6.27-5.23-11.5-11.5-11.5Z"/></svg>',
  external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/></svg>'
};

function roleBadges(p) {
  return p.team ? `<div class="project-roles"><span class="role-badge">${p.team}</span></div>` : '';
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
      ${p.shot ? `<img class="project-shot" src="${p.shot}" alt="${p.alt}" loading="lazy" width="960" height="600">` : ''}
      ${p.visual ? `<details class="project-arch"><summary>Architecture</summary><div class="project-visual">${p.visual}</div></details>` : ''}
      <p class="project-desc" style="font-weight:600;color:var(--text-muted);margin-bottom:0.6rem;flex-grow:0;">${p.subtitle}</p>
      <div class="project-desc">
        <ul>${p.desc.map(d => `<li>${d}</li>`).join('')}</ul>
      </div>
      <div class="project-tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      <div class="project-links">
        ${p.links.map(l => `<a href="${l.href}" target="_blank" rel="noopener">${ICONS[l.icon]}${l.label}</a>`).join('')}
      </div>
      ${p.note ? `<p class="project-note">${p.note}</p>` : ''}
    </article>`;
}

function renderProjects() {
  const order = ['Trailmark', 'AgentLens', 'FixItBro', 'Inventra', 'FixCompass'];
  const rank = t => { const i = order.indexOf(t); return i < 0 ? order.length : i; };
  const sorted = [...PROJECTS].sort((a, b) => rank(a.title) - rank(b.title));
  document.getElementById('projectsGrid').innerHTML = sorted.map(projectCard).join('');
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

const LEETCODE_STATS = { totalSolved: '360+', split: '200+ Medium · 65+ Hard' };

function renderLeetcodeStats(stats) {
  return `
    <div class="leetcode-solved-num">${stats.totalSolved}</div>
    <div class="leetcode-solved-label">Problems Solved</div>
    <div class="leetcode-solved-label">${stats.split}</div>`;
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
        <a class="leetcode-solved-num hr-cert-title" href="https://www.hackerrank.com/certificates/2b5d53044c49" target="_blank" rel="noopener">HackerRank Software Engineer certificate &#8599;</a>      </div>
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
    <button type="button" class="pr-pop-btn" id="prPopBtn">See all ${total} merged pull requests</button>`;
  document.getElementById('prPopBtn').addEventListener('click', () => {
    document.documentElement.classList.add('pr-pop-open');
    dlg.showModal();
  });
}
const OSS_FEATURED = [
  ['django-guardian/django-guardian', 1030], ['amd/gaia', 6978], ['semantica-agi/semantica', 2265],
  ['chunkhound/chunkhound', 530], ['antiv/mate', 385], ['Cygnux-Labs/Tracekit', 1046]
];

function renderOssFeatured() {
  const items = OSS_FEATURED.map(([repo, n]) => {
    const pr = OSS_CONTRIBUTIONS.find(c => c.repo === repo).prs.find(p => p.number === n);
    return `<li class="oss-row"><a href="${pr.url}" target="_blank" rel="noopener">
      <span class="oss-repo">${repo}</span><span class="oss-title">${pr.title}</span><span class="oss-num">#${n}</span></a></li>`;
  }).join('');
  document.getElementById('ossStats').innerHTML = `<ul class="oss-list">${items}</ul>`;
}

function renderHeroProof() {
  const total = OSS_CONTRIBUTIONS.reduce((n, c) => n + c.prs.length, 0);
  const star = '&#9733;';
  const proof = [
    [total, 'merged PRs', '#open-source'],
    ['5' + star, 'HackerRank', 'https://www.hackerrank.com/profile/tharunsridhar'],
    ['360+', 'LeetCode', 'https://leetcode.com/u/Tharunsridhar/']
  ];
  document.getElementById('heroProof').innerHTML = proof.map(([n, l, h]) =>
    `<a class="proof-item" href="${h}"${h[0] === '#' ? '' : ' target="_blank" rel="noopener"'}><strong>${n}</strong><span>${l}</span></a>`).join('');
}

function renderOssContributions() {
  renderOssFeatured();
  renderHeroProof();
  renderPrPopup();
  window.dispatchEvent(new Event('content-injected'));
}
renderOssContributions();

/* ============================================================
   Certification, course, and credential data
   ============================================================ */
const CERT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
const COURSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5"/></svg>';

const CERTS = [
  ['IBM RAG and Agentic AI Professional Certificate', 'IBM · Sep 2026', 'https://coursera.org/verify/professional-cert/951YBBZ42OSY'],
  ['Model Context Protocol: Advanced Topics', 'Anthropic · Feb 2026', 'https://verify.skilljar.com/c/4xy6huookznu'],
  ['Introduction to Model Context Protocol', 'Anthropic · Feb 2026', 'https://verify.skilljar.com/c/8v2nanvk5wsh'],
  ['AWS Solutions Architect Associate (SAA-C03) Specialization', 'Packt · Coursera · Jul 2026', 'https://coursera.org/verify/specialization/288QHZ5FL97M'],
  ['Claude Code in Action', 'Anthropic · Feb 2026', 'https://verify.skilljar.com/c/4ae9pz865x6p'],
  ['Artificial Intelligence (credit course)', 'SmartBridge × Google for Developers · Jul 2025', null]
];
document.getElementById('certGroups').innerHTML = `<ul class="cert-list reveal">${CERTS.map(([n, m, u]) =>
  `<li><div><strong>${n}</strong><br><span>${m}</span></div>${u ? `<a href="${u}" target="_blank" rel="noopener">Verify &#8599;</a>` : ''}</li>`).join('')}</ul>`;
window.dispatchEvent(new Event('content-injected'));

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
