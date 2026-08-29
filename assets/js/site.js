/* ============================================================
   안느루 — 인터랙션
   ============================================================ */
(() => {
'use strict';

const S    = window.SITE || {};
const $    = (s, r = document) => r.querySelector(s);
const $$   = (s, r = document) => [...r.querySelectorAll(s)];
const RM   = matchMedia('(prefers-reduced-motion: reduce)');
const FINE = matchMedia('(hover:hover) and (pointer:fine)');
const raf  = requestAnimationFrame;

/* ---------- 0. 설정값 주입 ---------- */
function hydrate() {
  $$('[data-s]').forEach(el => {
    const v = S[el.dataset.s];
    if (!v) return;
    if (el.tagName === 'A') { el.href = v; if (!el.textContent.trim()) el.textContent = v; }
    else el.textContent = v;
  });
  $$('[data-s-href]').forEach(el => { const v = S[el.dataset.sHref]; if (v) el.href = v; });
  $$('[data-s-tel]').forEach(el => {
    const v = S[el.dataset.sTel]; if (!v) return;
    el.href = 'tel:' + v.replace(/[^0-9+]/g, '');
    if (el.dataset.fill !== 'no') el.textContent = v;
  });
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
}

/* ---------- 1. 로더 ---------- */
function loader() {
  const el = $('.loader');
  if (!el) return;
  const seen = sessionStorage.getItem('annru-seen');
  if (seen || RM.matches) { el.remove(); document.body.classList.remove('is-locked'); return; }
  document.body.classList.add('is-locked');
  const bar = $('.loader__bar', el);
  let p = 0;
  const t = setInterval(() => {
    p = Math.min(100, p + Math.random() * 16 + 6);
    if (bar) bar.style.width = p + '%';
    if (p >= 100) {
      clearInterval(t);
      setTimeout(() => {
        el.classList.add('is-done');
        document.body.classList.remove('is-locked');
        sessionStorage.setItem('annru-seen', '1');
        setTimeout(() => el.remove(), 700);
      }, 260);
    }
  }, 130);
}

/* ---------- 2. 페이지 전환 커튼 ---------- */
function curtain() {
  const c = $('.curtain');
  if (!c || RM.matches) return;
  if (performance.getEntriesByType('navigation')[0]?.type !== 'reload') {
    c.classList.add('out');
    setTimeout(() => c.classList.remove('out'), 800);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:')) return;
    if (new URL(a.href, location.href).origin !== location.origin) return;
    if (a.href.split('#')[0] === location.href.split('#')[0]) return;
    e.preventDefault();
    c.classList.remove('out'); c.classList.add('in');
    setTimeout(() => { location.href = a.href; }, 560);
  });
}

/* ---------- 3. 스크롤 리빌 ---------- */
function reveal() {
  const items = $$('[data-reveal], .sl');
  if (!items.length) return;
  if (RM.matches) { items.forEach(el => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((es) => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.06 });
  items.forEach(el => io.observe(el));

  /* 그룹 내 순차 지연 */
  $$('[data-stagger]').forEach(g => {
    const step = parseInt(g.dataset.stagger, 10) || 90;
    $$('[data-reveal], .sl', g).forEach((el, i) => {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', i * step + 'ms');
    });
  });
}

/* ---------- 4. 줄 단위 텍스트 리빌 ---------- */
function splitLines() {
  const targets = $$('[data-split]');
  if (!targets.length || RM.matches) { targets.forEach(t => t.classList.add('sl', 'is-in')); return; }

  const build = (el) => {
    if (!el.dataset.raw) el.dataset.raw = el.innerHTML;
    el.innerHTML = el.dataset.raw;
    /* 텍스트 노드를 단어 span 으로 쪼갠 뒤, 같은 top 끼리 한 줄로 묶는다 */
    const words = [];
    const walk = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement('span');
            s.className = 'sl-w'; s.style.display = 'inline-block'; s.textContent = w;
            frag.appendChild(s); words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        else if (n.nodeType === 1 && n.tagName === 'BR') words.push(n);
      });
    };
    walk(el);

    const lines = []; let cur = [], top = null;
    words.forEach(w => {
      if (w.tagName === 'BR') { if (cur.length) lines.push(cur); cur = []; top = null; return; }
      const t = Math.round(w.offsetTop);
      if (top === null) top = t;
      if (Math.abs(t - top) > 4) { lines.push(cur); cur = []; top = t; }
      cur.push(w);
    });
    if (cur.length) lines.push(cur);

    const out = document.createDocumentFragment();
    lines.forEach((ws, i) => {
      const l = document.createElement('span'); l.className = 'sl-l';
      const inn = document.createElement('span'); inn.className = 'sl-i';
      inn.style.setProperty('--d', i * 95 + 'ms');
      ws.forEach((w, j) => { inn.appendChild(w); if (j < ws.length - 1) inn.appendChild(document.createTextNode(' ')); });
      l.appendChild(inn); out.appendChild(l);
    });
    el.innerHTML = ''; el.appendChild(out); el.classList.add('sl');
  };

  targets.forEach(build);
  let w = innerWidth, t;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - w) < 60) return;
    w = innerWidth; clearTimeout(t);
    t = setTimeout(() => targets.forEach(el => { const on = el.classList.contains('is-in'); build(el); if (on) el.classList.add('is-in'); }), 220);
  });
}

