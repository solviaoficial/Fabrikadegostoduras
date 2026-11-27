/* Fabrika das Gostosuras — interações */
/* ===== Google Analytics 4 =====
   ID de medição do GA4 (ex.: "G-ABC123XYZ"). Vazio = desativado. */
const GA_ID = 'G-BV7DDENNVC';
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
if (GA_ID) {
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  gtag('js', new Date()); gtag('config', GA_ID);
}
function track(name, params){ try { if (GA_ID) gtag('event', name, params || {}); } catch(e){} }
// cliques no WhatsApp viram conversão (generate_lead)
document.addEventListener('click', e => {
  const a = e.target.closest('.wa-link');
  if (a) track('generate_lead', { method: 'whatsapp', intent: a.dataset.intent || 'pedido', location: (a.closest('section')||{}).id || 'topo' });
  if (e.target.closest('a[href*="instagram.com"]')) track('click_instagram');
});

const WA = '5511994537771';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* faixa */
const words = ['Salgados', 'Doces', 'Celebrações', 'Produção própria', 'Encomendas', 'Kits festa', 'Mesas de sobremesas'];
(function(){ let h = ''; for (let k = 0; k < 4; k++) words.forEach((w, i) => h += `<span>${w}</span><i class="${i % 3 === 2 ? 't' : ''}"></i>`); $('#m1').innerHTML = h; })();

