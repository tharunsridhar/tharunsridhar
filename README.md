# Hi, I'm Tharun Sridhar

## `Software Engineer` | `LLM Applications` | `Full Stack`

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=flat-square&logo=django&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=flat-square&logo=langchain&logoColor=white)

Software engineer building LLM applications and full stack products. I build robust Python backends and scalable JavaScript applications, from REST APIs and database integration to RAG pipelines and LLM-powered automation.

- Full stack: JavaScript / TypeScript / React / Node.js on the web side, Python (Django, FastAPI) on the backend
- REST API design, database integration, concurrency-safe backends, and role-based access control
- RAG pipelines and retrieval strategies: chunking, hybrid search, reranking, and failure diagnosis
- Agentic AI / MCP / LangGraph, from protocol-level tool-calling to human-in-the-loop workflows
- Test-driven: every flagship project below ships with a real test suite, not a demo script

---

## About Me

### `B.Tech, Computer Science`  &middot; VIT, Vellore &middot; 2022&ndash;2026

- Bengaluru, India
- I like building things that actually run: APIs, agentic pipelines, and concurrency-safe backends, not just notebooks
- Curious about secure system design: how systems fail in production, and how authorization and architecture choices prevent that

---

## Worked On

- Full-stack web apps: React + TypeScript frontends on Node/Express and Django/FastAPI APIs
- REST APIs with FastAPI/Django, JWT auth, and relational data modeling
- Concurrency-safe booking and inventory flows: row-level locking, exclusion constraints, idempotent writes
- Agentic AI systems: MCP servers/clients, LangGraph tool-calling agents, human-in-the-loop workflows

---

## Flagship Projects

### Inventra &middot; Role-Based Inventory Management System
`Django` `DRF` `PostgreSQL` `Redis` `Celery` `JWT`

- Role-based inventory system (Admin / Manager / Employee) with JWT auth and an append-only stock ledger for a fully auditable history
- Row-level locking fixed a race condition found in Locust load tests: at 40 concurrent users, 138 to 195 stock updates per 20-second run were silently lost without it, zero with it
- Redis-cached reports cut 9 queries to 1; Celery handles invoices, low-stock alerts, and nightly reconciliation; runs with one docker compose up