/* ---------- 5. 패럴랙스 + 히어로 ---------- */
function parallax() {
  if (RM.matches) return;
  const pars = $$('[data-par]');
  const hero = $('.hero__media');
  if (!pars.length && !hero) return;
  let ticking = false;

  const run = () => {
    const vh = innerHeight;
    pars.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const k = parseFloat(el.dataset.par) || 0.12;
      const prog = (r.top + r.height / 2 - vh / 2) / vh;   /* -1 … 1 */
      el.style.transform = `translate3d(0, ${(-prog * k * 100).toFixed(2)}px, 0)`;
    });
    if (hero) {
      const y = scrollY;
      if (y < vh * 1.2) {
        hero.style.transform = `translate3d(0, ${(y * 0.28).toFixed(1)}px, 0) scale(${(1 + y / vh * 0.06).toFixed(4)})`;
        hero.style.opacity = String(Math.max(0, 1 - y / vh * 0.85));
      }
    }
    ticking = false;
  };
  const onScroll = () => { if (!ticking) { ticking = true; raf(run); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  run();
}

/* ---------- 6. 헤더 ---------- */
function header() {
  const h = $('.hdr');
  if (!h) return;
  let last = 0;
  const onScroll = () => {
    const y = scrollY;
    h.classList.toggle('is-solid', y > 40);
    h.classList.toggle('is-hidden', y > 240 && y > last && !document.body.classList.contains('menu-open'));
    last = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 어두운 섹션 위에서 헤더 색 반전 */
  const darks = $$('[data-nav="dark"]');
  if (darks.length) {
    const hh = h.offsetHeight;
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.target._over = e.isIntersecting);
      h.classList.toggle('is-inv', darks.some(d => d._over));
    }, { rootMargin: `-${Math.round(hh * 0.55)}px 0px -${Math.max(0, innerHeight - Math.round(hh * 0.55) - 2)}px 0px` });
    darks.forEach(d => io.observe(d));
  }

  /* 모바일 메뉴 */
  const burger = $('.burger'), menu = $('.menu');
  if (burger && menu) {
    $$('.menu__list a', menu).forEach((a, i) => a.style.setProperty('--d', 160 + i * 70 + 'ms'));
    const toggle = (on) => {
      document.body.classList.toggle('menu-open', on);
      document.body.classList.toggle('is-locked', on);
      burger.setAttribute('aria-expanded', String(on));
      if (on) { h.dataset.wasInv = h.classList.contains('is-inv') ? '1' : '0'; h.classList.add('is-inv'); }
      else if (h.dataset.wasInv === '0') h.classList.remove('is-inv');
    };
    burger.addEventListener('click', () => toggle(!document.body.classList.contains('menu-open')));
    addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  }
}

/* ---------- 7. 아코디언 ---------- */
function accordion() {
  $$('.acc').forEach(acc => {
    const items = $$('.acc__it', acc);
    items.forEach(it => {
      const btn = $('.acc__btn', it), pnl = $('.acc__pnl', it);
      if (!btn || !pnl) return;
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', () => {
        const open = it.classList.contains('is-open');
        if (acc.dataset.single !== 'no') items.forEach(o => {
          if (o !== it) { o.classList.remove('is-open'); $('.acc__pnl', o).style.height = '0px'; $('.acc__btn', o).setAttribute('aria-expanded', 'false'); }
        });
        it.classList.toggle('is-open', !open);
        btn.setAttribute('aria-expanded', String(!open));
        pnl.style.height = open ? '0px' : pnl.scrollHeight + 'px';
      });
    });
  });
}

/* ---------- 8. 가로 드래그 스트립 ---------- */
function strip() {
  $$('.strip').forEach(el => {
    let down = false, sx = 0, sl = 0, moved = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      down = true; moved = 0; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-drag');
    });
    addEventListener('pointerup', () => { down = false; el.classList.remove('is-drag'); });
    addEventListener('pointermove', e => {
      if (!down) return;
      e.preventDefault();
      const d = e.clientX - sx; moved = Math.abs(d);
      el.scrollLeft = sl - d;
    });
    el.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
}

