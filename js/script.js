// ============================================================
// Tharun Sridhar, Portfolio interactions
// ============================================================

document.getElementById('year').textContent = new Date().getFullYear();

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
  const geom = (b) => {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, n = b.lines.length;
    const ys = n === 1 ? [cy + 4] : n === 2 ? [cy - 3, cy + 12] : [cy - 10, cy + 5, cy + 19];
    return { cx, ys };
  };
  const rectOf = (b, i) => `<g style="fill:var(--surface-2);stroke:var(--border);stroke-width:1.5"><rect data-b="${i}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${b.h > 60 ? 12 : 10}"${b.hl ? ' style="stroke:var(--accent)"' : ''}/></g>`;
  const textsOf = (b, i) => {
    const { cx, ys } = geom(b);
    return b.lines.map((t, k) => `<text data-b="${i}" x="${cx}" y="${ys[k]}"${k === 0 ? ' style="font-weight:600"' : ' style="fill:var(--text-muted)"'}>${t}</text>`).join('');
  };
  const rects = boxes.map(rectOf).join('');
  const texts = boxes.map(textsOf).join('');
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

const PROJECTS = DATA.projects.map(p => ({ ...p, visual: archDiagram(DATA.diagrams[p.visual]) }));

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
      ${p.visual ? `<div class="project-visual">${p.visual}</div>` : ''}
      <p class="project-desc project-subtitle">${p.subtitle}</p>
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
  const W = 520, H = 220, PAD = 4;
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
const HACKERRANK_BADGES = DATA.hackerrankBadges;

const LEETCODE_STATS = DATA.leetcode;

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
const OSS_CONTRIBUTIONS = DATA.ossContributions;

/* All merged PRs open in a pop-up window on demand, so the page itself stays short. */
function renderPrPopup() {
  const groups = OSS_CONTRIBUTIONS.map(c => ({ c, prs: c.prs }))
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
const OSS_FEATURED = DATA.ossFeatured;

function renderOssFeatured() {
  const items = OSS_FEATURED.map(([repo, n]) => {
    const pr = OSS_CONTRIBUTIONS.find(c => c.repo === repo).prs.find(p => p.number === n);
    return `<li class="oss-row"><a href="${pr.url}" target="_blank" rel="noopener">
      <span class="oss-repo">${repo}</span><span class="oss-title">${pr.title}</span><span class="oss-num">#${n}</span></a></li>`;
  }).join('');
  document.getElementById('ossStats').innerHTML = `<ul class="oss-list">${items}</ul>`;
}

function renderHeroProof() {
  const total = DATA.prCount;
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

const CERTS = DATA.certs;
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

document.querySelectorAll('[data-pr-count]').forEach(el => { el.textContent = DATA.prCount; });
document.querySelectorAll('[data-repo-count]').forEach(el => { el.textContent = DATA.repoCount; });
