/* ==========================================================================
   Banyan & Bean — Brew Quiz
   HOW TO EDIT: change only the QUIZ block below.
   - Each answer's "s" gives points to result keys (araku, kaapi, chai, tonic, cortado).
   - To add a result, add a new key under "results" and award points to it in answers.
   - "item" / "pair" ids must match data-id values on menu.html so "Add to bag" works.
   ========================================================================== */
const QUIZ = {
  questions: [
    { q: "It's 8 AM in Hyderabad. What does your morning feel like?", a: [
      { t: "Slow. Newspaper, no notifications.", s: { araku: 2, chai: 1 } },
      { t: "Rushed. I need fuel, fast.", s: { kaapi: 2, cortado: 1 } },
      { t: "Post-workout. I've earned something good.", s: { cortado: 2, tonic: 1 } },
      { t: "What morning? I was up past midnight.", s: { tonic: 2, cortado: 1 } } ] },
    { q: "Which corner of the café is yours?", a: [
      { t: "Under the banyan, leaves overhead", s: { araku: 2, chai: 1 } },
      { t: "Indoor work zone, laptop and a power socket", s: { kaapi: 2, cortado: 1 } },
      { t: "Kota stone verandah, watching the rain", s: { chai: 2, kaapi: 1 } },
      { t: "A stool at the counter, near the roaster", s: { tonic: 1, araku: 1, cortado: 1 } } ] },
    { q: "Pick the flavour you can't resist.", a: [
      { t: "Jaggery and toasted almond", s: { araku: 2 } },
      { t: "Saffron and cardamom", s: { chai: 2 } },
      { t: "Dark chocolate and cinnamon", s: { cortado: 2 } },
      { t: "Tangy kokum and citrus", s: { tonic: 2 } },
      { t: "Roasted chicory, the classic", s: { kaapi: 2 } } ] },
    { q: "How's the Hyderabad weather treating you today?", a: [
      { t: "Sweltering. Give me ice.", s: { tonic: 2 } },
      { t: "Monsoon grey and glorious", s: { chai: 2, kaapi: 1 } },
      { t: "Pleasant winter morning", s: { araku: 1, cortado: 1 } },
      { t: "No idea. I'm indoors all day.", s: { kaapi: 1, cortado: 1 } } ] },
    { q: "Your perfect weekend plan?", a: [
      { t: "KBR Park walk, then a long brunch", s: { araku: 2, cortado: 1 } },
      { t: "A good book and nowhere to be", s: { chai: 2, araku: 1 } },
      { t: "Live music with friends", s: { tonic: 1, cortado: 1, kaapi: 1 } },
      { t: "A productive laptop sprint", s: { kaapi: 2, cortado: 1 } } ] },
    { q: "And your bake of choice?", a: [
      { t: "Flaky and buttery", s: { araku: 1, cortado: 1 } },
      { t: "Rich and chocolatey", s: { cortado: 1, kaapi: 1 } },
      { t: "Floral and nutty", s: { chai: 1, tonic: 1 } },
      { t: "Nothing fancy. The coffee is the star.", s: { araku: 1, kaapi: 1 } } ] }
  ],
  results: {
    araku: { name: "The Araku Purist", colour: "#f0a91f", blurb: "You like things clear, careful and unhurried. A single-estate pour-over lets the beans do the talking, with a buttery croissant on the side.",
      item: { id: "araku-pourover", name: "Araku Valley Pour-Over", price: 240 }, pair: { id: "osmania-croissant", name: "Osmania Butter Croissant", price: 190 } },
    kaapi: { name: "The Filter Kaapi Loyalist", colour: "#c2602d", blurb: "Strong, frothy and dependable. You know what you love and you love it brass-davara hot, with something chocolatey to keep you going.",
      item: { id: "filter-kaapi", name: "Classic Madras Filter Kaapi", price: 160 }, pair: { id: "espresso-brownie", name: "Espresso Walnut Brownie", price: 175 } },
    chai: { name: "The Irani Chai Romantic", colour: "#e07b8a", blurb: "You're here for the slow, soulful stuff: saffron, cardamom and a story. Settle in with a pot and a floral pastry.",
      item: { id: "irani-chai", name: "Zafrani Irani Chai Pot", price: 180 }, pair: { id: "pistachio-swirl", name: "Pistachio & Rose Swirl", price: 240 } },
    tonic: { name: "The Cold-Brew Wanderer", colour: "#5fc3a5", blurb: "Bright, curious and always up for something new. A kokum espresso tonic suits your restless energy, with a rich tart to ground it.",
      item: { id: "kokum-tonic", name: "Kokum & Espresso Tonic", price: 260 }, pair: { id: "ganache-tart", name: "70% Idukki Ganache Tart", price: 260 } },
    cortado: { name: "The Velvet Cortado Devotee", colour: "#d9a066", blurb: "Smooth, warm and quietly indulgent. Our cinnamon cortado is your comfort zone, best with a cardamom-dusted croissant.",
      item: { id: "cinnamon-cortado", name: "Jubilee Cinnamon Cortado", price: 210 }, pair: { id: "osmania-croissant", name: "Osmania Butter Croissant", price: 190 } }
  }
};