/* ===== Comanda ===== */
const ITEMS = [
  ['Salgados fritos', [['coxinha', 'Coxinha de frango'], ['queijo', 'Bolinha de queijo'], ['kibe', 'Kibe'], ['risole', 'Risole']]],
  ['Salgados assados', [['pizza', 'Mini pizza'], ['empada', 'Empada'], ['esfiha', 'Esfiha']]],
  ['Doces', [['brigadeiro', 'Brigadeiros'], ['finos', 'Doces finos']]],
];
const q = {}, names = {};
const box = $('#items');
ITEMS.forEach(([g, list]) => {
  const t = document.createElement('div'); t.className = 'group-t'; t.textContent = g; box.appendChild(t);
  list.forEach(([k, n]) => {
    q[k] = 0; names[k] = n;
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<div class="nm">${n}<small>de 25 em 25 unidades</small></div><div class="qty"><button type="button" aria-label="Menos ${n}" data-d="-25">−</button><output aria-live="polite">0</output><button type="button" aria-label="Mais ${n}" data-d="25">+</button></div>`;
    d.querySelectorAll('button').forEach(b => b.onclick = () => { q[k] = Math.max(0, Math.min(3000, q[k] + +b.dataset.d)); d.querySelector('output').textContent = q[k]; render(k); });
    box.appendChild(d);
  });
});
const ex = { receber: '', extras: [] };
$$('[data-k]').forEach(c => c.querySelectorAll('.chip').forEach(b => b.onclick = () => { c.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); ex[c.dataset.k] = b.textContent; render(); }));
$$('[data-multi]').forEach(c => c.querySelectorAll('.chip').forEach(b => b.onclick = () => { b.classList.toggle('on'); ex.extras = [...c.querySelectorAll('.chip.on')].map(x => x.textContent); render(); }));
$('#data').oninput = () => render(); $('#nome').oninput = () => render();
let prev = new Set();
const fmt = v => { if (!v) return ''; const [y, m, d] = v.split('-'); return `${d}/${m}/${y}`; };
function render(changed){
  const sel = Object.keys(q).filter(k => q[k] > 0);
  const lines = $('#rlines');
  let html = sel.map(k => `<div class="rline ${(!prev.has(k) || k === changed) ? 'new' : ''}"><span>${q[k]}× ${names[k]}</span><span>${q[k]} un.</span></div>`).join('');
  html += ex.extras.map(e => `<div class="rline"><span>Orçamento: ${e}</span><span>—</span></div>`).join('');
  lines.innerHTML = html || '<div class="rempty">Escolha seus itens</div>';
  prev = new Set(sel);
  const tot = sel.reduce((a, k) => a + q[k], 0);
  $('#rtotal').textContent = `${tot} un.`;
  const meta = []; if (ex.receber) meta.push('Receber: ' + ex.receber); if ($('#data').value) meta.push('Data: ' + fmt($('#data').value)); if ($('#nome').value.trim()) meta.push('Nome: ' + $('#nome').value.trim());
  $('#rmeta').innerHTML = meta.join('<br>');
  $('#rn').textContent = String(1 + tot % 9999).padStart(4, '0');
  const m = ['Olá, Fabrika! Vim pelo site e quero fazer um pedido 💜', ''];
  if (sel.length) { sel.forEach(k => m.push(`• ${q[k]}× ${names[k]}`)); m.push(`Total: ${tot} unidades`); }
  if (ex.extras.length) m.push('Também quero orçamento de: ' + ex.extras.join(', '));
  if (!sel.length && !ex.extras.length) m.push('Gostaria de saber sabores, valores e disponibilidade.');
  if (meta.length) { m.push(''); meta.forEach(x => m.push(x)); }
  if (sel.length || ex.extras.length) m.push('', 'Pode me passar valores e disponibilidade?');
  const base = 'https://wa.me/' + WA + '?text=';
  $$('.wa-link').forEach(a => {
    if (a.dataset.intent === 'orcamento' && !sel.length && !ex.extras.length) a.href = base + encodeURIComponent('Olá, Fabrika! Vim pelo site e quero um orçamento para a minha celebração (kit festa / mesa de sobremesas).');
    else a.href = base + encodeURIComponent(m.join('\n'));
  });
}
render();

/* ===== Movimento ===== */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = $('#bar');
addEventListener('scroll', () => bar.classList.toggle('solid', scrollY > 40), { passive: true });

if (window.gsap && window.ScrollTrigger && window.MotionPathPlugin && !reduce) {
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // hero
  gsap.from('.hero-logo', { y: 20, opacity: 0, duration: 1, ease: 'power3.out' });
  gsap.from('.hero-h .line>span', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: .1, delay: .15 });
  gsap.from('.hero-sub,.hero-ctas,.hero-facts', { y: 24, opacity: 0, duration: .9, stagger: .1, delay: .5, ease: 'power3.out' });
  gsap.fromTo('#phMain', { clipPath: 'inset(12% 12% 12% 12% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.4, ease: 'power3.inOut', delay: .2 });
  gsap.from('#phSec', { y: 60, opacity: 0, duration: 1.2, delay: .8, ease: 'power3.out' });
  gsap.from('.ph-tag', { scale: .8, opacity: 0, duration: .8, delay: 1.2, ease: 'back.out(1.8)' });
  gsap.to('#phMain img', { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#phSec', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

  // faixa com velocidade da rolagem
  const m1 = gsap.to('#m1', { xPercent: -25, ease: 'none', duration: 26, repeat: -1 });
  ScrollTrigger.create({ onUpdate: s => { const v = gsap.utils.clamp(-5, 5, s.getVelocity() / 300); gsap.to(m1, { timeScale: 1 + Math.abs(v), duration: .2, overwrite: true }); gsap.to(m1, { timeScale: 1, duration: 1, delay: .25 }); } });

  // rota da jornada
  const J = $('#jornada'), svg = $('#routeSvg');
  function buildRoute(){
    const W = J.offsetWidth, H = J.offsetHeight, stops = $$('.stop'), mob = W < 900;
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
    const pts = [[W / 2, $('.j-intro').offsetHeight * .95]];
    stops.forEach(s => { const right = !s.classList.contains('r'); pts.push([right ? W * (mob ? .87 : .78) : W * (mob ? .13 : .22), s.offsetTop + s.offsetHeight / 2]); });
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y1 - y0) * .5; d += ` C${x0},${y0 + my} ${x1},${y1 - my} ${x1},${y1}`; }
    ['#route', '#routeGhost', '#routeReveal'].forEach(id => $(id).setAttribute('d', d));
    const L = $('#routeReveal').getTotalLength(); $('#routeReveal').style.strokeDasharray = L; $('#routeReveal').style.strokeDashoffset = L;
  }
  buildRoute();
  gsap.timeline({ scrollTrigger: { trigger: '#jornada', start: 'top 40%', end: () => 'bottom-=' + (innerHeight * .5) + ' 40%', scrub: 1, invalidateOnRefresh: true, onRefreshInit: buildRoute } })
    .to('#traveler', { motionPath: { path: '#route', align: '#route', alignOrigin: [.5, .5] }, ease: 'none', duration: 1 }, 0)
    .to('#routeReveal', { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);

  const clock = $('#clock');
  function setClock(s){ $('#ctime').textContent = s.dataset.t; $('#clabel').textContent = s.dataset.l; const [h, m] = s.dataset.t.split(':').map(Number);
    gsap.to('#hh', { rotation: (h % 12) * 30 + m * .5, duration: .8, ease: 'back.out(1.6)' }); gsap.to('#mm', { rotation: m * 6 + h * 360, duration: .8, ease: 'back.out(1.6)' }); }
  $$('.stop').forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', toggleClass: 'active', onEnter: () => setClock(s), onEnterBack: () => setClock(s) }));
  ScrollTrigger.create({ trigger: '#jornada', start: 'top 50%', end: 'bottom 50%', onToggle: e => clock.classList.toggle('on', e.isActive) });
  $$('.stop .txt').forEach(t => gsap.from(t.children, { y: 44, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 75%' } }));
  $$('.stop .pic').forEach(p => gsap.fromTo(p, { clipPath: 'inset(0 0 100% 0 round 14px)' }, { clipPath: 'inset(0 0 0% 0 round 14px)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: p, start: 'top 85%' } }));

  // seções
  $$('.h2').forEach(h => gsap.from(h, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));
  gsap.from('.front', { y: 60, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.fronts', start: 'top 80%' } });
  gsap.from('.masc-wrap img', { y: 50, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '#fabi', start: 'top 70%' } });
  gsap.from('.pillar', { y: 30, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.pillars', start: 'top 85%' } });
  gsap.from('.item', { y: 24, opacity: 0, duration: .6, stagger: .04, ease: 'power3.out', scrollTrigger: { trigger: '#items', start: 'top 85%' } });
  gsap.from('#receipt', { yPercent: -20, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '#receipt', start: 'top 85%' } });
  gsap.from('#final h2,#final p,.final-btns', { y: 50, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '#final', start: 'top 65%' } });
  gsap.fromTo('#finalPh', { clipPath: 'inset(10% 10% 10% 10% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: '#finalPh', start: 'top 90%', end: 'center 60%', scrub: true } });
} else {
  $('#clock').classList.add('on');
}
