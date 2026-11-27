/* حياة — محرك اللعبة (Pilot) */
(function () {
  'use strict';

  /* ---------- الحالة ---------- */
  const SAVE_KEY = 'hayah_save_v1';
  const fresh = () => ({ coins: 30, rep: 0, scenesDone: {}, keepsakes: [], city: [] });
  let S = fresh();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) S = Object.assign(fresh(), JSON.parse(raw));
  } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} };

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------- الصوت (مجاني: Web Speech API) ---------- */
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /^en(-|_)US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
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
    const r = $('hud-rep'); if (r) r.textContent = S.rep;
  }

  /* ---------- الخريطة ---------- */
  function renderMap() {
    hud();
    const wrap = $('map-nodes');
    wrap.innerHTML = '';
    SEASON1.scenes.forEach((sid, i) => {
      const sc = SCENES[sid];
      const done = !!S.scenesDone[sid];
      const unlocked = i === 0 || !!S.scenesDone[SEASON1.scenes[i - 1]];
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
    // أماكن مقفولة (تشويق للتوسعة)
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
    CITY_BUILDINGS.forEach(b => {
      const owned = S.city.includes(b.id);
      const gateOk = !b.needs || S.scenesDone[b.needs];
      const plot = el('div', 'plot' + (owned ? ' owned' : ''));
      plot.appendChild(el('div', 'b-emoji', owned ? b.emoji : '🏗️'));
      if (owned) {
        const sign = el('div', 'b-sign', esc(b.sign) + ' 🔊');
        sign.title = 'دوس واسمع';
        sign.onclick = () => speak(b.sign.charAt(0) + b.sign.slice(1).toLowerCase());
        plot.appendChild(sign);
        plot.appendChild(el('div', 'b-name', esc(b.name)));
      } else {
        plot.appendChild(el('div', 'b-name', esc(b.name)));
        const btn = el('button', 'btn small', gateOk ? `ابني بـ ${b.coins} 💰` : 'افتح ' + SCENES[b.needs].name + ' الأول');
        btn.disabled = !gateOk || S.coins < b.coins;
        btn.onclick = () => {
          if (S.coins < b.coins) return;
          S.coins -= b.coins; S.rep += 1; S.city.push(b.id); save(); renderCity();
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
    if (!S.keepsakes.length) {
      list.appendChild(el('p', 'empty', 'لسه مفيش تذكارات… اقرأ صح في المشاهد والأسرار هتفتحلك 🎁'));
      return;
    }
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

  function grantKeepsake(k) {
    if (k && !S.keepsakes.includes(k)) S.keepsakes.push(k);
  }

  /* ---------- المشهد ---------- */
  let run = null; // {scene, idx, branch}

  function startScene(sid) {
    run = { scene: SCENES[sid], idx: 0, branch: null };
    $('scene-place').textContent = SCENES[sid].emoji + ' ' + SCENES[sid].name;
    $('scene-log').innerHTML = '';
    $('scene-actions').innerHTML = '';
    hud();
    show('screen-scene');
    step();
  }

  function next() { run.idx++; step(); }

  function step() {
    while (run && run.idx < run.scene.steps.length) {
      const st = run.scene.steps[run.idx];
      if (st.id && st.id !== run.branch) { run.idx++; continue; } // فرع تاني
      return render(st);
    }
  }

  function addMsg(cls, who, en, ar) {
    const log = $('scene-log');
    const m = el('div', 'msg ' + cls);
    if (who) {
      const c = CHARACTERS[who];
      m.appendChild(el('div', 'who', c.emoji + ' ' + esc(c.name)));
    }
    if (en) {
      const row = el('div');
      const span = el('span', 'en', esc(en));
      row.appendChild(span);
      const h = el('button', 'hear', '🔊');
      h.onclick = (e) => { e.stopPropagation(); speak(en); };
      row.appendChild(h);
      m.appendChild(row);
    }
    if (ar) m.appendChild(el('div', 'ar', esc(ar)));
    log.appendChild(m);
    m.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return m;
  }

  function rewardMsg(txt, good) {
    addMsg('reward ' + (good === false ? 'bad' : 'good'), null, null, txt);
  }
  function addCoins(n) { S.coins = Math.max(0, S.coins + n); save(); hud(); }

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
      addMsg('narrator', null, null, st.ar);
      continueBtn(null, next);
      return;
    }

    /* --- كلام شخصية --- */
    if (st.t === 'say') {
      addMsg('char', st.who, st.en);
      speak(st.en);
      continueBtn(null, next);
      return;
    }

    /* --- اللاعب بيرد (اختيار منطوق) --- */
    if (st.t === 'choice') {
      act.appendChild(el('div', 'q-prompt', esc(st.prompt)));
      st.options.forEach((o, oi) => {
        const row = el('div', 'opt');
        const hear = el('button', 'btn small', '🔊');
        hear.onclick = () => speak(o.en);
        const pick = el('button', 'btn pick', esc(o.en));
        pick.onclick = () => {
          if (st.mustRead && oi !== st.mustRead.answer) {
            addCoins(st.mustRead.coins || -10);
            rewardMsg('❌ ' + st.mustRead.wrongNote, false);
            return; // حاول تاني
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
      const log = $('scene-log');
      const card = el('div', 'msg artifact ' + (st.kind || 'paper'));
      card.appendChild(el('div', 'a-title', esc(st.title)));
      st.lines.forEach(l => card.appendChild(el('div', 'a-line', esc(l))));
      const hear = el('button', 'btn small a-hear', '🔊 اسمعها دلوقتي (بعد ما قريت)');
      hear.onclick = () => speak(st.title.replace(/[^A-Za-z ]/g, '') + '. ' + st.lines.join('. '));
      card.appendChild(hear);
      log.appendChild(card);
      card.scrollIntoView({ behavior: 'smooth', block: 'end' });

      act.appendChild(el('div', 'q-prompt', '📖 اقرأ وجاوب: ' + esc(st.q)));
      st.options.forEach(o => {
        const row = el('div', 'opt ar');
        const pick = el('button', 'btn pick', esc(o.ar));
        pick.onclick = () => {
          card.classList.add('revealed');
          act.innerHTML = '';
          if (o.correct) {
            addCoins(st.right.coins || 0);
            grantKeepsake(st.right.keepsake);
            rewardMsg('✅ قراءة صح! +' + (st.right.coins || 0) + ' 💰');
            if (st.right.say) { addMsg('char', st.who || null, st.right.say); speak(st.right.say); }
            if (st.right.keepsake) rewardMsg('🎁 تذكار جديد: ' + KEEPSAKES[st.right.keepsake].name);
          } else {
            addCoins(st.wrong.coins || 0);
            rewardMsg('❌ قرأت غلط. ' + (st.wrong.wrongNote || ''), false);
            if (st.wrong.say) { addMsg('char', st.who || null, st.wrong.say); speak(st.wrong.say); }
          }
          save();
          continueBtn(null, next);
        };
        row.appendChild(pick);
        act.appendChild(row);
      });
      return;
    }

    /* --- ترتيب كلمات --- */
    if (st.t === 'arrange') {
      act.appendChild(el('div', 'q-prompt', '\u270d\ufe0f ' + esc(st.prompt)));
      const zone = el('div', 'tiles-answer');
      const bank = el('div', 'tiles-bank');
      act.appendChild(zone); act.appendChild(bank);
      // كل تايل ليها id فريد عشان التكرار يشتغل صح
      let all = st.words.concat(st.extra || []).map((w, i) => ({ w: w, id: i }));
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      const chosen = [];
      function check() {
        if (chosen.length !== st.words.length) return;
        const attempt = chosen.map(c => c.w).join(' ');
        if (attempt.toLowerCase() === st.answer.toLowerCase()) {
          addCoins(st.coins || 0);
          addMsg('player', null, attempt);
          rewardMsg('\u2705 \u062c\u0645\u0644\u0629 \u0645\u0638\u0628\u0648\u0637\u0629! +' + (st.coins || 0) + ' \ud83e\ude99');
          speak(attempt);
          act.innerHTML = '';
          continueBtn(null, next);
        } else {
          rewardMsg('\u274c \u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0645\u0634 \u0645\u0638\u0628\u0648\u0637\u2026 \u062c\u0631\u0628 \u062a\u0627\u0646\u064a', false);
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
      act.appendChild(el('div', 'q-prompt', '⌨️ ' + esc(st.prompt)));
      const input = el('input', 'type-input');
      input.type = 'text'; input.autocomplete = 'off'; input.placeholder = 'Type here…';
      const go = el('button', 'btn gold big', 'تم ✔');
      const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
      let tries = 0;
      const check = () => {
        const v = norm(input.value);
        if (st.accept.some(a => norm(a) === v)) {
          addCoins(st.coins || 0);
          addMsg('player', null, input.value.trim());
          rewardMsg('✅ كتبتها بنفسك! +' + (st.coins || 0) + ' 💰');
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
      return;
    }

    /* --- نهاية المشهد --- */
    if (st.t === 'end') {
      const r = st.reward || {};
      addCoins(r.coins || 0);
      S.rep += r.rep || 0;
      grantKeepsake(r.keepsake);
      S.scenesDone[run.scene.id] = true;
      save();
      addMsg('narrator', null, null, '🎬 ' + st.summary);
      rewardMsg(`🏆 مكافأة المشهد: +${r.coins || 0} 💰 ${r.rep ? '• +' + r.rep + ' ⭐' : ''}`);
      if (r.keepsake) rewardMsg('🎁 تذكار جديد: ' + KEEPSAKES[r.keepsake].name);
      const act2 = $('scene-actions');
      act2.innerHTML = '';
      if (run.scene.next) {
        const b = el('button', 'btn gold big', 'المشهد الجاي: ' + SCENES[run.scene.next].emoji + ' ' + SCENES[run.scene.next].name);
        b.onclick = () => startScene(run.scene.next);
        act2.appendChild(b);
      } else {
        act2.appendChild(el('div', 'q-prompt', '🌇 نهاية الحلقات المتاحة — ابني مدينتك واستنى الموسم الجاي!'));
      }
      const mapB = el('button', 'btn ghost', '🗺️ الخريطة');
      mapB.onclick = () => { renderMap(); show('screen-map'); };
      const cityB = el('button', 'btn ghost', '🏙️ مدينتك');
      cityB.onclick = () => { renderCity(); show('screen-city'); };
      act2.appendChild(cityB); act2.appendChild(mapB);
      return;
    }
  }

  /* ---------- ربط الأزرار ---------- */
  $('btn-start').onclick = () => { S = fresh(); save(); renderMap(); show('screen-map'); };
  const cont = $('btn-continue');
  if (Object.keys(S.scenesDone).length || S.coins !== 30 || S.keepsakes.length || S.city.length) {
    cont.onclick = () => { renderMap(); show('screen-map'); };
  } else {
    cont.style.display = 'none';
  }
  $('btn-city').onclick = () => { renderCity(); show('screen-city'); };
  $('btn-keepsakes').onclick = () => { renderKeepsakes(); show('screen-keepsakes'); };
  $('btn-back-map').onclick = () => { renderMap(); show('screen-map'); };
  $('btn-back-map-2').onclick = () => { renderMap(); show('screen-map'); };
  $('btn-exit-scene').onclick = () => { run = null; renderMap(); show('screen-map'); };

  /* ---------- اختصارات معاينة بالهاش (#map / #city / #scene=ID) ---------- */
  const h = location.hash || '';
  if (h === '#map') { renderMap(); show('screen-map'); }
  else if (h === '#city') { renderCity(); show('screen-city'); }
  else if (h === '#keepsakes') { renderKeepsakes(); show('screen-keepsakes'); }
  else if (h.indexOf('#scene=') === 0 && SCENES[h.slice(7)]) { startScene(h.slice(7)); }
  else if (h.indexOf('#shot=') === 0) {
    const parts = h.slice(6).split(':');
    const sc = SCENES[parts[0]];
    if (sc) {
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
    startScene('pyramids');
    const driver = setInterval(() => {
      try {
        if (!run) return;
        const st = run.scene.steps[run.idx];
        if (!st) return;
        if (st.t === 'end') {
          LOG.push('end:' + run.scene.id + ' coins=' + S.coins);
          if (run.scene.id === 'airport') {
            clearInterval(driver);
            const pre = document.createElement('pre');
            pre.id = 'testlog';
            pre.textContent = JSON.stringify({ coins: S.coins, rep: S.rep, keepsakes: S.keepsakes, done: S.scenesDone, log: LOG }, null, 1);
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
        if (st.t === 'narrator' || st.t === 'say') {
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
        } else if (st.t === 'typing') {
          const inp = act.querySelector('input');
          if (inp) { inp.value = st.accept[0]; act.querySelector('button').click(); }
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

