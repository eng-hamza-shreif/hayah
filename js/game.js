/* حياة — محرك اللعبة (v2) */
(function () {
  'use strict';

  /* ---------- الحالة ---------- */
  const SAVE_KEY = 'hayah_save_v2';
  const fresh = () => ({ coins: 30, rep: 0, level: 1, streak: 0, wrongs: 0, scenesDone: {}, keepsakes: [], city: [], char: null, path: null });
  let S = fresh();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) S = Object.assign(fresh(), JSON.parse(raw));
  } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} };

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const AR_NUM = ['٠', '١', '٢', '٣'];
  const hero = () => heroById(S.char);
  const path = () => pathById(S.path);

  /* ---------- الصوت (مجاني: Web Speech API) ---------- */
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /^en(-|_)US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speak(en, cb) {
    if (!('speechSynthesis' in window)) { if (cb) cb(); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(en);
      u.lang = 'en-US'; u.rate = 0.92;
      if (voice) u.voice = voice;
      if (cb) u.onend = cb;
      speechSynthesis.speak(u);
    } catch (e) { if (cb) cb(); }
  }

  /* ---------- تنقل الشاشات ---------- */
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $(id).classList.add('active');
    window.scrollTo(0, 0);
  }
  function hud() {
    ['hud-coins', 'hud-coins-2', 'hud-coins-3'].forEach(i => { const n = $(i); if (n) n.textContent = S.coins; });
    ['hud-level', 'hud-level-2'].forEach(i => { const n = $(i); if (n) n.textContent = AR_NUM[S.level] || S.level; });
    const r = $('hud-rep'); if (r) r.textContent = S.rep;
  }
  function flashCoins() {
    document.querySelectorAll('.hud-item').forEach(n => { n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); });
  }

  /* ---------- فلوس ومستوى ومهارات ---------- */
  function addReward(n) {
    const bonus = hero().skill === 'charm' && n > 0 ? 5 : 0;
    S.coins = Math.max(0, S.coins + n + bonus);
    save(); hud(); flashCoins();
  }
  function addPenalty(n) { // n سالب
    const cut = hero().skill === 'wits' ? Math.ceil(n / 2) : n;
    S.coins = Math.max(0, S.coins + cut);
    save(); hud(); flashCoins();
    return cut;
  }
  function levelCheck(good) {
    if (good) {
      S.streak++; S.wrongs = 0;
      if (S.streak >= 3 && S.level < 3) {
        S.level++; S.streak = 0;
        addMsg('levelup', null, null, '🎚️ مستوى قراءتك اترفع لـ ' + AR_NUM[S.level] + '! التحديات هتبقى أصعب شوية… من غير ما تحس');
      }
    } else {
      S.streak = 0; S.wrongs++;
      if (S.wrongs >= 2 && S.level > 1) {
        S.level--; S.wrongs = 0;
        addMsg('narrator', null, null, 'خدناها بهدوء… الراجعة الجاية هتبقى أبسط شوية 😉');
      }
    }
    save(); hud();
  }

  /* ---------- الخريطة ---------- */
  function renderMap() {
    hud();
    const w = $('whoami');
    w.innerHTML = '';
    const wf = el('div', 'w-face'); wf.innerHTML = face(hero().id);
    w.appendChild(wf);
    const wi = el('div');
    wi.appendChild(el('div', 'w-name', esc(hero().name) + ' — ' + esc(hero().personality)));
    wi.appendChild(el('div', 'w-path', esc(path().name) + ' • ' + esc(hero().skillName)));
    w.appendChild(wi);

    const wrap = $('map-nodes');
    wrap.innerHTML = '';
    const scenes = path().scenes;
    scenes.forEach((sid, i) => {
      const sc = SCENES[sid];
      const done = !!S.scenesDone[sid];
      const unlocked = i === 0 || !!S.scenesDone[scenes[i - 1]];
      const node = el('div', 'node' + (done ? ' done' : '') + (unlocked ? '' : ' locked'));
      node.appendChild(el('div', 'emoji', sc.emoji));
      const info = el('div', 'info');
      info.appendChild(el('div', 'name', esc(sc.name)));
      info.appendChild(el('div', 'desc', esc(sc.desc)));
      node.appendChild(info);
      node.appendChild(el('div', 'state', done ? '✅' : (unlocked ? '▶' : '🔒')));
      if (unlocked) node.onclick = () => startScene(sid);
      wrap.appendChild(node);
    });
    ['🏖️ الإسكندرية — قريباً', '🌍 مدينة جديدة ولغة جديدة — قريباً'].forEach(t => {
      const node = el('div', 'node locked');
      node.appendChild(el('div', 'emoji', t.split(' ')[0]));
      const info = el('div', 'info');
      info.appendChild(el('div', 'name', esc(t.substring(t.indexOf(' ') + 1))));
      node.appendChild(info);
      node.appendChild(el('div', 'state', '🔒'));
      wrap.appendChild(node);
    });
  }

  /* ---------- المدينة ---------- */
  function renderCity() {
    hud();
    const grid = $('city-grid');
    grid.innerHTML = '';
    const disc = hero().skill === 'hustle' ? 0.9 : 1;
    CITY_BUILDINGS.forEach(b => {
      const owned = S.city.includes(b.id);
      const gateOk = !b.needs || S.scenesDone[b.needs];
      const price = Math.ceil(b.coins * disc);
      const plot = el('div', 'plot' + (owned ? ' owned' : ''));
      plot.appendChild(el('div', 'b-emoji', owned ? b.emoji : '🏗️'));
      if (owned) {
        const sign = el('div', 'b-sign', esc(b.sign) + ' 🔊');
        sign.onclick = () => speak(b.sign.charAt(0) + b.sign.slice(1).toLowerCase());
        plot.appendChild(sign);
        plot.appendChild(el('div', 'b-name', esc(b.name)));
      } else {
        plot.appendChild(el('div', 'b-name', esc(b.name)));
        const btn = el('button', 'btn small', gateOk ? `ابني بـ ${price} 💰` : 'افتح ' + SCENES[b.needs].name + ' الأول');
        btn.disabled = !gateOk || S.coins < price;
        btn.onclick = () => {
          if (S.coins < price) return;
          S.coins -= price; S.rep += 1; S.city.push(b.id); save(); renderCity();
        };
        plot.appendChild(btn);
      }
      grid.appendChild(plot);
    });
  }

  /* ---------- التذكارات ---------- */
  function renderKeepsakes() {
    const list = $('keepsake-list');
    list.innerHTML = '';
    if (!S.keepsakes.length) { list.appendChild(el('p', 'empty', 'لسه مفيش تذكارات… اقرأ صح في المشاهد والأسرار هتفتحلك 🎁')); return; }
    S.keepsakes.forEach(k => {
      const kx = KEEPSAKES[k]; if (!kx) return;
      const row = el('div', 'keepsake');
      row.appendChild(el('div', 'k-emoji', kx.emoji));
      const info = el('div');
      info.appendChild(el('div', 'k-name', esc(kx.name)));
      info.appendChild(el('div', 'k-story', esc(kx.story)));
      row.appendChild(info);
      list.appendChild(row);
    });
  }
  function grantKeepsake(k) { if (k && !S.keepsakes.includes(k)) S.keepsakes.push(k); }

  /* ---------- إنشاء الشخصية ---------- */
  let selHero = null, selPath = null;
  function renderCreate() {
    const hc = $('hero-cards'); hc.innerHTML = '';
    HEROES.forEach(h => {
      const card = el('div', 'hero-card' + (selHero === h.id ? ' sel' : ''));
      const f = el('div', 'h-face'); f.innerHTML = face(h.id);
      card.appendChild(f);
      const info = el('div');
      info.appendChild(el('div', 'h-name', esc(h.name)));
      info.appendChild(el('div', 'h-pers', esc(h.personality) + ' — ' + esc(h.catchline)));
      info.appendChild(el('span', 'h-skill', '✨ ' + esc(h.skillName) + ': ' + esc(h.skillDesc)));
      card.appendChild(info);
      card.onclick = () => { selHero = h.id; renderCreate(); };
      hc.appendChild(card);
    });
    const pc = $('path-cards'); pc.innerHTML = '';
    PATHS.forEach(p => {
      const card = el('div', 'path-card' + (selPath === p.id ? ' sel' : ''));
      card.appendChild(el('div', 'p-name', esc(p.name)));
      card.appendChild(el('div', 'p-desc', esc(p.desc)));
      card.onclick = () => { selPath = p.id; renderCreate(); };
      pc.appendChild(card);
    });
    $('btn-begin').disabled = !(selHero && selPath);
  }

  /* ---------- المشهد ---------- */
  let run = null;

  function setStage(sid) {
    $('stage-bg').innerHTML = (SCENE_BGS[sid] || bgPyramids)();
    const h = $('stage-hero'); h.innerHTML = face(hero().id);
    $('stage-char').innerHTML = '';
  }
  function stageTalk(who) {
    const c = $('stage-char'), h = $('stage-hero');
    c.classList.remove('talking'); h.classList.remove('talking');
    if (who === '__hero') { h.classList.add('talking'); }
    else if (who) {
      c.innerHTML = face(who);
      c.classList.add('talking');
    }
  }

  function startScene(sid) {
    run = { scene: SCENES[sid], idx: 0, branch: null };
    $('scene-place').textContent = SCENES[sid].emoji + ' ' + SCENES[sid].name;
    $('scene-log').innerHTML = '';
    $('scene-actions').innerHTML = '';
    setStage(sid);
    hud();
    show('screen-scene');
    step();
  }
  function next() { run.idx++; step(); }
  function step() {
    while (run && run.idx < run.scene.steps.length) {
      const st = run.scene.steps[run.idx];
      if (st.id && st.id !== run.branch) { run.idx++; continue; }
      // أول سرد: نكهة حسب المسار
      if (run.idx === 0 && st.t === 'narrator' && run.scene.introByPath && run.scene.introByPath[S.path]) {
        return render(Object.assign({}, st, { ar: run.scene.introByPath[S.path] }));
      }
      return render(st);
    }
  }

  function addMsg(cls, who, en, ar) {
    const log = $('scene-log');
    const m = el('div', 'msg ' + cls);
    if (who) {
      const c = CHARACTERS[who];
      const wrow = el('div', 'who');
      wrow.innerHTML = '<span class="face">' + face(who) + '</span>' + esc(c.name);
      m.appendChild(wrow);
    }
    if (en) {
      const row = el('div');
      row.appendChild(el('span', 'en', esc(en)));
      const hBtn = el('button', 'hear', '🔊');
      hBtn.onclick = (e) => { e.stopPropagation(); speak(en); };
      row.appendChild(hBtn);
      m.appendChild(row);
    }
    if (ar) m.appendChild(el('div', 'ar', esc(ar)));
    log.appendChild(m);
    m.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return m;
  }
  function rewardMsg(txt, good) { addMsg('reward ' + (good === false ? 'bad' : 'good'), null, null, txt); }
  function continueBtn(txt, fn) {
    const act = $('scene-actions');
    act.innerHTML = '';
    const b = el('button', 'btn gold big', txt || 'كمّل ◀');
    b.onclick = fn;
    act.appendChild(b);
    b.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function render(st) {
    const act = $('scene-actions');
    act.innerHTML = '';

    /* --- سرد --- */
    if (st.t === 'narrator') {
      stageTalk(null);
      addMsg('narrator', null, null, st.ar);
      continueBtn(null, next);
      return;
    }

    /* --- كلام شخصية --- */
    if (st.t === 'say') {
      stageTalk(st.who);
      addMsg('char', st.who, st.en);
      speak(st.en);
      continueBtn(null, next);
      return;
    }

    /* --- اللاعب بيرد (اختيار منطوق) --- */
    if (st.t === 'choice') {
      stageTalk('__hero');
      act.appendChild(el('div', 'q-prompt', esc(st.prompt)));
      st.options.forEach((o, oi) => {
        const row = el('div', 'opt');
        const hear = el('button', 'btn small', '🔊');
        hear.onclick = () => speak(o.en);
        const pick = el('button', 'btn pick', esc(o.en));
        pick.onclick = () => {
          if (st.mustRead && oi !== st.mustRead.answer) {
            const lost = addPenalty(st.mustRead.coins || -10);
            rewardMsg('❌ ' + st.mustRead.wrongNote + ' (' + lost + ' 💰)', false);
            levelCheck(false);
            return;
          }
          addMsg('player', null, o.en);
          speak(o.en);
          if (o.go) run.branch = o.go;
          next();
        };
        row.appendChild(hear); row.appendChild(pick);
        act.appendChild(row);
      });
      return;
    }

    /* --- ورقة مكتوبة + سؤال قراءة --- */
    if (st.t === 'artifact') {
      stageTalk(null);
      const log = $('scene-log');
      const card = el('div', 'msg artifact ' + (st.kind || 'paper'));
      card.appendChild(el('div', 'a-title', esc(st.title)));
      st.lines.forEach((l, li) => card.appendChild(el('div', 'a-line' + (li === st.keyLine ? ' keyline' : ''), esc(l))));
      const hear = el('button', 'btn small a-hear', '🔊 اسمعها دلوقتي (بعد ما قريت)');
      hear.onclick = () => speak(st.title.replace(/[^A-Za-z ]/g, '') + '. ' + st.lines.join('. '));
      card.appendChild(hear);
      log.appendChild(card);
      card.scrollIntoView({ behavior: 'smooth', block: 'end' });

      act.appendChild(el('div', 'q-prompt', '📖 اقرأ وجاوب: ' + esc(st.q)));
      if (S.level === 1 && st.keyLine != null) {
        const hint = el('button', 'btn ghost small', '💡 مساعدة: وريني السطر المهم');
        hint.onclick = () => {
          const lines = card.querySelectorAll('.a-line');
          if (lines[st.keyLine]) lines[st.keyLine].classList.add('key');
          hint.remove();
        };
        act.appendChild(hint);
      }
      st.options.forEach(o => {
        const row = el('div', 'opt ar');
        const pick = el('button', 'btn pick', esc(o.ar));
        pick.onclick = () => {
          card.classList.add('revealed');
          act.innerHTML = '';
          if (o.correct) {
            addReward(st.right.coins || 0);
            grantKeepsake(st.right.keepsake);
            rewardMsg('✅ قراءة صح! +' + (st.right.coins || 0) + (hero().skill === 'charm' ? '+5' : '') + ' 💰');
            if (st.right.say) { stageTalk(st.who || null); addMsg('char', st.who || null, st.right.say); speak(st.right.say); }
            if (st.right.keepsake) rewardMsg('🎁 تذكار جديد: ' + KEEPSAKES[st.right.keepsake].name);
            levelCheck(true);
          } else {
            const lost = addPenalty(st.wrong.coins || 0);
            rewardMsg('❌ قرأت غلط. ' + (st.wrong.wrongNote || '') + (lost ? ' (' + lost + ' 💰)' : ''), false);
            if (st.wrong.say) { stageTalk(st.who || null); addMsg('char', st.who || null, st.wrong.say); speak(st.wrong.say); }
            levelCheck(false);
          }
          save();
          continueBtn(null, next);
        };
        row.appendChild(pick);
        act.appendChild(row);
      });
      return;
    }

    /* --- ترتيب كلمات (وفي المستوى ٣: كتابة كاملة) --- */
    if (st.t === 'arrange') {
      stageTalk('__hero');
      if (S.level >= 3) {
        return renderTyping({
          prompt: 'اكتب الجملة كاملة بنفسك: (اللي المفروض تقولها)',
          accept: [st.answer], hint: st.answer, coins: st.coins, isArrange: true,
        });
      }
      act.appendChild(el('div', 'q-prompt', '✍️ ' + esc(st.prompt)));
      const zone = el('div', 'tiles-answer');
      const bank = el('div', 'tiles-bank');
      act.appendChild(zone); act.appendChild(bank);
      // المستوى ١: مفيش كلمات تخريب
      let all = st.words.concat(S.level >= 2 ? (st.extra || []) : []).map((w, i) => ({ w: w, id: i }));
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      const chosen = [];
      function check() {
        if (chosen.length !== st.words.length) return;
        const attempt = chosen.map(c => c.w).join(' ');
        if (attempt.toLowerCase() === st.answer.toLowerCase()) {
          addReward(st.coins || 0);
          addMsg('player', null, attempt);
          rewardMsg('✅ جملة مظبوطة! +' + (st.coins || 0) + ' 💰');
          speak(attempt);
          levelCheck(true);
          act.innerHTML = '';
          continueBtn(null, next);
        } else {
          rewardMsg('❌ الترتيب مش مظبوط… جرب تاني', false);
          levelCheck(false);
          chosen.length = 0;
          draw();
        }
      }
      function draw() {
        zone.innerHTML = ''; bank.innerHTML = '';
        const usedIds = chosen.map(c => c.id);
        chosen.forEach(c => {
          const t = el('button', 'tile in-answer', esc(c.w));
          t.onclick = () => { chosen.splice(chosen.indexOf(c), 1); draw(); };
          zone.appendChild(t);
        });
        all.forEach(c => {
          if (usedIds.includes(c.id)) return;
          const t = el('button', 'tile', esc(c.w));
          t.onclick = () => { chosen.push(c); draw(); check(); };
          bank.appendChild(t);
        });
      }
      draw();
      return;
    }

    /* --- كتابة بإيدك --- */
    if (st.t === 'typing') {
      stageTalk('__hero');
      return renderTyping(st);
    }

    /* --- نهاية المشهد --- */
    if (st.t === 'end') {
      const r = st.reward || {};
      addReward(r.coins || 0);
      S.rep += r.rep || 0;
      grantKeepsake(r.keepsake);
      S.scenesDone[run.scene.id] = true;
      save();
      addMsg('narrator', null, null, '🎬 ' + st.summary);
      rewardMsg(`🏆 مكافأة المشهد: +${r.coins || 0} 💰 ${r.rep ? '• +' + r.rep + ' ⭐' : ''}`);
      if (r.keepsake) rewardMsg('🎁 تذكار جديد: ' + KEEPSAKES[r.keepsake].name);
      const act2 = $('scene-actions');
      act2.innerHTML = '';
      const scenes = path().scenes;
      const myIdx = scenes.indexOf(run.scene.id);
      const nextSid = myIdx >= 0 && myIdx < scenes.length - 1 ? scenes[myIdx + 1] : null;
      if (nextSid) {
        const b = el('button', 'btn gold big', 'المشهد الجاي: ' + SCENES[nextSid].emoji + ' ' + SCENES[nextSid].name);
        b.onclick = () => startScene(nextSid);
        act2.appendChild(b);
      } else {
        act2.appendChild(el('div', 'q-prompt', '🌇 نهاية الحلقات المتاحة — ابني مدينتك واستنى الموسم الجاي!'));
      }
      const cityB = el('button', 'btn ghost', '🏙️ مدينتك');
      cityB.onclick = () => { renderCity(); show('screen-city'); };
      const mapB = el('button', 'btn ghost', '🗺️ الخريطة');
      mapB.onclick = () => { renderMap(); show('screen-map'); };
      act2.appendChild(cityB); act2.appendChild(mapB);
      return;
    }
  }

  function renderTyping(st) {
    const act = $('scene-actions');
    act.innerHTML = '';
    act.appendChild(el('div', 'q-prompt', '⌨️ ' + esc(st.prompt)));
    const input = el('input', 'type-input');
    input.type = 'text'; input.autocomplete = 'off'; input.placeholder = 'Type here…';
    const go = el('button', 'btn gold big', 'تم ✔');
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    let tries = 0;
    const check = () => {
      const v = norm(input.value);
      if (st.accept.some(a => norm(a) === v)) {
        addReward(st.coins || 0);
        addMsg('player', null, input.value.trim());
        rewardMsg('✅ كتبتها بنفسك! +' + (st.coins || 0) + ' 💰');
        levelCheck(true);
        act.innerHTML = '';
        continueBtn(null, next);
      } else {
        tries++;
        input.value = '';
        input.placeholder = tries >= 1 ? 'Hint: ' + (st.hint || '') : 'حاول تاني…';
        rewardMsg('❌ مش مظبوطة، بص على الورقة كويس', false);
      }
    };
    go.onclick = check;
    input.onkeydown = (e) => { if (e.key === 'Enter') check(); };
    act.appendChild(input); act.appendChild(go);
    input.focus();
  }

  /* ---------- ربط الأزرار ---------- */
  $('title-art').innerHTML = bgPyramids();
  $('btn-start').onclick = () => {
    S = fresh(); save();
    selHero = null; selPath = null;
    renderCreate(); show('screen-create');
  };
  const cont = $('btn-continue');
  if (S.char && (Object.keys(S.scenesDone).length || S.coins !== 30 || S.keepsakes.length || S.city.length)) {
    cont.onclick = () => { renderMap(); show('screen-map'); };
  } else {
    cont.style.display = 'none';
  }
  $('btn-begin').onclick = () => {
    S.char = selHero; S.path = selPath; save();
    renderMap(); show('screen-map');
  };
  $('btn-city').onclick = () => { renderCity(); show('screen-city'); };
  $('btn-keepsakes').onclick = () => { renderKeepsakes(); show('screen-keepsakes'); };
  $('btn-back-map').onclick = () => { renderMap(); show('screen-map'); };
  $('btn-back-map-2').onclick = () => { renderMap(); show('screen-map'); };
  $('btn-exit-scene').onclick = () => { run = null; renderMap(); show('screen-map'); };

  /* ---------- اختصارات معاينة بالهاش ---------- */
  const h = location.hash || '';
  if (h === '#map') { S.char = S.char || 'omar'; S.path = S.path || 'guide'; renderMap(); show('screen-map'); }
  else if (h === '#city') { S.char = S.char || 'omar'; S.path = S.path || 'guide'; renderCity(); show('screen-city'); }
  else if (h === '#create') { renderCreate(); show('screen-create'); }
  else if (h === '#keepsakes') { renderKeepsakes(); show('screen-keepsakes'); }
  else if (h.indexOf('#scene=') === 0 && SCENES[h.slice(7)]) { S.char = S.char || 'omar'; S.path = S.path || 'guide'; startScene(h.slice(7)); }
  else if (h.indexOf('#shot=') === 0) {
    const parts = h.slice(6).split(':');
    const sc = SCENES[parts[0]];
    if (sc) {
      S.char = S.char || 'omar'; S.path = S.path || 'guide';
      if (parts[3]) S.level = parseInt(parts[3], 10) || 1;
      startScene(parts[0]);
      run.idx = parseInt(parts[1] || '0', 10);
      if (parts[2]) run.branch = parts[2];
      step();
    }
  }

  /* ---------- وضع اختبار آلي (داخلي): #test / #testwrong ---------- */
  if (h === '#test' || h === '#testwrong') {
    const WRONG = h === '#testwrong';
    const LOG = [];
    S.char = 'omar'; S.path = 'guide'; // عمر: مفيش مكافآت إضافية، الحسبة ثابتة
    startScene('pyramids');
    const driver = setInterval(() => {
      try {
        if (!run) return;
        const st = run.scene.steps[run.idx];
        if (!st) return;
        if (st.t === 'end') {
          LOG.push('end:' + run.scene.id + ' coins=' + S.coins + ' lvl=' + S.level);
          if (run.scene.id === 'airport') {
            clearInterval(driver);
            const pre = document.createElement('pre');
            pre.id = 'testlog';
            pre.textContent = JSON.stringify({ coins: S.coins, rep: S.rep, level: S.level, keepsakes: S.keepsakes, done: S.scenesDone, log: LOG }, null, 1);
            document.body.appendChild(pre);
            return;
          }
          const btns = $('scene-actions').querySelectorAll('button');
          if (btns[0]) btns[0].click();
          return;
        }
        if (st.id && st.id !== run.branch) return;
        LOG.push(st.t + (st.id ? ':' + st.id : ''));
        const act = $('scene-actions');
        const typingInput = act.querySelector('input.type-input');
        if (typingInput) { // typing أو arrange-ككتابة في المستوى ٣
          typingInput.value = st.accept ? st.accept[0] : st.answer;
          act.querySelector('button.btn.gold').click();
          setTimeout(() => { const b = act.querySelector('button.btn.gold'); if (b) b.click(); }, 120);
        } else if (st.t === 'narrator' || st.t === 'say') {
          const b = act.querySelector('button'); if (b) b.click();
        } else if (st.t === 'choice') {
          let idx = 0;
          if (st.mustRead) {
            window.__mr = window.__mr || {};
            const k = run.scene.id + '_' + run.idx;
            const tried = window.__mr[k] || 0;
            if (WRONG && tried === 0) { idx = (st.mustRead.answer + 1) % st.options.length; window.__mr[k] = 1; }
            else idx = st.mustRead.answer;
          } else { const gi = st.options.findIndex(o => o.go === (WRONG ? 'busy' : 'help')); idx = gi >= 0 ? gi : 0; }
          const picks = act.querySelectorAll('.opt .pick');
          if (picks[idx]) picks[idx].click();
        } else if (st.t === 'artifact') {
          let idx = st.options.findIndex(o => o.correct);
          if (WRONG) idx = (idx + 1) % st.options.length;
          const picks = act.querySelectorAll('.opt .pick');
          if (picks[idx]) picks[idx].click();
          setTimeout(() => { const b = act.querySelector('button'); if (b) b.click(); }, 120);
        } else if (st.t === 'arrange') {
          const tiles = act.querySelectorAll('.tiles-bank .tile');
          const clicked = new Set();
          st.words.forEach(w => {
            for (let i = 0; i < tiles.length; i++) {
              if (!clicked.has(i) && tiles[i].textContent === w) { clicked.add(i); tiles[i].click(); break; }
            }
          });
          setTimeout(() => { const b = act.querySelector('button.btn.gold'); if (b) b.click(); }, 120);
        }
      } catch (e) {
        clearInterval(driver);
        const pre = document.createElement('pre');
        pre.id = 'testlog';
        pre.textContent = 'DRIVER ERROR: ' + e.message + ' | LOG: ' + LOG.join(',');
        document.body.appendChild(pre);
      }
    }, 200);
  }
})();
