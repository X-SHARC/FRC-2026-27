/* FRC Yazılım Akademisi — çekirdek: içerik yardımcıları, router, ilerleme, arama, alıştırmalar */
const FRC = {units: [], L: [], byId: {}, W: {}, clean: []};
{
  const KEY = 'frc-akademi-v1';
  let S = {d: {}, q: {}, ck: {}};
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  FRC.S = S; FRC.save = save;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const attr = o => esc(JSON.stringify(o));
  FRC.esc = esc;

  /* ---------- sözdizimi renklendirme ---------- */
  const KW = new Set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static super switch synchronized this throw throws transient try var void volatile while true false null record yield sealed permits'.split(' '));
  function hl(src, lang = 'java') {
    if (lang === 'txt') return esc(src);
    if (lang === 'sh') return src.split('\n').map(l => /^\s*#/.test(l) ? `<span class="c">${esc(l)}</span>` : esc(l).replace(/(&quot;.*?&quot;)/g, '<span class="s">$1</span>').replace(/^(\s*)([\w.\/-]+)/, '$1<span class="f">$2</span>')).join('\n');
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\])')|(@\w+)|(\b\d[\d_]*(?:\.\d+)?(?:[eE][-+]?\d+)?[fFdDlL]?\b)|([A-Za-z_$][\w$]*)(?=(\s*\())?/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)); last = re.lastIndex;
      const [t, com, str, ann, num, id, call] = m;
      if (com) out += `<span class="c">${esc(t)}</span>`;
      else if (str) out += `<span class="s">${esc(t)}</span>`;
      else if (ann) out += `<span class="a">${esc(t)}</span>`;
      else if (num) out += `<span class="n">${esc(t)}</span>`;
      else if (id) {
        if (lang === 'json') out += esc(t);
        else if (KW.has(id)) out += `<span class="k">${t}</span>`;
        else if (/^[A-Z]/.test(id) && !/^[A-Z0-9_]+$/.test(id)) out += `<span class="t">${t}</span>`;
        else if (call !== undefined) out += `<span class="f">${t}</span>`;
        else if (/^[A-Z0-9_]{2,}$/.test(id)) out += `<span class="n">${t}</span>`;
        else out += t;
      }
    }
    return out + esc(src.slice(last));
  }
  FRC.hl = hl;
  function dedent(s) {
    s = s.replace(/^\n+|\s+$/g, '');
    const ind = Math.min(...s.split('\n').filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
    return s.split('\n').map(l => l.slice(ind)).join('\n');
  }
  FRC.dedent = dedent;

  /* ---------- içerik yardımcıları (global) ---------- */
  window.C = (src, o = {}) => {
    if (typeof o === 'string') o = {t: o};
    const code = dedent(src), lang = o.l || 'java';
    return `<div class="code"><div class="ch"><span>${esc(o.t || ({java: 'Java', sh: 'Terminal', json: 'JSON', txt: 'Metin'}[lang]))}</span><button class="cbtn" data-copy>Kopyala</button></div><pre><code>${hl(code, lang)}</code></pre></div>`;
  };
  window.TABS = items => `<div class="tabs"><div class="tabbar" role="tablist">${items.map((it, i) => `<button role="tab" class="${i ? '' : 'on'}" data-tab="${i}">${it[0]}</button>`).join('')}</div>${items.map((it, i) => `<div class="tabpane ${i ? '' : 'on'}">${it[1]}</div>`).join('')}</div>`;
  window.N = (type, title, html) => `<div class="note ${type}"><b>${title}</b>${html.trim().startsWith('<') ? html : `<p>${html}</p>`}</div>`;
  window.T = (head, rows, stack = true) => `<div class="tw"><table class="${stack ? 'stack' : ''}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  window.STEPS = list => `<div class="steps">${list.map(([t, h]) => `<div class="step"><div><b>${t}</b><p>${h}</p></div></div>`).join('')}</div>`;
  window.TERMS = list => `<div class="terms">${list.map(([t, d]) => `<div class="term"><b>${t}</b><span>${d}</span></div>`).join('')}</div>`;
  window.CARDS = list => `<div class="cols">${list.map(([t, h]) => `<div class="card"><h4>${t}</h4>${h}</div>`).join('')}</div>`;
  window.FIG = (svg, cap) => `<figure>${svg}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  window.Q = (list, title = 'Kendini test et') => `<div class="ex" data-ex="quiz" data-o="${attr(list)}"><div class="exh"><b>${title}</b><span class="tag">Quiz · ${list.length} soru</span></div><div class="exb"></div></div>`;
  window.FILL = (src, title = 'Boşlukları doldur', hint = '') => `<div class="ex fill" data-ex="fill" data-o="${attr({src: dedent(src), hint})}"><div class="exh"><b>${title}</b><span class="tag">Kod alıştırması</span></div><div class="exb"></div></div>`;
  window.BUG = (src, line, why, title = 'Hatayı bul: hatalı satıra tıkla') => `<div class="ex bug" data-ex="bug" data-o="${attr({src: dedent(src), line, why})}"><div class="exh"><b>${title}</b><span class="tag">Hata avı</span></div><div class="exb"></div></div>`;
  window.ORD = (lines, title = 'Doğru sıraya diz', why = '') => `<div class="ex" data-ex="ord" data-o="${attr({lines, why})}"><div class="exh"><b>${title}</b><span class="tag">Sıralama</span></div><div class="exb"></div></div>`;
  window.W = (name, title, o = {}, tag = 'İnteraktif') => `<div class="w${o.wide ? ' wide' : ''}" data-w="${name}" data-o="${attr(o)}"><div class="wh"><b>${title}</b><span class="tag">${tag}</span></div><div class="wb"></div></div>`;
  window.M3 = (m, title, o = {}) => W('3d', title, Object.assign({m}, o), '3D model');
  window.CHECK = (id, items) => `<ul class="check" data-check="${id}">${items.map((t, i) => `<li><label><input type="checkbox" data-i="${i}"><span>${t}</span></label></li>`).join('')}</ul>`;

  /* ---------- kayıt ---------- */
  FRC.unit = u => {
    FRC.units.push(u);
    u.lessons.forEach(l => { l.u = u; FRC.L.push(l); FRC.byId[l.id] = l; });
  };
  const LV = {B: ['Başlangıç', 'lv-B'], O: ['Orta', 'lv-O'], I: ['İleri', 'lv-I']};
  FRC.LV = LV;
  const bodyOf = l => (l._b ??= l.b());

  /* ---------- kenar menü ---------- */
  const side = document.getElementById('side');
  function renderSide(cur) {
    const curU = cur && FRC.byId[cur] ? FRC.byId[cur].u : null;
    side.innerHTML = `<a class="sidehome" href="#home"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" fill="none" stroke="currentColor" stroke-width="2"/></svg>Ana sayfa</a>` +
      FRC.units.map(u => {
        const n = u.lessons.filter(l => S.d[l.id]).length, full = n === u.lessons.length;
        const open = u === curU || u._open;
        return `<div class="unit${open ? ' open' : ''}${full ? ' full' : ''}" data-u="${u.n}"><button aria-expanded="${!!open}"><span class="un">${u.n}</span><span class="ut">${u.t}</span><span class="uc">${n}/${u.lessons.length}</span><svg class="chev" width="14" height="14" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button><ul>${u.lessons.map(l => `<li class="${S.d[l.id] ? 'done' : ''}"><a href="#${l.id}" class="${l.id === cur ? 'cur' : ''}"><span class="dot"></span>${l.t}</a></li>`).join('')}</ul></div>`;
      }).join('');
    side.querySelectorAll('.unit>button').forEach(b => b.onclick = () => {
      const el = b.parentElement, u = FRC.units.find(x => String(x.n) === el.dataset.u);
      el.classList.toggle('open'); u._open = el.classList.contains('open'); b.setAttribute('aria-expanded', u._open);
    });
    const c = side.querySelector('a.cur');
    if (c) { const r = c.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) c.scrollIntoView({block: 'center'}); }
    updProg();
  }
  function updProg() {
    const p = Math.round(100 * FRC.L.filter(l => S.d[l.id]).length / FRC.L.length);
    document.querySelector('#progBar i').style.width = p + '%';
    document.getElementById('progTxt').textContent = p + '%';
  }

  /* ---------- sayfalar ---------- */
  const main = document.getElementById('main');
  function lessonPage(l) {
    const i = FRC.L.indexOf(l), prev = FRC.L[i - 1], next = FRC.L[i + 1];
    let html = bodyOf(l), toc = [];
    html = html.replace(/<h2>(.*?)<\/h2>/g, (m, t) => { const id = 'h-' + toc.length; toc.push([id, t.replace(/<[^>]+>/g, '')]); return `<h2 id="${id}">${t}</h2>`; });
    const lv = LV[l.lv];
    return `<article class="lesson">
      <div class="crumb"><a href="#home">Ana sayfa</a><span>›</span><span>Ünite ${l.u.n}: ${l.u.t}</span></div>
      <h1>${l.t}</h1>
      <div class="meta"><span class="chip ${lv[1]}">${lv[0]}</span><span class="chip">${l.dk} dk okuma</span>${S.d[l.id] ? '<span class="chip lv-B">Tamamlandı</span>' : ''}</div>
      ${toc.length > 2 ? `<nav class="toc" aria-label="Bu derste">${toc.map(([id, t]) => `<a href="#${l.id}" data-jump="${id}">${t}</a>`).join('')}</nav>` : ''}
      ${html}
    </article>
    <div class="lfoot">
      <div class="donebox"><p>${S.d[l.id] ? 'Bu dersi tamamladın. Tekrar etmek için alıştırmalara dönebilirsin.' : 'Dersi okuyup alıştırmaları denediysen tamamlandı olarak işaretle.'}</p><button class="btn ${S.d[l.id] ? 'ghost' : 'okb'}" id="doneBtn">${S.d[l.id] ? 'İşareti kaldır' : 'Dersi tamamladım'}</button></div>
      <div class="pn">${prev ? `<a href="#${prev.id}"><small>← Önceki</small><b>${prev.t}</b></a>` : ''}${next ? `<a class="nx" href="#${next.id}"><small>Sonraki →</small><b>${next.t}</b></a>` : ''}</div>
    </div>`;
  }
  function homePage() {
    const nL = FRC.L.length, nQ = FRC.L.reduce((a, l) => a + (bodyOf(l).match(/data-ex="quiz"/g) || []).length, 0);
    const nW = FRC.L.reduce((a, l) => a + (bodyOf(l).match(/data-w="/g) || []).length, 0);
    const nX = FRC.L.reduce((a, l) => a + (bodyOf(l).match(/data-ex="(fill|bug|ord)"/g) || []).length, 0);
    const resume = FRC.L.find(l => !S.d[l.id]) || FRC.L[0];
    const started = FRC.L.some(l => S.d[l.id]);
    return `<section class="hero"><div class="hgrid">
      <div>
        <h1>Sıfırdan yarışmaya: FRC robot yazılımı</h1>
        <p>Java biliyorsan yeterli. FRC'nin ne olduğundan başlayıp command-based programlama, PID, swerve, görü ve otonoma kadar bir yazılım takımının bilmesi gereken her şeyi; dersler, simülasyonlar, 3D modeller ve alıştırmalarla öğren.</p>
        <div class="hstats"><div><b>${FRC.units.length}</b><span>ünite</span></div><div><b>${nL}</b><span>ders</span></div><div><b>${nW}</b><span>interaktif modül</span></div><div><b>${nQ + nX}</b><span>quiz ve alıştırma</span></div></div>
        <div class="row"><a class="btn" style="text-decoration:none" href="#${resume.id}">${started ? 'Kaldığın yerden devam et' : 'İlk derse başla'}</a><a class="btn ghost" style="text-decoration:none" href="#ek-2027">SystemCore ve 2027'de neler değişti?</a></div>
      </div>
      ${W('3d', '2027 tipi swerve robot: sürükle, döndür, parçalara tıkla', {m: 'robot', hero: true}, '3D model')}
    </div></section>
    <div class="home">
      <h2>Müfredat</h2>
      <p>Üniteler sırayla birbirinin üzerine kurulur. İlk dört ünite herkes için; sonrası takımda üstleneceğin role göre derinleşir. İlerlemen bu tarayıcıda kaydedilir.</p>
      <div class="ugrid">${FRC.units.map(u => {
        const n = u.lessons.filter(l => S.d[l.id]).length;
        return `<a class="ucard" href="#${u.lessons[0].id}"><div class="uh"><span class="un">${u.n}</span><b>${u.t}</b></div><p>${u.d}</p><div class="ub"><i style="width:${100 * n / u.lessons.length}%"></i></div><small>${u.lessons.length} ders · ${n} tamamlandı</small></a>`;
      }).join('')}</div>
      <h2>Nasıl çalışılır?</h2>
      <div class="legend">
        <div class="card"><h4><span class="chip lv-B">Başlangıç</span></h4><p>Takıma yeni katılan herkesin bilmesi gerekenler. Sezon başlamadan bitirilmeli.</p></div>
        <div class="card"><h4><span class="chip lv-O">Orta</span></h4><p>Robotun mekanizmalarını kodlayan, ayarlayan kişinin bilmesi gerekenler.</p></div>
        <div class="card"><h4><span class="chip lv-I">İleri</span></h4><p>Rekabetçi takımların farkını yaratan konular: karakterizasyon, pose tahmini, loglama, simülasyon.</p></div>
      </div>
      ${N('info', 'Bu site hangi yılı esas alıyor?', `<p>2027 sezonunda roboRIO'nun yerini <strong>SystemCore</strong> alıyor ve WPILib 2027 birçok yenilik getiriyor. Bu yenilikler sitede mor kutularla işaretli. WPILib 2027 şu anda alfa/beta aşamasında olduğundan bazı sınıf ve paket adları kickoff'a kadar değişebilir; kod örnekleri kavramı öğretmeyi hedefler, son halini her zaman <a href="https://docs.wpilib.org" target="_blank" rel="noopener">docs.wpilib.org</a> üzerinden kontrol et.</p>`)}
      <div class="row" style="margin:10px 0 30px"><button class="btn ghost" id="resetAll">İlerlemeyi sıfırla</button></div>
    </div>`;
  }

  /* ---------- etkileşimli parçaları bağla ---------- */
  function mount(root, lid) {
    root.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
      const t = b.closest('.code').querySelector('pre').textContent;
      try { await navigator.clipboard.writeText(t); b.textContent = 'Kopyalandı'; } catch (e) { b.textContent = 'Kopyalanamadı'; }
      setTimeout(() => b.textContent = 'Kopyala', 1500);
    });
    root.querySelectorAll('.tabs').forEach(tb => tb.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
      tb.querySelectorAll(':scope>.tabbar>button').forEach(x => x.classList.toggle('on', x === b));
      [...tb.children].filter(x => x.classList.contains('tabpane')).forEach((p, i) => p.classList.toggle('on', i == b.dataset.tab));
    }));
    root.querySelectorAll('[data-jump]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.jump)?.scrollIntoView({behavior: 'smooth'}); });
    let qi = 0;
    root.querySelectorAll('[data-ex]').forEach(el => {
      const o = JSON.parse(el.dataset.o), b = el.querySelector('.exb'), id = (lid || 'home') + '-x' + (qi++);
      EX[el.dataset.ex](b, o, id, el);
    });
    root.querySelectorAll('[data-check]').forEach(ul => {
      const id = ul.dataset.check, st = S.ck[id] ||= {};
      ul.querySelectorAll('input').forEach(inp => { inp.checked = !!st[inp.dataset.i]; inp.onchange = () => { st[inp.dataset.i] = inp.checked ? 1 : 0; save(); }; });
    });
    root.querySelectorAll('[data-w]').forEach(el => {
      const f = FRC.W[el.dataset.w], body = el.querySelector('.wb');
      if (!f) { body.textContent = 'Modül yüklenemedi.'; return; }
      try { const c = f(body, JSON.parse(el.dataset.o), el); if (typeof c === 'function') FRC.clean.push(c); }
      catch (e) { console.error(e); body.textContent = 'Bu modül çalıştırılırken hata oluştu.'; }
    });
  }

  /* ---------- alıştırma motorları ---------- */
  const EX = {
    quiz(b, list, id) {
      let ans = {};
      const prev = S.q[id];
      const draw = () => {
        b.innerHTML = list.map((q, i) => `<div class="qq"><p>${i + 1}. ${q.q}</p>${q.o.map((o, j) => `<button class="opt" data-q="${i}" data-j="${j}"><i>${'ABCDEF'[j]}</i><span>${o}</span></button>`).join('')}<div class="whyw"></div></div>`).join('') +
          `<div class="score"><span class="sc">${prev ? `Önceki sonucun: <b>${prev[0]}/${prev[1]}</b>` : 'Her soruda bir seçenek işaretle; açıklama hemen görünür.'}</span><button class="btn ghost" data-reset style="margin-left:auto">Baştan çöz</button></div>`;
        b.querySelectorAll('.opt').forEach(btn => btn.onclick = () => {
          const i = +btn.dataset.q, j = +btn.dataset.j, q = list[i];
          if (i in ans) return;
          ans[i] = j;
          const box = btn.closest('.qq');
          box.querySelectorAll('.opt').forEach(o => { o.disabled = true; const k = +o.dataset.j; if (k === q.a) o.classList.add('ok'); else if (k === j) o.classList.add('no'); });
          box.querySelector('.whyw').innerHTML = `<div class="why"><b>${j === q.a ? 'Doğru.' : 'Yanlış.'}</b> ${q.e || ''}</div>`;
          const n = Object.keys(ans).length;
          if (n === list.length) {
            const c = list.filter((q, i) => ans[i] === q.a).length;
            S.q[id] = [c, list.length]; save();
            b.querySelector('.sc').innerHTML = `Sonuç: <b>${c}/${list.length}</b> ${c === list.length ? '· Mükemmel!' : c >= list.length * .6 ? '· İyi, yanlışlarının açıklamalarını oku.' : '· Dersi bir daha gözden geçir.'}`;
          }
        });
        b.querySelector('[data-reset]').onclick = () => { ans = {}; draw(); };
      };
      draw();
    },
    fill(b, o, id) {
      const parts = o.src.split(/\[\[(.*?)\]\]/);
      let html = '', k = 0;
      parts.forEach((p, i) => {
        if (i % 2 === 0) html += hl(p);
        else { const a = p.split('|'); html += `<input data-k="${k++}" size="${Math.max(3, a[0].length + 1)}" aria-label="Boşluk ${k}" autocapitalize="off" autocomplete="off" spellcheck="false">`; }
      });
      const answers = parts.filter((p, i) => i % 2).map(p => p.split('|'));
      b.innerHTML = `<div class="code" style="margin:0"><pre><code>${html}</code></pre></div>${o.hint ? `<p class="hint">İpucu: ${o.hint}</p>` : ''}<div class="row"><button class="btn" data-c>Kontrol et</button><button class="btn ghost" data-s>Cevapları göster</button><span class="fb"></span></div>`;
      const ins = [...b.querySelectorAll('input')], fb = b.querySelector('.fb');
      const norm = s => s.replace(/\s+/g, '').replace(/;$/, '');
      b.querySelector('[data-c]').onclick = () => {
        let ok = 0;
        ins.forEach((inp, i) => { const g = answers[i].some(a => norm(a) === norm(inp.value)); inp.className = g ? 'ok' : 'no'; ok += g; });
        fb.className = 'fb ' + (ok === ins.length ? 'ok' : 'no');
        fb.textContent = ok === ins.length ? 'Hepsi doğru!' : `${ok}/${ins.length} doğru. Kırmızıları tekrar dene.`;
        if (ok === ins.length) { S.q[id] = [1, 1]; save(); }
      };
      b.querySelector('[data-s]').onclick = () => { ins.forEach((inp, i) => { inp.value = answers[i][0]; inp.className = 'ok'; }); fb.textContent = ''; };
    },
    bug(b, o, id) {
      const lines = o.src.split('\n');
      b.style.padding = '0';
      b.innerHTML = `<div class="code" style="margin:0;border:0;border-radius:0"><pre><code>${lines.map((l, i) => `<span class="ln" data-l="${i + 1}"><b>${i + 1}</b>${hl(l) || ' '}</span>`).join('')}</code></pre></div><div class="exb" style="border-top:1px solid var(--line)"><span class="fb">Kodu oku, hatalı olduğunu düşündüğün satıra tıkla.</span><div class="whyw"></div></div>`;
      const fb = b.querySelector('.fb');
      b.querySelectorAll('.ln').forEach(ln => ln.onclick = () => {
        const n = +ln.dataset.l;
        b.querySelectorAll('.ln').forEach(x => x.classList.remove('no'));
        if (n === o.line) {
          ln.classList.add('ok'); fb.className = 'fb ok'; fb.textContent = `Buldun! Hata ${n}. satırda.`;
          b.querySelector('.whyw').innerHTML = `<div class="why">${o.why}</div>`; S.q[id] = [1, 1]; save();
        } else { ln.classList.add('no'); fb.className = 'fb no'; fb.textContent = `${n}. satır doğru görünüyor. Tekrar dene.`; }
      });
    },
    ord(b, o, id) {
      const n = o.lines.length;
      let idx = [...Array(n).keys()];
      let seed = n * 7 + 3; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      do { for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } } while (idx.every((v, i) => v === i));
      const draw = (res) => {
        b.innerHTML = `<div class="ord">${idx.map((v, p) => `<div class="oi ${res ? (v === p ? 'ok' : 'no') : ''}"><span>${esc(o.lines[v])}</span><button data-u="${p}" aria-label="Yukarı taşı">↑</button><button data-d="${p}" aria-label="Aşağı taşı">↓</button></div>`).join('')}</div><div class="row"><button class="btn" data-c>Kontrol et</button><span class="fb"></span></div><div class="whyw"></div>`;
        b.querySelectorAll('[data-u]').forEach(x => x.onclick = () => { const p = +x.dataset.u; if (p > 0) { [idx[p], idx[p - 1]] = [idx[p - 1], idx[p]]; draw(); b.querySelector(`[data-u="${p - 1}"]`)?.focus(); } });
        b.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { const p = +x.dataset.d; if (p < n - 1) { [idx[p], idx[p + 1]] = [idx[p + 1], idx[p]]; draw(); b.querySelector(`[data-d="${p + 1}"]`)?.focus(); } });
        b.querySelector('[data-c]').onclick = () => {
          const ok = idx.every((v, i) => v === i);
          draw(true);
          const fb = b.querySelector('.fb'); fb.className = 'fb ' + (ok ? 'ok' : 'no');
          fb.textContent = ok ? 'Sıralama doğru!' : 'Kırmızı satırlar yanlış yerde.';
          if (ok) { if (o.why) b.querySelector('.whyw').innerHTML = `<div class="why">${o.why}</div>`; S.q[id] = [1, 1]; save(); }
        };
      };
      draw();
    }
  };

  /* ---------- arama ---------- */
  const lc = s => s.toLocaleLowerCase('tr');
  let IDX = null;
  const buildIdx = () => IDX ||= FRC.L.map(l => ({l, t: lc(l.t), x: bodyOf(l).replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ')}));
  const sIn = document.getElementById('search'), sOut = document.getElementById('results');
  let sel = -1;
  sIn.addEventListener('input', () => {
    const q = lc(sIn.value.trim());
    if (q.length < 2) { sOut.hidden = true; return; }
    const words = q.split(/\s+/);
    const hits = buildIdx().map(e => {
      const xl = lc(e.x);
      if (!words.every(w => e.t.includes(w) || xl.includes(w))) return null;
      const score = words.reduce((a, w) => a + (e.t.includes(w) ? 10 : 0) + Math.min(5, xl.split(w).length - 1), 0);
      const p = xl.indexOf(words[0]);
      let snip = p >= 0 ? e.x.slice(Math.max(0, p - 50), p + 90) : e.x.slice(0, 120);
      snip = esc(snip);
      words.forEach(w => { snip = snip.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`); });
      return {e, score, snip};
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
    sel = -1;
    sOut.innerHTML = hits.length ? hits.map(h => `<a href="#${h.e.l.id}"><b>${h.e.l.t}</b><small>Ünite ${h.e.l.u.n} · …${h.snip}…</small></a>`).join('') : '<p style="padding:10px 12px;margin:0;color:var(--mute)">Sonuç bulunamadı.</p>';
    sOut.hidden = false;
  });
  sIn.addEventListener('keydown', e => {
    const as = [...sOut.querySelectorAll('a')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(as.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); as.forEach((a, i) => a.classList.toggle('on', i === sel)); }
    else if (e.key === 'Enter' && as.length) { location.hash = as[Math.max(0, sel)].getAttribute('href'); sOut.hidden = true; sIn.blur(); }
    else if (e.key === 'Escape') { sOut.hidden = true; sIn.blur(); }
  });
  sOut.addEventListener('click', () => { sOut.hidden = true; sIn.value = ''; });
  document.addEventListener('click', e => { if (!e.target.closest('#searchWrap')) sOut.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); sIn.focus(); } });

  /* ---------- router ---------- */
  function route() {
    FRC.clean.splice(0).forEach(f => { try { f(); } catch (e) {} });
    const id = location.hash.slice(1);
    const l = FRC.byId[id];
    document.body.classList.remove('nav');
    if (l) {
      main.innerHTML = lessonPage(l);
      document.title = l.t + ' · FRC Yazılım Akademisi';
      document.getElementById('doneBtn').onclick = () => { if (S.d[l.id]) delete S.d[l.id]; else S.d[l.id] = Date.now(); save(); const y = scrollY; route(); scrollTo(0, y); };
    } else {
      main.innerHTML = homePage();
      document.title = 'FRC Yazılım Akademisi';
      document.getElementById('resetAll').onclick = function () {
        if (this.dataset.sure) { S.d = {}; S.q = {}; S.ck = {}; save(); route(); }
        else { this.dataset.sure = 1; this.textContent = 'Emin misin? Tekrar tıkla'; }
      };
    }
    mount(main, l && l.id);
    renderSide(l && l.id);
  }
  FRC.start = () => {
    addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
    const mb = document.getElementById('menuBtn');
    mb.onclick = () => { const o = document.body.classList.toggle('nav'); mb.setAttribute('aria-expanded', o); };
    document.getElementById('scrim').onclick = () => document.body.classList.remove('nav');
    route();
  };
}