[GitHub](https://github.com/tharunsridhar/Inventra) &middot; [Demo Video](https://github.com/user-attachments/assets/b662dbb1-729b-4d87-910e-d0a41ebe60e7)

---

### FixItBro &middot; Local Services Booking Platform
`Node.js` `TypeScript` `Express` `PostgreSQL` `Prisma` `React`

- Local services booking platform with Customer / Provider / Admin roles and a booking state machine
- Double-booking prevented at three layers, down to a PostgreSQL exclusion constraint; load tests of 20, 50 and 100 simultaneous requests for one slot always produce exactly one booking
- 100 automated tests, OpenAPI docs, and CI with lint and typecheck

[GitHub](https://github.com/tharunsridhar/fixitbro) &middot; [Demo Video](https://github.com/user-attachments/assets/fbc410c8-279d-4cde-8fc5-e45c4dee3a84)

---

### PhotoShare API &middot; Photo & Video Sharing Backend
`FastAPI` `Async SQLAlchemy` `JWT` `ImageKit`

- Async FastAPI backend for photo and video sharing, with JWT auth covering register, login, email verification, and password reset
- Media goes to the ImageKit CDN; only the owner of a post can delete it
- API and frontend served from a single process, so no CORS setup is needed

[GitHub (FastAPI version)](https://github.com/tharunsridhar/photoshare-api/tree/fastapi)

---

### Finvoro &middot; Personal Finance Management API
`Django` `DRF` `PostgreSQL` `JWT` `pytest`

- Django REST Framework API for multi-account tracking, categorized transactions, monthly budgets, and spending reports
- JWT auth with per-user data isolation on every endpoint; balances and budget figures computed live, never stored stale
- Versioned API with Swagger/ReDoc docs and a pytest suite

[GitHub](https://github.com/tharunsridhar/finvoro-finance)

---

### Trailmark &middot; Evidence-Linked Knowledge Handover
`FastAPI` `LLM Pipeline` `PostgreSQL` `Next.js` `Docker` `Pytest`

- When someone leaves a project, it reads authorised sources, finds gaps, asks the leaver targeted questions, and gives the incoming member a lead-approved handover where every statement links to its source
- The LLM must quote sources word for word or the claim is discarded; a separate verifier call decides what counts as verified, and missing or conflicting facts are shown, never filled in
- Role-based access enforced in the backend: summaries inherit their sources' restrictions and emails, phone numbers and secrets are redacted; 197 backend tests pass on SQLite and PostgreSQL, and the app is live on Vercel

[GitHub](https://github.com/tharunsridhar/Trailmark) &middot; [Live Demo](https://trailmark-seven.vercel.app/)

---

### MCP Agent Toolkit &middot; Model Context Protocol Server & Agent, Built from Scratch
`MCP` `FastMCP` `Groq` `FastAPI` `Pytest`

- Real FastMCP server (Tools, Resources, Prompt) running as its own process; the agent reaches it only through an MCP client session over stdio
- UI shows live discovery results and a per-turn call trace of actual protocol traffic, not a simulation
- Swapping in any third-party MCP server needs no change to the agent loop; tests drive the real server with no API key

[GitHub](https://github.com/tharunsridhar/mcp-agent-toolkit)

---

### Task Manager Agent &middot; LangGraph Tool-Calling Agent with Human-in-the-Loop Safety
`LangGraph` `FastAPI` `SQLite` `Groq` `Pytest`

- LangGraph agent that manages tasks and pauses for human confirmation before any delete (interrupt / resume)
- Conversation state persisted in a SQLite checkpointer, so context survives a page refresh
- Tests run the real graph, tools, and interrupt flow with a scripted fake model, no API key; UI includes a raw request/response inspector

[GitHub](https://github.com/tharunsridhar/langgraph-task-manager-agent)

---

## More Projects

- **[AgentLens](https://github.com/tharunsridhar/agentlens)** &ndash; Traces and evaluates LangGraph agents, compares two versions with a paired bootstrap, and fails CI when quality drops. 11 evaluators, 353 tests, 96% coverage in CI. `Python` `LangGraph` `GitHub Actions`
- **[FixCompass](https://github.com/tharunsridhar/fixcompass)** &ndash; Reads a GitHub issue and names up to 5 files likely to need changes, using an AI agent that explores the code without running it. 527 tests, 97% coverage in CI; no large-scale agent score yet. `Python` `Groq` `Docker`
- **[Restaurant Recommendation System](https://github.com/tharunsridhar/restaurant-recommendation-system)** (IBM RAG and Agentic AI capstone) &ndash; Multimodal (text + CLIP image) vector search with a multi-agent LangGraph workflow for trend, cuisine, and nutrition-aware recommendations. `FastAPI` `LangGraph` `ChromaDB` `CLIP`
- **[Retriever Showdown](https://github.com/tharunsridhar/retriever-showdown)** &ndash; The same question through five retrieval strategies (baseline, MMR, multi-query, BM25, reciprocal rank fusion) side by side. `FastAPI` `LangChain`
- **[Vector Retrieval Lab](https://github.com/tharunsridhar/vector-retrieval-lab)** &ndash; ChromaDB fundamentals: HNSW index tuning, metadata and full-text filtered search, and RAG retrieval. `FastAPI` `ChromaDB` `Groq`
- **[Agent Building Blocks](https://github.com/tharunsridhar/agent-building-blocks)** &ndash; Seven panels covering tool creation, manual tool calling, LCEL, agent memory, a SQL agent, and a data-visualization agent. `FastAPI` `LangChain` `LangGraph`
- **[Agent Framework Showdown](https://github.com/tharunsridhar/agent-framework-showdown)** &ndash; One researcher-and-writer task built in CrewAI, AutoGen, and BeeAI. `CrewAI` `AutoGen` `BeeAI`

---

## Open Source Contributions

- **[django-guardian/django-guardian](https://github.com/django-guardian/django-guardian)** &ndash; Fixed AUTO_PREFETCH permission bug for direct-permission models ([#1030](https://github.com/django-guardian/django-guardian/pull/1030))
- **[drkrillo/good-first-issues](https://github.com/drkrillo/good-first-issues)** &ndash; CI smoke test for the action itself ([#172](https://github.com/drkrillo/good-first-issues/pull/172)), case-insensitive label drop ([#170](https://github.com/drkrillo/good-first-issues/pull/170)) and readable label rendering ([#167](https://github.com/drkrillo/good-first-issues/pull/167))
- **[Ayorinha/ayorai-vision-intelligence](https://github.com/Ayorinha/ayorai-vision-intelligence)** &ndash; Restored corrupted CI workflow YAML ([#26](https://github.com/Ayorinha/ayorai-vision-intelligence/pull/26)), execution tracing example ([#24](https://github.com/Ayorinha/ayorai-vision-intelligence/pull/24)) and MCP least-privilege regression tests ([#23](https://github.com/Ayorinha/ayorai-vision-intelligence/pull/23))
- **[NexyPy/nexy](https://github.com/NexyPy/nexy)** &ndash; Added opt-in `/health/live` and `/health/ready` endpoints ([#351](https://github.com/NexyPy/nexy/pull/351))
- **[semantica-agi/semantica](https://github.com/semantica-agi/semantica)** &ndash; Made `abductive_reasoning` accept strings and rules and return JSON ([#2265](https://github.com/semantica-agi/semantica/pull/2265))
- **[Cygnux-Labs/Tracekit](https://github.com/Cygnux-Labs/Tracekit)** &ndash; Persisted answered approval ids so a restart does not re-suggest ([#1046](https://github.com/Cygnux-Labs/Tracekit/pull/1046))
- **[antiv/mate](https://github.com/antiv/mate)** &ndash; LangGraph support for input_schema, output_schema and include_contents ([#385](https://github.com/antiv/mate/pull/385))
- **[chunkhound/chunkhound](https://github.com/chunkhound/chunkhound)** &ndash; Fixed `last_n_commits` failing on merge histories ([#530](https://github.com/chunkhound/chunkhound/pull/530)), then documented the remaining merged-branch overshoot ([#558](https://github.com/chunkhound/chunkhound/pull/558))
- **[amd/gaia](https://github.com/amd/gaia)** &ndash; Used a hub-only fixture skill in the skills lifecycle eval scenarios ([#8541](https://github.com/amd/gaia/pull/8541)), installed the `ui` extra in the CI guide workflows ([#6933](https://github.com/amd/gaia/pull/6933)), refused to index unreadable RAG documents ([#6978](https://github.com/amd/gaia/pull/6978)) and dropped dead links from the v0.25.2 release notes ([#7001](https://github.com/amd/gaia/pull/7001))
- **[AnjalLLL/voxwire](https://github.com/AnjalLLL/voxwire)** &ndash; Added a silent-call timeout ([#27](https://github.com/AnjalLLL/voxwire/pull/27)), Twilio audio-buffer clearing on interruption ([#24](https://github.com/AnjalLLL/voxwire/pull/24)), `voxwire calls` and `voxwire usage` CLI commands ([#26](https://github.com/AnjalLLL/voxwire/pull/26)) and dashboard call filters ([#25](https://github.com/AnjalLLL/voxwire/pull/25)), skipped a doomed SFU `EndSession` call ([#28](https://github.com/AnjalLLL/voxwire/pull/28)) and replaced the deprecated `on_event` startup hook with a lifespan handler ([#19](https://github.com/AnjalLLL/voxwire/pull/19))

---

## Skills

**Languages** &middot; Python, JavaScript, TypeScript

**Backend** &middot; FastAPI, Django, Node.js, Express, REST APIs & Third-party Integrations, Auth (JWT, OAuth2 Password Flow), Async Programming, Unit & Integration Testing (Pytest, Vitest)
**Databases** &middot; MySQL, PostgreSQL, Redis, Database Design & Migrations

**Cloud & DevOps** &middot; AWS, Docker, CI/CD

**AI Engineering** &middot; LLM APIs, Prompt Engineering, Agentic Tool-Calling (Human-in-the-Loop), RAG (Hybrid Search, Reranking), Embeddings & Vector Databases (ChromaDB), Chunking & Citations, Structured Outputs, MCP, LangChain, LangGraph, Multi-Agent Frameworks (CrewAI, AutoGen), LLM Evaluation, Guardrails
**Machine Learning** &middot; Machine Learning (scikit-learn), Deep Learning (TensorFlow), Transfer Learning, Computer Vision

**AI Tools** &middot; Claude Code, GitHub Copilot

**Frontend** &middot; React, Next.js, HTML, CSS

*Also on the [live portfolio site](https://tharunsridhar.github.io/tharunsridhar/).*

---

## Certifications

- AWS Solutions Architect Associate (SAA-C03) Specialization &ndash; Packt (Jul 2026)
- IBM RAG and Agentic AI Professional Certificate &middot; IBM (Aug&ndash;Sep 2026)
- IBM Full-Stack JavaScript Developer Professional Certificate (in progress) &middot; IBM &middot; Introduction to Containers with Docker, Kubernetes &amp; OpenShift completed Nov 2026
- Artificial Intelligence (Credit Course) &middot; SmartBridge &times; Google for Developers (Jul 2025)

---

## Contact

🔗 [LinkedIn](https://www.linkedin.com/in/tharun-sridhar-5a978029b)
🔗 [HackerRank](https://www.hackerrank.com/profile/tharunsridhar)
🔗 [LeetCode](https://leetcode.com/u/Tharunsridhar/)
🔗 [Hugging Face](https://huggingface.co/tharunsridhar)