/* ---------- 9. 갤러리 + 라이트박스 ---------- */
function gallery() {
  const grid = $('#gal');
  const lb = $('.lb');
  if (!lb) return;
  const img = $('.lb img', lb), cap = $('.lb__cap', lb);
  let list = [], i = 0;

  const collect = () => $$('[data-lb]').filter(el => el.offsetParent !== null);
  const show = (n) => {
    if (!list.length) return;
    i = (n + list.length) % list.length;
    const el = list[i];
    img.src = el.dataset.lb;
    img.alt = el.dataset.lbAlt || '';
    cap.textContent = `${el.dataset.lbAlt || ''}  —  ${i + 1} / ${list.length}`;
  };
  const open = (el) => {
    list = collect(); const n = list.indexOf(el);
    show(n < 0 ? 0 : n);
    lb.classList.add('is-open'); document.body.classList.add('is-locked');
    lb.setAttribute('aria-hidden', 'false');
  };
  const close = () => { lb.classList.remove('is-open'); document.body.classList.remove('is-locked'); lb.setAttribute('aria-hidden', 'true'); };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-lb]');
    if (t) { e.preventDefault(); open(t); }
  });
  $('.lb__x', lb)?.addEventListener('click', close);
  $('.lb__p', lb)?.addEventListener('click', () => show(i - 1));
  $('.lb__n', lb)?.addEventListener('click', () => show(i + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });

  /* 필터 */
  const fbtns = $$('.gal-filter button');
  if (grid && fbtns.length) {
    fbtns.forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.f;
      fbtns.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      $$('.gal__it', grid).forEach(it => {
        const on = k === 'all' || (it.dataset.cat || '').split(' ').includes(k);
        it.style.display = on ? '' : 'none';
      });
    }));
  }
}

/* ---------- 10. 커서 ---------- */
function cursor() {
  if (!FINE.matches || RM.matches) return;
  const dot = document.createElement('div'); dot.className = 'cur';
  const txt = document.createElement('div'); txt.className = 'cur__t';
  document.body.append(dot, txt);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; dot.classList.add('on'); }, { passive: true });
  addEventListener('mouseleave', () => dot.classList.remove('on'));
  (function loop() {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    dot.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
    txt.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
    raf(loop);
  })();
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('[data-cursor]');
    if (t) { dot.classList.add('big'); txt.textContent = t.dataset.cursor; txt.classList.add('on'); }
    else { dot.classList.remove('big'); txt.classList.remove('on'); }
  });
}

/* ---------- 11. 네이버 지도 ---------- */
function map() {
  const box = $('#naverMap');
  if (!box) return;
  const key = S.naverMap && S.naverMap.keyId;
  if (!key) return;                       /* 키 없으면 대체 화면 유지 */
  const param = (S.naverMap.keyParam || 'ncpKeyId');
  const sc = document.createElement('script');
  sc.src = `https://oapi.map.naver.com/openapi/v3/maps.js?${param}=${encodeURIComponent(key)}`;
  sc.onload = () => {
    if (!window.naver || !naver.maps) return;
    const pos = new naver.maps.LatLng(S.lat, S.lng);
    const m = new naver.maps.Map(box, {
      center: pos, zoom: 15, minZoom: 9,
      scrollWheel: false, logoControl: true, mapDataControl: false,
      zoomControl: true, zoomControlOptions: { position: naver.maps.Position.RIGHT_CENTER }
    });
    new naver.maps.Marker({
      position: pos, map: m, title: S.name,
      icon: {
        content: `<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:6px">
            <div style="background:#2C3E35;color:#F9F8F3;padding:7px 14px;border-radius:100px;font:600 13px/1 Pretendard,system-ui,sans-serif;letter-spacing:.04em;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.18)">${S.name}</div>
            <div style="width:1px;height:14px;background:#2C3E35"></div>
            <div style="width:9px;height:9px;border-radius:50%;background:#2C3E35;margin-top:-4px"></div>
          </div>`,
        anchor: new naver.maps.Point(0, 0)
      }
    });
    const fb = $('.map-fb'); if (fb) fb.style.display = 'none';
    box.style.zIndex = '1';
  };
  sc.onerror = () => console.warn('[안느루] 네이버 지도 스크립트를 불러오지 못했습니다. Key ID를 확인하세요.');
  document.head.appendChild(sc);
}

/* ---------- 12. 부트 ---------- */
const boot = () => {
  hydrate(); loader(); curtain(); header(); accordion(); strip(); gallery(); cursor(); map();
  splitLines(); reveal(); parallax();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
addEventListener('load', () => { document.body.classList.add('is-ready'); });

})();
