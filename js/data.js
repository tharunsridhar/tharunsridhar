/* All content lives here. Counts are derived from these arrays, never typed by hand. */
const DATA = {
  diagrams: {
    inventra: {
      label: 'Inventra architecture: React client to Django and DRF, backed by PostgreSQL and Redis, with a Celery worker and Beat schedule consuming jobs from Redis',
      boxes: [
        { x: 8, y: 90, w: 100, h: 40, lines: ['React client'] },
        { x: 160, y: 75, w: 140, h: 70, lines: ['Django + DRF', 'JWT · RBAC'], hl: true },
        { x: 352, y: 14, w: 110, h: 44, lines: ['PostgreSQL', 'stock ledger'] },
        { x: 352, y: 88, w: 110, h: 44, lines: ['Redis', 'cache + broker'] },
        { x: 352, y: 162, w: 110, h: 44, lines: ['Celery worker', '+ Beat schedule'] }
      ],
      arrows: ['M108 110H158', 'M300 100H326V36H350', 'M300 110H350', 'M407 132V160', 'M462 184H492V36H464']
    },
    trailmark: {
      label: 'Trailmark architecture: authorised sources (repo export, documents, chat, tasks) feed a FastAPI pipeline where an LLM must quote its sources and a second call checks each claim, then a lead reviews and approves, and the incoming member sees a redacted, permission-filtered handover stored in PostgreSQL',
      boxes: [
        { x: 8, y: 70, w: 104, h: 60, lines: ['Sources', 'repo · docs', 'chat · tasks'] },
        { x: 140, y: 60, w: 160, h: 80, lines: ['FastAPI pipeline', 'quote check', 'claim verifier'], hl: true },
        { x: 340, y: 24, w: 150, h: 44, lines: ['Lead review', 'approve + version'] },
        { x: 340, y: 130, w: 150, h: 66, lines: ['PostgreSQL', 'role access', 'redacted view'] }
      ],
      arrows: ['M112 100H138', 'M300 88H320V46H338', 'M300 112H320V163H338']
    },
    fixitbro: {
      label: 'FixItBro architecture: React client to an Express and TypeScript API with JWT cookies and per-provider advisory locks, backed by PostgreSQL where an exclusion constraint rejects overlapping bookings',
      boxes: [
        { x: 8, y: 90, w: 82, h: 40, lines: ['React app'] },
        { x: 130, y: 70, w: 150, h: 80, lines: ['Express + TS', 'JWT · Zod', 'advisory lock'], hl: true },
        { x: 340, y: 24, w: 150, h: 44, lines: ['OpenAPI docs', 'Swagger UI'] },
        { x: 340, y: 130, w: 150, h: 66, lines: ['PostgreSQL', 'EXCLUDE gist', 'no overlaps'] }
      ],
      arrows: [{ d: 'M90 110H128', both: true }, 'M280 95H300V46H338', 'M280 125H300V163H338']
    },
    agentlens: {
      label: 'AgentLens architecture: a LangGraph agent reports through one callback handler into a local SQLite file shown in a React dashboard, and 11 evaluators with a paired bootstrap comparison fail CI on regressions',
      boxes: [
        { x: 8, y: 90, w: 86, h: 40, lines: ['LangGraph', 'agent'] },
        { x: 114, y: 70, w: 176, h: 80, lines: ['Callback handler', 'nodes · LLM · tools', 'latency · tokens · cost'], hl: true },
        { x: 340, y: 24, w: 150, h: 44, lines: ['SQLite + FastAPI', 'React dashboard'] },
        { x: 340, y: 130, w: 150, h: 66, lines: ['11 evaluators', 'paired bootstrap', 'exit 1 on drop'] }
      ],
      arrows: ['M94 110H112', 'M290 95H314V46H338', 'M290 125H314V163H338']
    },
    fixcompass: {
      label: 'FixCompass architecture: a GitHub issue goes to an agent that explores the code as it was before the fix through read-only tools and names up to 5 files, which are scored against the files the real fix changed and against a keyword search baseline',
      boxes: [
        { x: 8, y: 90, w: 86, h: 40, lines: ['GitHub', 'issue'] },
        { x: 114, y: 70, w: 176, h: 80, lines: ['Agent loop', 'read-only code tools', 'code before the fix'], hl: true },
        { x: 340, y: 24, w: 150, h: 44, lines: ['Names up to', '5 files'] },
        { x: 340, y: 130, w: 150, h: 66, lines: ['Scored vs real fix', 'recall at 5', 'BM25 baseline'] }
      ],
      arrows: ['M94 110H112', 'M290 95H314V46H338', 'M290 125H314V163H338']
    },
  },
  projects: [
    {
      title: 'Inventra',
      team: 'Team of 2 · Lead',
      shot: 'assets/projects/inventra.webp',
      alt: 'Inventra dashboard showing product, supplier, user and sales order counts',
      visual: 'inventra',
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
      visual: 'fixitbro',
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
      visual: 'trailmark',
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
      visual: 'agentlens',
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
      visual: 'fixcompass',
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
  ],
  hackerrankBadges: [
    { name: 'Problem Solving', stars: 5 },
    { name: 'Java', stars: 5 },
    { name: 'Python', stars: 5 },
    { name: 'SQL', stars: 5 }
  ],
  leetcode: { totalSolved: '360+', split: '200+ Medium · 65+ Hard' },
  ossContributions: [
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

  ],
  ossFeatured: [
    ['django-guardian/django-guardian', 1030], ['amd/gaia', 6978], ['semantica-agi/semantica', 2265],
    ['chunkhound/chunkhound', 530], ['antiv/mate', 385], ['Cygnux-Labs/Tracekit', 1046]
  ],
  certs: [
    ['IBM RAG and Agentic AI Professional Certificate', 'IBM · Sep 2026', 'https://coursera.org/verify/professional-cert/951YBBZ42OSY'],
    ['Model Context Protocol: Advanced Topics', 'Anthropic · Feb 2026', 'https://verify.skilljar.com/c/4xy6huookznu'],
    ['Introduction to Model Context Protocol', 'Anthropic · Feb 2026', 'https://verify.skilljar.com/c/8v2nanvk5wsh'],
    ['AWS Solutions Architect Associate (SAA-C03) Specialization', 'Packt · Coursera · Jul 2026', 'https://coursera.org/verify/specialization/288QHZ5FL97M'],
    ['Claude Code in Action', 'Anthropic · Feb 2026', 'https://verify.skilljar.com/c/4ae9pz865x6p'],
    ['Artificial Intelligence (credit course)', 'SmartBridge × Google for Developers · Jul 2025', null]
  ]
};

DATA.prCount = DATA.ossContributions.reduce((n, c) => n + c.prs.length, 0);
DATA.repoCount = DATA.ossContributions.length;
