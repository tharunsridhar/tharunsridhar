/* ============================================================
   Architecture section: one detailed, code-checked diagram per project.
   Every box and arrow below was checked against the project's own code,
   README or docs (the `source` line says which). Edit here, not in the SVG.
   Coordinates are in a 940-wide canvas; pts are the points of each arrow.
   ============================================================ */
(function () {
  const W = 940;

  const ARCH = [
    {
      id: 'trailmark', title: 'Trailmark', h: 700,
      tagline: 'Evidence-linked handover pipeline: the model proposes, code and a second call check, a lead approves, and access rules decide who sees what',
      groups: [{ x: 400, y: 8, w: 200, h: 625, label: 'app/pipeline/' }],
      nodes: [
        { x: 20, y: 30, w: 150, h: 110, lines: ['Next.js 14', 'Vercel', 'Lead · Leaver', 'Incoming', 'cookie login'], kind: 'client' },
        { x: 20, y: 200, w: 150, h: 100, lines: ['Authorised sources', 'repo export · docs', 'chat · tasks', '5 MB each at most'], kind: 'client' },
        { x: 190, y: 30, w: 165, h: 90, lines: ['Auth + role', 'argon2 hashes', 'signed cookie', 'role per handover'] },
        { x: 190, y: 200, w: 165, h: 100, lines: ['Importers', 'pieces + locator', 'allowed_roles copy'] },
        { x: 410, y: 30, w: 180, h: 60, lines: ['runner.py', 'background task'], core: true },
        { x: 410, y: 112, w: 180, h: 60, lines: ['1 Extract', 'all pieces · temp 0'], core: true },
        { x: 410, y: 194, w: 180, h: 80, lines: ['2 Top-up requests', 'uncited sources', 'docs · records · leaver'], core: true },
        { x: 410, y: 296, w: 180, h: 60, lines: ['3 Evidence check', 'quote must be in piece'], core: true },
        { x: 410, y: 378, w: 180, h: 60, lines: ['4 Verifier call', 'supported only'], core: true },
        { x: 410, y: 460, w: 180, h: 70, lines: ['5 Rules in code', 'conflicts · unowned', 'unexplained commits'], core: true },
        { x: 410, y: 552, w: 180, h: 60, lines: ['6 Limit questions', 'at most nine'], core: true },
        { x: 680, y: 20, w: 230, h: 80, lines: ['fallback.py', 'saved: last good run', 'basic: fields only'] },
        { x: 680, y: 130, w: 230, h: 100, lines: ['LLM client (llm.py)', 'Gemini · Groq · Anthropic', '2 tries per model', 'optional second model'], kind: 'ext' },
        { x: 680, y: 300, w: 230, h: 170, lines: ['PostgreSQL / SQLite', 'users · handovers', 'memberships', 'sources · source_pieces', 'statements · versions', 'questions · answers', 'receipts · analysis_runs'], kind: 'data' },
        { x: 680, y: 500, w: 230, h: 70, lines: ['Lead review', 'edit · reject · resolve', 'approve = read-only'] },
        { x: 680, y: 600, w: 230, h: 80, lines: ['Incoming view', 'approved only', 'role-filtered · redacted'], core: true }
      ],
      edges: [
        { pts: [[170, 85], [190, 85]], n: 1, both: true },
        { pts: [[170, 250], [190, 250]], n: 2 },
        { pts: [[355, 250], [380, 250], [380, 60], [410, 60]], n: 3, label: 'pieces' },
        { pts: [[500, 90], [500, 112]] },
        { pts: [[500, 172], [500, 194]] },
        { pts: [[500, 274], [500, 296]], n: 5 },
        { pts: [[500, 356], [500, 378]] },
        { pts: [[500, 438], [500, 460]], n: 7 },
        { pts: [[500, 530], [500, 552]] },
        { pts: [[590, 147], [680, 147]], n: 4, label: 'all pieces' },
        { pts: [[590, 235], [640, 235], [640, 170], [680, 170]], n: 4 },
        { pts: [[590, 410], [655, 410], [655, 200], [680, 200]], n: 6, label: 'claim + quotes' },
        { pts: [[590, 60], [680, 60]], n: 10, dashed: true, label: 'if AI fails' },
        { pts: [[590, 582], [630, 582], [630, 440], [680, 440]], n: 8, label: 'drafts' },
        { pts: [[795, 470], [795, 500]], n: 8, both: true },
        { pts: [[795, 570], [795, 600]], n: 9 },
        { pts: [[680, 650], [10, 650], [10, 85], [20, 85]], n: 9, dashed: true, label: 'approved, redacted view' }
      ],
      steps: [
        'The Next.js app only talks to the backend. Login sets a signed HTTP-only cookie (argon2 password hashes). deps.py loads the user and their membership: roles belong to one handover. No token is 401; not a member, or the wrong role, is 403.',
        'The lead uploads a source (5 MB at most) and picks which roles may see it. The importer splits it into pieces; each keeps a locator ("commit a3f9c21", "chat message 14") and a copy of the source’s allowed roles.',
        'POST /handovers/{id}/analyze starts a background run. Pieces are sorted by id, so the same sources always reach the model in the same order.',
        'Extract: all pieces go to the model in one request at temperature 0. It must return statements and gaps, each citing piece ids with a word-for-word quote. Top-up requests then re-ask for sources nothing cited, document paragraphs nothing cites, and commits, pull requests, issues and tasks nothing cites. The leaver’s own chat gets a separate request, and a thin result is repeated once.',
        'Evidence check, in code: a quote that is not in the cited piece throws the claim away, and a statement left with no valid evidence is dropped.',
        'Verifier: a second call sees only the claim and its quotes and answers supported, partly_supported or not_supported. Only "supported" becomes verified, so the model never grades its own work.',
        'Rules in code decide what the sources alone can settle: routine commits are dropped, conflicts are detected for three fixed topics, unowned tasks become gaps, claims resting only on the leaver’s own words become unverified, and important commits nothing explains become gaps.',
        'At most nine questions are kept. Drafts are stored with their sources. The lead edits, rejects, resolves a conflict (a reason is required) or accepts a gap, each change a new version. Approve is blocked while a conflict is open and makes the handover read-only.',
        'The incoming member gets only approved statements, and only those whose every source piece their role may see (access.py). Text and quotes are masked for secrets, emails and phone numbers (redact.py). The lead’s preview runs the same code.',
        'If the model fails after retries (two tries per model, optional second model), the run loads the last good result (mode saved) or builds a listing from structured fields only (mode basic). The run records its mode, and a run lost to a restart is treated as failed after 10 minutes.'
      ],
      decisions: [
        ['Quote check in code plus a separate verifier', 'A made-up quote is caught without trusting the model, and checking support in its own call avoids the model grading its own work.'],
        ['Derived statements inherit source access', 'A generated summary can leak restricted content without copying it, so it is hidden unless every source behind it is visible.'],
        ['Extra requests, not a bigger prompt', 'A long input makes models skip whole sources, so what nothing cites is re-asked on its own and failures keep the first results.'],
        ['Rules in code for what sources can settle', 'Conflicts, ownership and unexplained commits do not depend on what the model said, so they cannot vary from run to run.'],
        ['Three run modes: ai, saved, basic', 'A failed model never blocks a handover and never invents anything.']
      ],
      source: 'docs/ARCHITECTURE.md, backend/app/pipeline/analyze.py, rules.py, runner.py, app/access.py, app/redact.py'
    },

    {
      id: 'inventra', title: 'Inventra', h: 400,
      tagline: 'Role-based inventory API with an append-only stock ledger, Redis cache and Celery background jobs',
      groups: [{ x: 172, y: 60, w: 438, h: 235, label: 'Django 5 + DRF' }],
      nodes: [
        { x: 20, y: 140, w: 130, h: 80, lines: ['Client', 'curl · Postman', 'Browsable API', '/admin'], kind: 'client' },
        { x: 190, y: 90, w: 200, h: 130, lines: ['Request pipeline', 'Request-ID · CORS', 'SimpleJWT auth', 'Admin/Manager/Employee', 'Scoped rate throttle'], core: true },
        { x: 430, y: 140, w: 160, h: 80, lines: ['ViewSets', 'accounts · catalog', 'inventory · reports', 'notifications'] },
        { x: 700, y: 30, w: 200, h: 80, lines: ['PostgreSQL 16', 'stock ledger', 'SELECT … FOR UPDATE'], kind: 'data' },
        { x: 700, y: 160, w: 200, h: 80, lines: ['Redis', 'db0 cache · db1 broker', 'db2 results'], kind: 'data' },
        { x: 700, y: 290, w: 200, h: 80, lines: ['Celery worker + Beat', 'invoices · low-stock sweep', 'nightly reconciliation'] }
      ],
      edges: [
        { pts: [[150, 180], [190, 180]], n: 1 },
        { pts: [[390, 180], [430, 180]], n: 2 },
        { pts: [[590, 155], [645, 155], [645, 70], [700, 70]], n: 3 },
        { pts: [[590, 200], [700, 200]], n: 4, both: true },
        { pts: [[800, 240], [800, 290]], n: 5 },
        { pts: [[900, 330], [922, 330], [922, 70], [900, 70]], n: 6 }
      ],
      steps: [
        'A request gets a request ID and passes CORS, then SimpleJWT checks the access token. Refresh tokens are blacklisted in the database.',
        'A role permission class (Admin, Manager, Employee) and a per-scope rate throttle run before the view does anything.',
        'Stock changes run SELECT … FOR UPDATE inside a transaction and append to the stock ledger, so two concurrent sales cannot lose an update.',
        'Report and dashboard reads go through a Redis cache. Each namespace has one version counter, so a stock change invalidates all of its keys with a single increment.',
        'Invoice generation is queued on Redis (broker) for the Celery worker.',
        'The worker writes to PostgreSQL. Beat runs the low-stock sweep and the ledger reconciliation from CELERY_BEAT_SCHEDULE.'
      ],
      decisions: [
        ['Row-level locks on stock mutations', 'Locust load tests found lost updates without them; with SELECT … FOR UPDATE the stock always matches the ledger.'],
        ['Version-counter cache invalidation', 'Deleting every cached key on each write does not scale. One integer per namespace makes old keys unreachable at once (docs/v2/adr).'],
        ['One Redis, three logical databases', 'Cache, broker and results are kept apart so flushing one never wipes another.']
      ],
      source: 'README.md (architecture), apps/core/cache.py, docs/v2/adr, config/celery.py'
    },

    {
      id: 'fixitbro', title: 'FixItBro', h: 600,
      tagline: 'Booking API where the database, not application code, is the final authority on double-booking',
      groups: [{ x: 180, y: 10, w: 470, h: 565, label: 'Express + TypeScript (server/src)' }],
      nodes: [
        { x: 20, y: 60, w: 140, h: 110, lines: ['React client', 'Browse · Customer', 'Provider · Admin', 'cookie JWT'], kind: 'client' },
        { x: 190, y: 30, w: 170, h: 150, lines: ['Middleware', 'helmet · CORS', 'JSON limit 100 kB', 'cookieParser', 'dailyBudget guard', 'login/register limiter', 'JWT + role check'], core: true },
        { x: 190, y: 215, w: 170, h: 110, lines: ['Routers + Zod', 'public · auth', 'provider · bookings', 'notifications · admin'] },
        { x: 190, y: 450, w: 170, h: 70, lines: ['OpenAPI docs', '/api/docs · Swagger'] },
        { x: 400, y: 20, w: 230, h: 200, lines: ['createBooking', '1 replay via Idempotency-Key', '2 horizon + taken check', '3 expireStale + capacity', '4 recompute free slots', '5 keyed queue per slot', '6 tx: advisory lock', '7 re-check · INSERT', '  history + notifications', 'retry on deadlock (4x)'], core: true },
        { x: 400, y: 245, w: 230, h: 70, lines: ['availableSlots', 'hours · days off', 'minus blocking bookings'] },
        { x: 400, y: 345, w: 230, h: 110, lines: ['transitionBooking', 'stateMachine.checkTransition', 'actor + cutoff rules', 'UPDATE … WHERE status = old', 'history + notify, one tx'], core: true },
        { x: 400, y: 490, w: 230, h: 60, lines: ['Background timers', 'expiry reads + 60 s · cleanup'] },
        { x: 680, y: 30, w: 230, h: 230, lines: ['PostgreSQL (Prisma)', 'User · ProviderProfile', 'Service · ServiceArea', 'AvailabilityRule/Exception', 'Booking', 'BookingStatusHistory', 'Review · Report · AuditLog', 'Notification', 'booking_no_overlap', 'EXCLUDE USING gist', 'unique(customer, idemKey)'], kind: 'data' }
      ],
      edges: [
        { pts: [[160, 105], [190, 105]], n: 1, both: true },
        { pts: [[275, 180], [275, 215]], n: 2 },
        { pts: [[360, 230], [380, 230], [380, 120], [400, 120]], n: 3 },
        { pts: [[515, 220], [515, 245]], n: 4, both: true },
        { pts: [[630, 100], [680, 100]], n: 5, label: 'INSERT' },
        { pts: [[630, 150], [680, 150]], n: 6 },
        { pts: [[630, 280], [650, 280], [650, 225], [680, 225]], n: 4, label: 'reads' },
        { pts: [[360, 300], [380, 300], [380, 400], [400, 400]], n: 7, label: 'PATCH status' },
        { pts: [[630, 400], [670, 400], [670, 250], [680, 250]], n: 7 },
        { pts: [[630, 520], [800, 520], [800, 260]], n: 8, dashed: true },
        { pts: [[275, 325], [275, 450]], n: 9, dashed: true }
      ],
      steps: [
        'The React client calls /api with a cookie JWT. helmet, CORS, a 100 kB JSON limit and cookie parsing run first. A daily demo budget guards every /api call, and login and register have their own rate limiter.',
        'Routers (public, auth, provider, bookings, notifications, admin) check the JWT and role, and validate input with Zod, before any service runs.',
        'POST /bookings calls createBooking. It first looks for a replay by Idempotency-Key, then rejects past times and times beyond the booking horizon, runs a quick "is that start time taken" query, expires stale pending requests and checks demo capacity.',
        'The server recomputes the free slots (working hours and days off, minus bookings that still block) for the exact start time. The client’s list is never trusted. Requests for the same service and start time first wait in line inside the process.',
        'Inside one transaction it takes pg_advisory_xact_lock for the provider, re-checks the slots under the lock, then writes the booking, a status-history row and notifications for both parties. Everything commits together or not at all.',
        'The real guard is PostgreSQL: the booking_no_overlap exclusion constraint rejects overlapping blocking bookings (error 23P01, returned as 409 SLOT_TAKEN). A unique (customerId, idempotencyKey) lets a retry return the original booking. Deadlocks are retried up to four times.',
        'Status changes go through transitionBooking. A pure state machine says which actor may do accept, decline, cancel, start, complete or expire (customers face a cancellation cutoff). The write is UPDATE … WHERE status = old, so a stale request updates zero rows and returns 409 STALE_STATUS.',
        'A pending request blocks its slot so two customers cannot both wait on it. It expires after a TTL (default 24 hours) on reads and every 60 seconds, and old demo data is cleaned up.',
        'OpenAPI docs are served at /api/docs.'
      ],
      decisions: [
        ['Three layers, one authority', 'App check, in-process queue and advisory lock give fast, clean errors. Only the exclusion constraint is atomic across processes and servers.'],
        ['Half-open time ranges', '10:00 to 11:00 and 11:00 to 12:00 can sit back to back. Declined, cancelled, expired and completed bookings fall outside the constraint and free the slot.'],
        ['Compare-and-set instead of read-then-write', 'Two actors racing on one booking cannot both win: the loser updates zero rows.'],
        ['Verified by tests', '8 simultaneous requests for one slot give exactly one 201 and seven 409, and overlapping rows inserted straight through Prisma are rejected by the database too.']
      ],
      source: 'docs/concurrency.md, server/prisma/schema.prisma, server/src/app.ts, services/bookingService.ts, lib/stateMachine.ts'
    },

    {
      id: 'finvoro', title: 'Finvoro', h: 560,
      tagline: 'Versioned finance API: every row is owned by a user, balances are computed on demand, and the database backs up the validation',
      groups: [{ x: 190, y: 10, w: 470, h: 520, label: 'Django 5 + DRF' }],
      nodes: [
        { x: 20, y: 40, w: 150, h: 110, lines: ['Browser', 'HTML templates', 'vanilla JS', 'Bearer JWT'], kind: 'client' },
        { x: 210, y: 40, w: 180, h: 130, lines: ['URL router', '/api/v1/…', 'JWT (simplejwt)', 'IsAuthenticated', 'pagination · filters'], core: true },
        { x: 210, y: 200, w: 180, h: 90, lines: ['users app', 'register · login', 'refresh · me'] },
        { x: 210, y: 430, w: 180, h: 80, lines: ['drf-spectacular', 'schema · Swagger', 'ReDoc'] },
        { x: 430, y: 40, w: 210, h: 120, lines: ['ViewSets', 'Account · Category', 'Transaction · Budget', 'filter(user=request.user)', 'select_related'], core: true },
        { x: 430, y: 190, w: 210, h: 80, lines: ['Serializers', 'amount > 0 · month 1-12', 'category type = txn type'] },
        { x: 430, y: 310, w: 210, h: 130, lines: ['Reports (read-only)', 'summary · monthly', 'categories · accounts', 'Sum + Q aggregates', 'with_balance(): 1 query'], core: true },
        { x: 700, y: 40, w: 220, h: 400, lines: ['PostgreSQL', 'users', 'accounts', 'categories', 'transactions', 'budgets', '', 'Constraints', 'unique account name / user', 'amount > 0 (txn, budget)', 'unique budget / cat / month', 'month between 1 and 12', 'category PROTECT on delete', 'index (user, date)', 'index (user, type)'], kind: 'data' }
      ],
      edges: [
        { pts: [[170, 95], [210, 95]], n: 1, both: true, label: 'JWT' },
        { pts: [[300, 170], [300, 200]], n: 1 },
        { pts: [[390, 80], [430, 80]], n: 2 },
        { pts: [[535, 160], [535, 190]], n: 3, both: true },
        { pts: [[640, 230], [700, 230]], n: 4, label: 'ORM writes' },
        { pts: [[390, 150], [410, 150], [410, 360], [430, 360]], n: 5 },
        { pts: [[640, 380], [700, 380]], n: 6, label: 'aggregates' },
        { pts: [[210, 140], [200, 140], [200, 470], [210, 470]], n: 7, dashed: true }
      ],
      steps: [
        'The templates call a versioned /api/v1/ API with a Bearer token. The users app registers, logs in and refreshes tokens (simplejwt). Every other route requires IsAuthenticated.',
        'The router sends accounts, categories, transactions and budgets to ModelViewSets, with pagination (20 per page), django-filter (category, account, type, date range) and ordering.',
        'get_queryset filters on request.user and uses select_related, so a user can only ever list, read, change or delete their own rows.',
        'Serializers validate first: amount above zero, month 1 to 12, and the category type must match the transaction type. Database constraints are the second line: a unique account name per user, CHECK amount > 0, one budget per category per month, and categories PROTECTed from deletion while used.',
        'Reports are read-only APIViews, each scoped to the user: summary (total balance, month income and expenses, last five transactions), monthly, by category and by account.',
        'Balances are never stored. AccountQuerySet.with_balance() annotates income and expense totals in a single query instead of one per account, and a performance test guards that.',
        'drf-spectacular generates the OpenAPI schema, Swagger UI and ReDoc from the code.'
      ],
      decisions: [
        ['Ownership in the queryset', 'Filtering by request.user inside each view means a forgotten check returns nothing, not someone else’s data.'],
        ['Computed, not stored, balances', 'Balance is initial balance plus income minus expenses on demand, so it can never drift from its transactions.'],
        ['Validation and constraints both', 'The serializer gives a clear error; the CHECK and unique constraints still hold if something bypasses the API, such as the admin or a shell.'],
        ['One query for all balances', 'Annotating the queryset removes the N+1 of aggregating per account.']
      ],
      source: 'README.md, config/urls.py, apps/*/models.py, apps/accounts/models.py (with_balance), apps/reports/views.py'
    },

    {
      id: 'agentlens', title: 'AgentLens', h: 640,
      tagline: 'Traces LangGraph agents into one SQLite file, scores runs with evaluators, and fails CI when a change is measurably worse',
      groups: [
        { x: 200, y: 8, w: 490, h: 270, label: 'Tracing (src/agentlens/handler.py, writer.py)' },
        { x: 200, y: 345, w: 490, h: 250, label: 'Evaluation (runner.py, evaluators/, compare.py)' }
      ],
      nodes: [
        { x: 20, y: 40, w: 150, h: 70, lines: ['Your LangGraph', 'agent / graph'], kind: 'client' },
        { x: 215, y: 30, w: 210, h: 130, lines: ['AgentLensHandler', 'run_id → span tree', 'llm · tool · retriever', 'latency · tokens · cost', 'secrets cut before store', 'never raises'], core: true },
        { x: 470, y: 30, w: 205, h: 100, lines: ['SqliteWriter', 'standalone handler', 'bounded queue · batches', 'drops oldest, counted'] },
        { x: 470, y: 150, w: 205, h: 100, lines: ['_Recorder (eval)', 'spans held in memory', 'one transaction per run'] },
        { x: 20, y: 470, w: 150, h: 70, lines: ['Dataset', 'JSONL · hashed'], kind: 'client' },
        { x: 215, y: 365, w: 210, h: 150, lines: ['agentlens run', 'asyncio · concurrency 4', 'timeout 120 s per try', 'retry transient errors', 'trials per case', 'logs config · git sha'], core: true },
        { x: 470, y: 365, w: 205, h: 140, lines: ['Evaluators → 0 to 1', 'ExactMatch · Regex', 'JsonSchema · Contains', 'ToolCalled · Trajectory', 'step · latency · cost', 'function · LLM judge'], core: true },
        { x: 470, y: 530, w: 205, h: 55, lines: ['Judge model', 'AGENTLENS_JUDGE_MODEL'], kind: 'ext' },
        { x: 725, y: 20, w: 195, h: 60, lines: ['React dashboard', 'traces · experiments'] },
        { x: 725, y: 105, w: 195, h: 90, lines: ['FastAPI (GET only)', '127.0.0.1 · CSP', 'local host names only'] },
        { x: 725, y: 225, w: 195, h: 130, lines: ['SQLite', 'experiment', 'case_result', 'span (tree)', 'evaluation', 'upsert by id'], kind: 'data' },
        { x: 725, y: 385, w: 195, h: 110, lines: ['agentlens compare', 'paired by case', '95% bootstrap CI', '2000 resamples · seed'], core: true },
        { x: 725, y: 525, w: 195, h: 80, lines: ['CI gate', 'exit 1 on regression', 'agent-eval.yml'], core: true }
      ],
      edges: [
        { pts: [[170, 75], [215, 75]], n: 1 },
        { pts: [[425, 70], [470, 70]], n: 2 },
        { pts: [[425, 140], [445, 140], [445, 200], [470, 200]], n: 3 },
        { pts: [[675, 80], [700, 80], [700, 260], [725, 260]], n: 4 },
        { pts: [[675, 210], [690, 210], [690, 300], [725, 300]], n: 4 },
        { pts: [[820, 225], [820, 195]], n: 5 },
        { pts: [[820, 105], [820, 80]], n: 5 },
        { pts: [[170, 505], [190, 505], [190, 480], [215, 480]], n: 6 },
        { pts: [[215, 400], [95, 400], [95, 110]], n: 7, both: true, label: 'invoke per case' },
        { pts: [[425, 385], [455, 385], [455, 235], [470, 235]], n: 8, label: 'spans + output' },
        { pts: [[425, 450], [470, 450]], n: 9 },
        { pts: [[675, 440], [700, 440], [700, 335], [725, 335]], n: 9, label: 'scores' },
        { pts: [[575, 505], [575, 530]], n: 9, both: true },
        { pts: [[822, 355], [822, 385]], n: 10 },
        { pts: [[822, 495], [822, 525]], n: 11 }
      ],
      steps: [
        'One callback handler plugs into the LangGraph agent through LangChain callbacks, with no monkey patching. The span tree comes from run_id and parent_run_id. Each node, model call, tool call and retriever call becomes a span with latency, tokens and cost. Secrets are removed before truncation, unknown prices give no cost (never zero), and every callback is guarded so tracing never raises into the agent.',
        'A standalone handler writes through SqliteWriter: a bounded queue, written in batches. When the queue is full the oldest span is dropped and counted.',
        'During an experiment the runner uses a different path: spans are collected in memory by a recorder and each run is saved in one transaction, so none is lost to a queue limit.',
        'Everything ends up in one local SQLite file through SQLAlchemy: experiment, case_result, span and evaluation tables, with spans upserted by id.',
        'A read-only FastAPI app (GET routes only, bound to 127.0.0.1, local host names only, with a content security policy) serves the React dashboard. Model output is always rendered as text, and large traces start collapsed.',
        'agentlens run loads a JSONL dataset and records its hash, so two experiments can be checked to use the same cases.',
        'The runner invokes the agent for each case and trial, four at a time, with a 120 second timeout per attempt. Only transient errors (network, rate limits, server errors) are retried, with a doubling delay. The experiment records its config, git sha and library versions.',
        'The run’s spans and output are handed back to the recorder and stored with the case result.',
        'Evaluators score each run between 0 and 1: deterministic, trajectory, budget, function and LLM judge. The judge model has no default and a missing value stops the run before any case. An unusable judge reply is retried once, then recorded as an error, never scored 0.',
        'agentlens compare pairs two experiments by case and bootstraps a 95% interval from 2000 resamples with a fixed seed. An evaluator regresses when the mean drop is above the tolerance and the whole interval is below zero. A case whose runs all failed counts as 0, and with fewer than 10 common cases the interval is not used and a warning says so.',
        'The command exits 1 on a gated regression, optionally also when too many cases regressed. The sample agent-eval.yml workflow runs baseline and candidate in one job, then the gate, to block a pull request that makes the agent worse.'
      ],
      decisions: [
        ['SDK writes, API only reads', 'No ingest endpoint, keys or accounts for a single-user tool, and the dashboard cannot change the data.'],
        ['Two write paths on purpose', 'Live tracing favours never blocking the agent (drop oldest, count it). Evaluation favours completeness (in memory, one transaction).'],
        ['Statistics before a verdict', 'Paired bootstrap on per-case deltas, and a crashing candidate cannot pass the gate because failed cases score 0.'],
        ['Failed work is never scored 0 by a judge', 'A broken judge cannot look like a bad agent.']
      ],
      source: 'README.md, docs/decisions.md, src/agentlens/{handler,writer,runner,compare,db}.py, evaluators/, .github/workflows/agent-eval.yml'
    },

    {
      id: 'fixcompass', title: 'FixCompass', h: 670,
      tagline: 'Builds test cases from real merged pull requests, lets an agent explore pre-fix code, scores it against a baseline, and learns rules only if they generalise',
      groups: [
        { x: 10, y: 8, w: 920, h: 150, label: 'Data preparation (importer/)' }
      ],
      nodes: [
        { x: 20, y: 30, w: 140, h: 90, lines: ['GitHub', 'GraphQL API', 'merged PRs'], kind: 'ext' },
        { x: 190, y: 30, w: 150, h: 100, lines: ['fetch', 'paged queries', 'rate-limit waits', 'pages saved'] },
        { x: 370, y: 30, w: 215, h: 110, lines: ['filter', 'closes exactly one issue', 'answer files 1 to max', 'issue never names a file', 'issue not edited after PR'] },
        { x: 610, y: 30, w: 140, h: 90, lines: ['split', 'by date', 'learn · validate', 'test'] },
        { x: 775, y: 30, w: 140, h: 100, lines: ['cases.jsonl', 'issue text', 'base commit', 'answer files'], kind: 'data' },
        { x: 20, y: 205, w: 150, h: 110, lines: ['RuleStore', 'versioned sets', 'rules per repo'], kind: 'data' },
        { x: 210, y: 195, w: 190, h: 150, lines: ['Agent loop', 'loop.py', 'max 12 steps', 'trims old results', 'last step: submit only', 'prompts.py + rules'], core: true },
        { x: 440, y: 195, w: 200, h: 100, lines: ['LLM (llm.py)', 'Anthropic · OpenAI API', 'JSON mode · fake', 'cache · retries · usage'], kind: 'ext' },
        { x: 440, y: 315, w: 200, h: 140, lines: ['Read-only tools', 'search_code · list_dir', 'read_file', 'file_history', 'submit (up to 5)', 'sha + path validated'], core: true },
        { x: 680, y: 315, w: 235, h: 90, lines: ['Local git clone', 'code at the base commit', '(before the fix)'], kind: 'data' },
        { x: 20, y: 385, w: 150, h: 120, lines: ['Learner', 'propose a rule', 'from a learn miss', 'gate on validate', 'keep if gains beat', 'losses by 2'] },
        { x: 210, y: 505, w: 190, h: 100, lines: ['score.py', 'recall at 5', 'tests · docs · locks', 'never count'], core: true },
        { x: 440, y: 505, w: 200, h: 100, lines: ['BM25 baseline', 'bm25.py · keyword.py', 'same cases, same k'] },
        { x: 680, y: 505, w: 235, h: 100, lines: ['Run results', 'runs/<id>/ per case', 'summary table', 'resume if settings match'], kind: 'data' }
      ],
      edges: [
        { pts: [[160, 75], [190, 75]], n: 1 },
        { pts: [[340, 75], [370, 75]], n: 1 },
        { pts: [[585, 75], [610, 75]], n: 2 },
        { pts: [[750, 75], [775, 75]], n: 2 },
        { pts: [[845, 130], [845, 175], [305, 175], [305, 195]], n: 3, label: 'issue + base commit' },
        { pts: [[170, 265], [210, 265]], n: 4, label: 'rules' },
        { pts: [[400, 245], [440, 245]], n: 5, both: true },
        { pts: [[400, 335], [440, 335]], n: 6, both: true },
        { pts: [[640, 360], [680, 360]], n: 7 },
        { pts: [[305, 345], [305, 505]], n: 8, label: '≤ 5 files' },
        { pts: [[640, 555], [680, 555]], n: 10 },
        { pts: [[800, 405], [800, 480], [540, 480], [540, 505]], n: 9, label: 'same snapshot' },
        { pts: [[400, 595], [420, 595], [420, 625], [800, 625], [800, 605]], n: 10, label: 'scores per case' },
        { pts: [[95, 385], [95, 315]], n: 11, dashed: true },
        { pts: [[210, 560], [95, 560], [95, 505]], n: 11, dashed: true, label: 'misses' }
      ],
      steps: [
        'fetch pulls merged pull requests through GitHub’s GraphQL API, page by page, waits out rate limits, and saves each page so a rerun resumes.',
        'filter keeps a pull request only if it closes exactly one issue, its full file list was read, and its base commit is known. Test files, documents, lock files and built files are never answer files, and between one and the maximum answer files must remain. The issue must not name an answer file and must not have been edited after the pull request opened. Every rejection is counted by reason. split then assigns the oldest cases to learn, the next to validate and the newest to test.',
        'A case is the issue text, the base commit and the answer files. The agent never sees the answer or any later code.',
        'Rules the learner kept for that repository are added to the system prompt (versioned rule sets).',
        'The agent loop asks the model through a provider registry (Anthropic, OpenAI-compatible, JSON mode, and a fake provider for tests), with a response cache, retries and usage tracking. Hitting a usage limit stops the run with exit code 3 so it can be repeated later.',
        'It runs up to 12 steps, trims old tool results to save tokens, and on the last step may only submit.',
        'Tools are read-only and backed by git at the base commit: search_code, list_dir, read_file and file_history. Shas and paths are validated, so a bad one is rejected instead of run.',
        'The agent submits up to five files. score.py takes the first five distinct paths and computes recall: the share of answer files found.',
        'The same cases are scored with a BM25 keyword search over the same repository snapshot, so the agent has to beat something simple. On 5 cases the agent scored 0.27 against 0.26, too few to call.',
        'Each case result is written under runs/<id>/, with a summary table. A run can resume only if its settings match.',
        'The learner takes a miss on a learn case, asks the model to propose a rule, then re-runs the validate cases that match it with and without the rule. It keeps the rule only if more cases improve than worsen by a margin. Test cases are never looked at.'
      ],
      decisions: [
        ['Code from before the fix', 'The agent can never see the answer, so the score measures finding, not copying.'],
        ['Clean cases or none', 'A pull request is excluded when the issue names the file or changed after the fix began, and every exclusion is counted by reason.'],
        ['A baseline in every report', 'Without a keyword-search comparison a number like 0.27 means nothing.'],
        ['Rules must earn their place', 'A learned rule is gated on validate cases it was not learned from, and test cases stay untouched, so it cannot memorise one miss.']
      ],
      source: 'README.md, backend/importer/, backend/agent/, backend/eval/, backend/learner/'
    },

    {
      id: 'mcp', title: 'MCP Agent Toolkit', h: 360,
      tagline: 'Agent and tool server in two separate processes, joined only by the MCP protocol',
      groups: [
        { x: 175, y: 10, w: 270, h: 340, label: 'Process 1: FastAPI' },
        { x: 490, y: 10, w: 240, h: 340, label: 'Process 2: mcp_server.py (FastMCP)' }
      ],
      nodes: [
        { x: 20, y: 140, w: 130, h: 90, lines: ['Browser UI', 'live discovery', 'call trace'], kind: 'client' },
        { x: 195, y: 40, w: 230, h: 70, lines: ['Groq LLM', 'tool calling'], kind: 'ext' },
        { x: 195, y: 150, w: 230, h: 100, lines: ['Agent loop', 'MCPSession', 'ClientSession', 'lists tools live'], core: true },
        { x: 510, y: 40, w: 200, h: 80, lines: ['Tools (7)', 'notes · tasks · calculate'] },
        { x: 510, y: 140, w: 200, h: 70, lines: ['Resources (2)', 'notes://all · tasks://all'] },
        { x: 510, y: 230, w: 200, h: 70, lines: ['Prompt (1)', 'daily_planner'] },
        { x: 780, y: 140, w: 130, h: 90, lines: ['SQLite', 'toolkit.db'], kind: 'data' }
      ],
      edges: [
        { pts: [[150, 185], [195, 185]], n: 1, both: true },
        { pts: [[310, 150], [310, 110]], n: 2, both: true },
        { pts: [[425, 200], [510, 200]], n: 3, both: true },
        { pts: [[730, 185], [780, 185]], n: 4 }
      ],
      steps: [
        'The browser posts a message to FastAPI and shows what the agent discovered and a trace of each call.',
        'The agent loop asks Groq for a reply. When Groq asks for a tool, the call is forwarded rather than run locally.',
        'MCPSession spawns mcp_server.py as a subprocess and speaks MCP (JSON-RPC) over stdin/stdout. It lists tools, resources and prompts live, and the tool schemas go to Groq without translation.',
        'The FastMCP server runs 7 tools, 2 resources and 1 prompt, and stores data in SQLite.'
      ],
      decisions: [
        ['A real process boundary', 'The agent can only reach the server through a protocol round trip, so the trace shows genuine MCP traffic, not a simulation.'],
        ['Discovery, not hard-coding', 'Tools are listed at start-up, so pointing the agent at a third-party MCP server needs no change to the loop.'],
        ['Tests drive the real server', 'No API key is needed because the tests talk to the actual FastMCP process.']
      ],
      source: 'agent.py (MCPSession), mcp_server.py, README.md'
    },

    {
      id: 'taskagent', title: 'Task Manager Agent', h: 390,
      tagline: 'LangGraph tool-calling agent that pauses for a human before any delete',
      groups: [{ x: 375, y: 20, w: 345, h: 335, label: 'LangGraph (compiled with a checkpointer)' }],
      nodes: [
        { x: 20, y: 150, w: 130, h: 90, lines: ['Browser UI', 'request/response', 'inspector'], kind: 'client' },
        { x: 190, y: 150, w: 150, h: 90, lines: ['FastAPI', '/api/chat', '/api/chat/resume'], core: true },
        { x: 405, y: 50, w: 285, h: 70, lines: ['agent node', 'ChatGroq · tools bound'], core: true },
        { x: 405, y: 220, w: 285, h: 100, lines: ['ToolNode · 5 task tools', 'add · list · update · complete', 'delete_task calls interrupt()'], core: true },
        { x: 770, y: 50, w: 140, h: 70, lines: ['Groq LLM', 'temp 0'], kind: 'ext' },
        { x: 770, y: 220, w: 140, h: 100, lines: ['tasks.db', 'sqlite3'], kind: 'data' },
        { x: 770, y: 140, w: 140, h: 60, lines: ['checkpoints.db', 'SqliteSaver'], kind: 'data' }
      ],
      edges: [
        { pts: [[150, 195], [190, 195]], n: 1, both: true },
        { pts: [[340, 170], [372, 170], [372, 85], [405, 85]], n: 2 },
        { pts: [[510, 120], [510, 220]], n: 3 },
        { pts: [[600, 220], [600, 120]], n: 3 },
        { pts: [[690, 85], [770, 85]], n: 2, both: true },
        { pts: [[690, 270], [770, 270]], n: 4 },
        { pts: [[405, 295], [360, 295], [360, 225], [340, 225]], n: 5, dashed: true },
        { pts: [[720, 170], [770, 170]], n: 6 }
      ],
      steps: [
        'The UI posts { thread_id, message } to /api/chat. If that thread is paused on a confirmation, the API refuses new input until it is answered.',
        'The graph runs START → agent. The agent node calls Groq with the five task tools bound.',
        'tools_condition routes to ToolNode when the model asked for a tool, then back to the agent, until it answers without one.',
        'The five tools read and write tasks.db. update and complete are plain calls; delete_task is different.',
        'delete_task calls interrupt(). The graph pauses and the API returns a confirm payload instead of a reply.',
        'SqliteSaver checkpoints every step by thread_id, so context and a pending confirmation survive a page refresh. The user’s answer goes to /api/chat/resume as Command(resume=approve or reject), and the delete then runs or is cancelled.'
      ],
      decisions: [
        ['Interrupt inside the tool', 'The pause sits exactly where the destructive action happens, so no code path can delete without it.'],
        ['State keyed by thread_id', 'The checkpointer, not the browser, holds the conversation, so a refresh loses nothing.'],
        ['Blocked while paused', 'A tool call with no result confuses most providers, so new messages are refused until the confirmation is answered.']
      ],
      source: 'agent.py, tools.py, app.py'
    }
  ];

  /* ---------- renderer ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function nodeSvg(b) {
    const cls = ['arch-node', b.kind ? 'is-' + b.kind : '', b.core ? 'is-core' : ''].join(' ').trim();
    const n = b.lines.length, cx = b.x + b.w / 2, cy = b.y + b.h / 2, gap = 15;
    const y0 = cy - ((n - 1) * gap) / 2 + 4;
    const text = b.lines.map((t, i) =>
      `<text class="${i === 0 ? 'arch-t1' : 'arch-t2'}" x="${cx}" y="${y0 + i * gap}">${esc(t)}</text>`).join('');
    return `<g class="${cls}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="12"/>${text}</g>`;
  }

  function badgePoint(pts) {
    let best = 0, bi = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1]);
      if (l > best) { best = l; bi = i; }
    }
    return [(pts[bi][0] + pts[bi + 1][0]) / 2, (pts[bi][1] + pts[bi + 1][1]) / 2];
  }

  function edgeSvg(e) {
    const d = e.pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('');
    const cls = 'arch-edge' + (e.dashed ? ' is-dashed' : '');
    let out = `<path class="${cls}" d="${d}" marker-end="url(#archArrow)"${e.both ? ' marker-start="url(#archArrow)"' : ''}/>`;
    const [bx, by] = badgePoint(e.pts);
    if (e.n) out += `<g class="arch-badge"><circle cx="${bx}" cy="${by}" r="9.5"/><text x="${bx}" y="${by + 3.6}">${e.n}</text></g>`;
    if (e.label) out += `<text class="arch-elabel" x="${bx}" y="${e.n ? by - 15 : by - 7}">${esc(e.label)}</text>`;
    return out;
  }

  function diagramSvg(a) {
    const groups = a.groups.map(g =>
      `<g class="arch-group"><rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="16"/><text x="${g.x + 14}" y="${g.y + 16}">${esc(g.label)}</text></g>`).join('');
    return `<svg viewBox="0 0 ${W} ${a.h}" role="img" aria-label="${esc(a.title)} architecture diagram. ${esc(a.tagline)}. Numbered steps are listed below the diagram.">
  <defs><marker id="archArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" class="arch-arrowhead"/></marker></defs>
  ${groups}${a.edges.map(edgeSvg).join('')}${a.nodes.map(nodeSvg).join('')}
</svg>`;
  }

  function panelHtml(a) {
    return `
      <p class="arch-tagline">${esc(a.tagline)}</p>
      <div class="arch-legend" aria-hidden="true">
        <span><i class="lg lg-core"></i>Core component</span>
        <span><i class="lg lg-data"></i>Data store</span>
        <span><i class="lg lg-ext"></i>Outside service / input</span>
        <span><i class="lg lg-dash"></i>Dashed arrow: background or optional</span>
      </div>
      <div class="arch-canvas"><div class="arch-scroll">${diagramSvg(a)}</div></div>
      <div class="arch-details">
        <div>
          <h4>How a request flows</h4>
          <ol class="arch-steps">${a.steps.map((s, i) => `<li value="${i + 1}">${esc(s)}</li>`).join('')}</ol>
        </div>
        <div>
          <h4>Design decisions</h4>
          <ul class="arch-decisions">${a.decisions.map(d => `<li><strong>${esc(d[0])}.</strong> ${esc(d[1])}</li>`).join('')}</ul>
          <p class="arch-source">Checked against: ${esc(a.source)}</p>
        </div>
      </div>`;
  }

  function init() {
    const root = document.getElementById('archRoot');
    if (!root) return;
    root.innerHTML = `
      <div class="arch-tabs" role="tablist" aria-label="Choose a project">
        ${ARCH.map((a, i) => `<button type="button" class="arch-tab" role="tab" id="archTab-${a.id}" aria-controls="archPanel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-id="${a.id}">${esc(a.title)}</button>`).join('')}
      </div>
      <div class="arch-panel" id="archPanel" role="tabpanel" tabindex="0"></div>`;
    const panel = root.querySelector('#archPanel');
    const tabs = [...root.querySelectorAll('.arch-tab')];
    function select(id, focus) {
      const a = ARCH.find(x => x.id === id);
      panel.setAttribute('aria-labelledby', 'archTab-' + id);
      panel.innerHTML = panelHtml(a);
      tabs.forEach(t => {
        const on = t.dataset.id === id;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t.dataset.id));
      t.addEventListener('keydown', e => {
        const k = e.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        e.preventDefault();
        const j = k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : (i + (k === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(tabs[j].dataset.id, true);
      });
    });
    select(ARCH[0].id);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