/* ---------- Engine (no need to edit below) ---------- */
(function () {
  "use strict";
  const root = document.getElementById("quiz");
  if (!root) return;
  const Q = QUIZ.questions, R = QUIZ.results;
  let i = 0, picks = [];

  const el = (html) => { root.innerHTML = html; root.classList.remove("swap"); void root.offsetWidth; root.classList.add("swap"); };
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function question() {
    const q = Q[i];
    el(`<div class="quiz-top"><span>Question ${i + 1} of ${Q.length}</span>
        <div class="quiz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.length}" aria-valuenow="${i}"><i style="width:${(i / Q.length) * 100}%"></i></div></div>
      <h2 class="quiz-q">${esc(q.q)}</h2>
      <div class="quiz-opts">${q.a.map((a, n) => `<button type="button" class="quiz-opt" data-n="${n}" style="--i:${n}"><b>${n + 1}</b><span>${esc(a.t)}</span></button>`).join("")}</div>
      ${i ? '<button type="button" class="quiz-back">← Back</button>' : ""}`);
    root.querySelectorAll(".quiz-opt").forEach((b) => b.addEventListener("click", () => choose(+b.dataset.n, b)));
    const back = root.querySelector(".quiz-back");
    if (back) back.addEventListener("click", () => { picks.pop(); i--; question(); });
    const first = root.querySelector(".quiz-opt"); if (first) first.focus({ preventScroll: true });
  }

  function choose(n, btn) {
    btn.classList.add("picked");
    root.querySelectorAll(".quiz-opt").forEach((b) => (b.disabled = true));
    picks[i] = n;
    setTimeout(() => { i++; i < Q.length ? question() : thinking(); }, 380);
  }

  function thinking() {
    el('<div class="quiz-wait"><div class="spin-bean"></div><p>Grinding your answers…</p></div>');
    setTimeout(result, 1400);
  }

  function result() {
    const score = {};
    picks.forEach((n, qi) => { const s = Q[qi].a[n].s; for (const k in s) score[k] = (score[k] || 0) + s[k]; });
    const ranked = Object.keys(R).sort((a, b) => (score[b] || 0) - (score[a] || 0));
    const total = Object.values(score).reduce((a, b) => a + b, 0) || 1;
    const top = ranked[0], r = R[top], run = R[ranked[1]];
    const pct = Math.round(62 + 36 * ((score[top] || 0) / total));
    const C = 2 * Math.PI * 52;
    const card = (x, label) => `<div class="res-item"><small>${label}</small><strong>${esc(x.name)}</strong><span>₹${x.price}</span></div>`;
    el(`<div class="quiz-result" style="--ac:${r.colour}">
      <div class="res-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-to="${C * (1 - pct / 100)}"/></svg><b>${pct}%</b><small>match</small></div>
      <span class="eyebrow">You are</span><h2>${esc(r.name)}</h2><p class="res-blurb">${esc(r.blurb)}</p>
      <div class="res-items">${card(r.item, "Your brew")}${card(r.pair, "Your bake")}</div>
      <div class="hero-cta"><button type="button" class="btn btn-primary" id="res-add">Add both to my pickup bag</button><a class="btn btn-secondary" href="contact.html#reserve">Reserve a table</a><button type="button" class="btn btn-secondary" id="res-again">Retake quiz</button></div>
      <p class="res-run">Close second: <strong>${esc(run.name)}</strong></p></div>`);
    requestAnimationFrame(() => requestAnimationFrame(() => { const c = root.querySelector(".fg"); if (c) c.style.strokeDashoffset = c.dataset.to; }));
    document.getElementById("res-again").addEventListener("click", () => { i = 0; picks = []; question(); });
    document.getElementById("res-add").addEventListener("click", () => {
      let bag = []; const K = "banyan_bean_bag_v1";
      try { bag = JSON.parse(localStorage.getItem(K)) || []; } catch (_) {}
      [r.item, r.pair].forEach((x) => { const f = bag.find((b) => b.id === x.id); f ? f.qty++ : bag.push({ id: x.id, name: x.name, price: x.price, qty: 1 }); });
      try { localStorage.setItem(K, JSON.stringify(bag)); } catch (_) {}
      location.href = "menu.html";
    });
  }

  document.addEventListener("keydown", (e) => {
    const b = root.querySelectorAll(".quiz-opt:not(:disabled)")[+e.key - 1];
    if (b && !e.metaKey && !e.ctrlKey) b.click();
  });
  question();
})();
