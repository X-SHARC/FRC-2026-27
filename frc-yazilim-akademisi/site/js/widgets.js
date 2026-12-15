/* İnteraktif modüller ve simülasyonlar */
{
  const K = {bg: '#070a0e', grid: '#151d28', grid2: '#1f2a38', ink: '#e8edf4', ink2: '#b7c2d1', mute: '#7f8ca0', blue: '#3b8cff', red: '#ff4f4f', ok: '#33d17a', warn: '#ffb020', vio: '#b18cff', cyan: '#5fd4ff'};
  const W = FRC.W, esc = FRC.esc;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---- ortak yardımcılar ---- */
  function cvs(parent, h) {
    const c = document.createElement('canvas'); c.className = 'wcanvas'; parent.appendChild(c);
    const ctx = c.getContext('2d'), o = {c, ctx, w: 0, h: 0};
    const ro = new ResizeObserver(() => requestAnimationFrame(() => {
      const w = c.clientWidth; if (!w) return;
      const hh = Math.round(typeof h === 'function' ? h(w) : h);
      if (w === o.w && hh === o.h) return;
      c.style.height = hh + 'px';
      const d = Math.min(2, devicePixelRatio || 1); c.width = w * d; c.height = hh * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      o.w = w; o.h = hh; o.onresize && o.onresize();
    }));
    ro.observe(c); o.stop = () => ro.disconnect();
    return o;
  }
  function loop(fn) {
    let r, last = performance.now(), vis = true;
    const f = t => { r = requestAnimationFrame(f); const dt = Math.min(.05, (t - last) / 1000); last = t; if (!document.hidden && vis) fn(dt); };
    r = requestAnimationFrame(f);
    return {stop: () => cancelAnimationFrame(r), set vis(v) { vis = v; }};
  }
  function visible(el, lp) { const io = new IntersectionObserver(e => { lp.vis = e[0].isIntersecting; }); io.observe(el); return () => io.disconnect(); }
  const SL = (k, label, min, max, step, val) => `<div class="sl"><label>${label} <output data-o="${k}"></output></label><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${label}"></div>`;
  function bind(root, fmt = {}, cb = () => {}) {
    const v = {};
    root.querySelectorAll('[data-k]').forEach(inp => {
      const k = inp.dataset.k, out = root.querySelector(`[data-o="${k}"]`);
      const up = () => { v[k] = +inp.value; if (out) out.textContent = fmt[k] ? fmt[k](v[k]) : inp.value; };
      up(); inp.addEventListener('input', () => { up(); cb(k, v); });
    });
    return v;
  }
  const seg = (k, items, on = 0) => `<div class="seg" data-seg="${k}">${items.map(([v, t], i) => `<button data-v="${v}" class="${i === on ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  function bindSeg(root, k, cb) {
    const s = root.querySelector(`[data-seg="${k}"]`);
    s.querySelectorAll('button').forEach(b => b.onclick = () => { s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v); });
    return s.querySelector('.on').dataset.v;
  }
  function line(ctx, pts, col, w = 2, dash) { ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); }
  function arrow(ctx, x1, y1, x2, y2, col, w = 2.5) {
    const a = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1); if (l < 1) return;
    const hs = Math.min(10, l * .4);
    ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * hs * .6, y2 - Math.sin(a) * hs * .6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - hs * Math.cos(a - .45), y2 - hs * Math.sin(a - .45)); ctx.lineTo(x2 - hs * Math.cos(a + .45), y2 - hs * Math.sin(a + .45)); ctx.closePath(); ctx.fill();
  }
  function txt(ctx, s, x, y, col = K.ink2, size = 12, align = 'left', base = 'alphabetic') { ctx.fillStyle = col; ctx.font = `${size}px Inter, system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y); }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  // grafik çizici: seriler [{d:[[t,v]], c}] , alan, eksen
  function plot(ctx, x, y, w, h, series, o = {}) {
    ctx.fillStyle = '#0b1016'; ctx.fillRect(x, y, w, h);
    const t0 = o.t0 ?? 0, t1 = o.t1 ?? 1, v0 = o.v0 ?? 0, v1 = o.v1 ?? 1;
    const X = t => x + (t - t0) / (t1 - t0) * w, Y = v => y + h - (v - v0) / (v1 - v0) * h;
    ctx.strokeStyle = K.grid; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y + h * i / 4); ctx.lineTo(x + w, y + h * i / 4); ctx.stroke(); }
    if (v0 < 0 && v1 > 0) line(ctx, [[x, Y(0)], [x + w, Y(0)]], K.grid2, 1);
    series.forEach(s => { if (s.d.length) line(ctx, s.d.map(([t, v]) => [X(t), Y(clamp(v, v0 - (v1 - v0), v1 + (v1 - v0)))]), s.c, s.w || 2, s.dash); });
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.restore();
    if (o.label) txt(ctx, o.label, x + 8, y + 16, K.mute, 12);
    if (o.yl) { txt(ctx, o.yl[1], x + w - 6, y + 14, K.mute, 11, 'right'); txt(ctx, o.yl[0], x + w - 6, y + h - 6, K.mute, 11, 'right'); }
    return {X, Y};
  }
  const legend = items => `<div class="row" style="margin-top:8px;gap:14px;font-size:13.5px;color:var(--ink2)">${items.map(([c, t]) => `<span style="display:inline-flex;align-items:center;gap:6px"><i style="width:14px;height:3px;border-radius:2px;background:${c};display:inline-block"></i>${t}</span>`).join('')}</div>`;

  /* ====================== 1. Maç zaman çizelgesi ====================== */
  W.match = (b) => {
    const F = {
      klasik: {t: 'Çoğu sezon', ph: [[0, 15, 'Otonom', 'auto', 'Robot sürücü olmadan, önceden yazılmış kodla hareket eder. Bu sürede yapılan sayılar genellikle daha değerlidir.'], [15, 18, 'Kısa ara', 'dis', 'Robot birkaç saniye devre dışı (disabled) kalır, sonra teleop başlar.'], [18, 133, 'Teleop', 'tele', 'Sürücüler joystick/gamepad ile robotu kontrol eder. Yazılım, sürücünün girdilerini mekanizma hareketlerine çevirir.'], [133, 153, 'Endgame', 'end', 'Maçın son ~20 saniyesi: genellikle tırmanma/park gibi bonus görevler yapılır. Kod açısından hâlâ teleop modudur.']]},
      rebuilt: {t: '2026 REBUILT', ph: [[0, 20, 'Otonom', 'auto', '20 saniyelik otonom: robotlar kendi başına FUEL toplayıp HUB\'a atar, isterse kuleye erken tırmanır.'], [20, 23, 'Kısa ara', 'dis', 'Otonom sonucu hangi ittifakın HUB\'ının önce aktif olacağını belirler.'], [23, 33, 'Geçiş', 'tele', 'Teleop başlar: Transition Shift. Sürücüler kontrolü alır.'], [33, 133, '4 ittifak vardiyası', 'tele', 'HUB\'lar sırayla aktif/pasif olur. Pasif HUB\'a atılan yakıt sayılmaz; takımlar bu sürede yakıt toplar ve konumlanır. Kod, oyun verisini (game data) okuyarak sürücüye "şimdi atabilirsin" bilgisini gösterebilir.'], [133, 163, 'Endgame', 'end', 'Son 30 saniye: kuleye tırmanma (Level 1–3) büyük puan getirir.']]}
    };
    const code = {auto: ['Autonomous', 'autonomousInit() bir kez, sonra her 20 ms\'de autonomousPeriodic()'], tele: ['Teleop', 'teleopInit() bir kez, sonra her 20 ms\'de teleopPeriodic()'], end: ['Teleop', 'Hâlâ teleopPeriodic(). Kod, kalan süreyi okuyup sürücüyü uyarabilir.'], dis: ['Disabled', 'disabledPeriodic(). Motorlar çıkış veremez.']};
    const col = {auto: K.vio, dis: '#3a4556', tele: K.blue, end: K.red};
    b.innerHTML = `${seg('f', [['klasik', 'Çoğu sezon (15 sn + 2:15)'], ['rebuilt', '2026 REBUILT (20 sn + 2:20)']])}
      <div style="position:relative;margin:18px 0 6px"><div class="mbar" style="display:flex;height:46px;border-radius:9px;overflow:hidden;gap:2px"></div><div class="mcur" style="position:absolute;top:-6px;bottom:-6px;width:3px;background:#fff;border-radius:2px;box-shadow:0 0 0 3px rgba(255,255,255,.15)"></div></div>
      <div class="mlab" style="display:flex;justify-content:space-between;font:12.5px var(--mono);color:var(--mute)"></div>
      <div class="row"><button class="btn" data-p>Maçı oynat</button><button class="btn ghost" data-r>Başa sar</button><span class="chip" data-t style="font-family:var(--mono)">0:00</span></div>
      <div class="stat" style="margin-top:12px"><div><small>Aşama</small><b data-ph>—</b></div><div><small>Robot modu</small><b data-m>—</b></div></div>
      <div class="info3d" style="margin-top:10px" data-i></div>`;
    let f = 'klasik', t = 0, play = false;
    const bar = b.querySelector('.mbar'), cur = b.querySelector('.mcur'), pb = b.querySelector('[data-p]');
    const draw = () => {
      const P = F[f].ph, T = P[P.length - 1][1];
      bar.innerHTML = P.map(p => `<div title="${p[2]}" style="flex:${p[1] - p[0]} 1 0;background:${col[p[3]]};display:grid;place-items:center;font:600 12.5px Inter;color:#fff;overflow:hidden;white-space:nowrap;cursor:pointer;min-width:6px" data-s="${p[0]}">${p[1] - p[0] >= 15 ? p[2] : ''}</div>`).join('');
      bar.querySelectorAll('[data-s]').forEach(d => d.onclick = () => { t = +d.dataset.s + .01; upd(); });
      const m = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      b.querySelector('.mlab').innerHTML = `<span>0:00</span><span>${m(T)}</span>`;
      upd();
    };
    const upd = () => {
      const P = F[f].ph, T = P[P.length - 1][1]; t = clamp(t, 0, T);
      cur.style.left = `calc(${100 * t / T}% - 1px)`;
      const p = P.find(p => t >= p[0] && t < p[1]) || P[P.length - 1];
      const rem = T - t;
      b.querySelector('[data-t]').textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} · kalan ${Math.ceil(rem)} sn`;
      b.querySelector('[data-ph]').textContent = p[2];
      b.querySelector('[data-m]').textContent = code[p[3]][0];
      b.querySelector('[data-i]').innerHTML = `<b>${p[2]}</b>${p[4]}<br><span style="color:var(--mute);font-size:13.5px">Kod: ${code[p[3]][1]}</span>`;
    };
    bindSeg(b, 'f', v => { f = v; t = 0; draw(); });
    pb.onclick = () => { play = !play; pb.textContent = play ? 'Duraklat' : 'Maçı oynat'; };
    b.querySelector('[data-r]').onclick = () => { t = 0; upd(); };
    draw();
    const lp = loop(dt => { if (!play) return; t += dt * 8; const P = F[f].ph; if (t >= P[P.length - 1][1]) { play = false; pb.textContent = 'Maçı oynat'; } upd(); });
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); };
  };

  /* ====================== 2. Saha ve koordinatlar ====================== */
  W.field = (b, o) => {
    const FW = 16.54, FH = 8.07;
    b.innerHTML = `<div class="${o.coords ? 'wgrid' : ''}"><div class="fc"></div><div class="ctl">${o.coords ? `${SL('h', 'Robot yönü (θ)', -180, 180, 5, 30)}${seg('al', [['blue', 'Mavi ittifak bakışı'], ['red', 'Kırmızı ittifak bakışı']])}<div class="stat"><div><small>Pose2d (mavi orijin)</small><b data-p>—</b></div><div><small>Kırmızı için aynalanmış</small><b data-r>—</b></div></div><p class="hint">Sahaya tıklayarak robotu yerleştir. WPILib'de orijin her zaman mavi ittifak duvarının sağ alt köşesidir; X kırmızıya doğru, Y sola doğru artar, açı saat yönünün tersine pozitiftir.</p>` : `<div class="info3d" data-i><b>Sahanın bölgeleri</b>Saha üzerindeki bir bölgeye tıkla.</div>`}</div></div>`;
    const c = cvs(b.querySelector('.fc'), w => w * FH / FW + 4);
    let robot = {x: 3, y: 2.5}, al = 'blue', sel = null;
    const zones = [
      ['Mavi sürücü istasyonları', 'Mavi ittifakın 3 takımının sürücüleri bu duvarın arkasında durur. Her istasyonda Driver Station bilgisayarı ve kumandalar bulunur.', 0, 0, .35, FH],
      ['Kırmızı sürücü istasyonları', 'Kırmızı ittifakın sürücü istasyonları. Sürücüler sahayı karşıdan gördüğü için "field-oriented" sürüşte ittifak yönü önemlidir.', FW - .35, 0, .35, FH],
      ['Mavi ittifak bölgesi', 'Mavi ittifakın kendi bölgesi. Otonomda robotlar genellikle buradan başlar.', .35, 0, 3.6, FH],
      ['Kırmızı ittifak bölgesi', 'Kırmızı ittifakın kendi bölgesi.', FW - 3.95, 0, 3.6, FH],
      ['Nötr bölge', 'Sahanın ortası: oyun parçaları genellikle burada bulunur ve iki ittifak burada karşılaşır.', 3.95, 0, FW - 7.9, FH],
      ['Skor hedefleri', 'Her sezon değişen hedefler (2026\'da HUB, 2025\'te REEF). Hedeflerin yerleri ve AprilTag\'leri oyun kitabında ve WPILib\'in saha düzeni dosyasında verilir.', 4.2, FH / 2 - .6, 1.2, 1.2]
    ];
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      const s = (w - 4) / FW, X = x => 2 + (al === 'red' && o.coords ? FW - x : x) * s, Y = y => h - 2 - (al === 'red' && o.coords ? FH - y : y) * s;
      ctx.fillStyle = '#10151c'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(59,140,255,.10)'; ctx.fillRect(Math.min(X(0), X(3.95)), 2, 3.95 * s, FH * s);
      ctx.fillStyle = 'rgba(255,79,79,.10)'; ctx.fillRect(Math.min(X(FW), X(FW - 3.95)), 2, 3.95 * s, FH * s);
      ctx.strokeStyle = K.grid2; ctx.lineWidth = 1;
      for (let i = 1; i < 16; i++) line(ctx, [[X(i), 2], [X(i), h - 2]], K.grid, 1);
      for (let i = 1; i < 8; i++) line(ctx, [[2, Y(i)], [w - 2, Y(i)]], K.grid, 1);
      line(ctx, [[X(FW / 2), 2], [X(FW / 2), h - 2]], '#3a4556', 2, [6, 6]);
      ctx.fillStyle = K.blue; ctx.fillRect(Math.min(X(0), X(.35)), 2, .35 * s, FH * s);
      ctx.fillStyle = K.red; ctx.fillRect(Math.min(X(FW), X(FW - .35)), 2, .35 * s, FH * s);
      [[4.8, 'b'], [FW - 4.8, 'r']].forEach(([x, k]) => { ctx.fillStyle = k === 'b' ? 'rgba(59,140,255,.35)' : 'rgba(255,79,79,.35)'; ctx.beginPath(); ctx.arc(X(x), Y(FH / 2), .6 * s, 0, 7); ctx.fill(); ctx.strokeStyle = k === 'b' ? K.blue : K.red; ctx.lineWidth = 2; ctx.stroke(); });
      ctx.strokeStyle = '#3a4556'; ctx.lineWidth = 2; ctx.strokeRect(2, 2, w - 4, h - 4);
      if (sel) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.strokeRect(Math.min(X(sel[2]), X(sel[2] + sel[4])), Math.min(Y(sel[3]), Y(sel[3] + sel[5])), sel[4] * s, sel[5] * s); ctx.setLineDash([]); }
      // orijin + eksen
      const ox = X(0), oy = Y(0);
      arrow(ctx, ox + 6, oy - 6, X(2.2) + (al === 'red' && o.coords ? -6 : 6), oy - 6, K.red, 3);
      arrow(ctx, ox + (al === 'red' && o.coords ? -6 : 6), oy - 6, ox + (al === 'red' && o.coords ? -6 : 6), Y(2.2), K.ok, 3);
      txt(ctx, '+X', X(2.3), oy - 12, K.red, 13, 'center');
      txt(ctx, '+Y', ox + (al === 'red' && o.coords ? -20 : 20), Y(2.35), K.ok, 13, 'center');
      txt(ctx, '(0, 0)', ox + (al === 'red' && o.coords ? -8 : 8), oy - 14, '#fff', 12, al === 'red' && o.coords ? 'right' : 'left');
      if (o.coords) {
        const rs = .9 * s, th = (vals.h) * Math.PI / 180 * (al === 'red' ? 1 : 1);
        ctx.save(); ctx.translate(X(robot.x), Y(robot.y)); ctx.rotate(-(th + (al === 'red' ? Math.PI : 0)));
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; rrect(ctx, -rs / 2, -rs / 2, rs, rs, 4); ctx.fill(); ctx.stroke();
        arrow(ctx, 0, 0, rs * .75, 0, K.warn, 3);
        ctx.restore();
        b.querySelector('[data-p]').textContent = `(${robot.x.toFixed(2)}, ${robot.y.toFixed(2)}, ${vals.h}°)`;
        let rh = vals.h + 180; if (rh > 180) rh -= 360;
        b.querySelector('[data-r]').textContent = `(${(FW - robot.x).toFixed(2)}, ${(FH - robot.y).toFixed(2)}, ${rh}°)`;
      }
      txt(ctx, 'MAVİ', X(.18), Y(FH / 2), '#fff', 11, 'center', 'middle');
      txt(ctx, 'KIRMIZI', X(FW - .18), Y(FH / 2), '#fff', 11, 'center', 'middle');
    };
    const vals = o.coords ? bind(b, {h: v => v + '°'}, draw) : {h: 0};
    if (o.coords) bindSeg(b, 'al', v => { al = v; draw(); });
    c.onresize = draw;
    c.c.addEventListener('click', e => {
      const r = c.c.getBoundingClientRect(), s = (c.w - 4) / FW;
      let x = (e.clientX - r.left - 2) / s, y = (c.h - 2 - (e.clientY - r.top)) / s;
      if (al === 'red' && o.coords) { x = FW - x; y = FH - y; }
      if (o.coords) { robot = {x: clamp(x, 0, FW), y: clamp(y, 0, FH)}; }
      else {
        sel = [...zones].reverse().find(z => x >= z[2] && x <= z[2] + z[4] && y >= z[3] && y <= z[3] + z[5]) || null;
        if (sel) b.querySelector('[data-i]').innerHTML = `<b>${sel[0]}</b>${sel[1]}`;
      }
      draw();
    });
    return () => c.stop();
  };

  /* ====================== 3. Şasi tipleri ====================== */
  W.drivetrains = (b) => {
    b.innerHTML = `<div class="row" style="margin:0 0 10px">${seg('dt', [['tank', 'Tank'], ['mec', 'Mecanum'], ['swerve', 'Swerve']], 2)}</div><div class="cv"></div>
      <div class="row">${[['f', 'İleri git'], ['s', 'Yana kay'], ['r', 'Yerinde dön'], ['x', 'Çapraz git + dön']].map(([k, t]) => `<button class="btn ghost" data-m="${k}">${t}</button>`).join('')}</div><p class="fb" data-i style="margin:10px 0 0;font-weight:500;color:var(--ink2)">Bir hareket seç.</p>`;
    const c = cvs(b.querySelector('.cv'), 260);
    let dt = 'swerve', pose = {x: 0, y: 0, t: 0}, cmd = null, tm = 0, wheelA = [0, 0, 0, 0];
    bindSeg(b, 'dt', v => { dt = v; pose = {x: 0, y: 0, t: 0}; cmd = null; b.querySelector('[data-i]').textContent = 'Bir hareket seç.'; });
    const M = {f: [1, 0, 0], s: [0, 1, 0], r: [0, 0, 1], x: [.7, .7, .8]};
    const msg = {
      tank: {f: 'Tank sürüş ileri gidebilir: iki taraf aynı hızda döner.', s: 'Tank sürüş yana gidemez! Tekerlekler sadece ileri-geri döner. Yana gitmek için önce dönüp sonra ilerlemek gerekir.', r: 'Sol taraf geri, sağ taraf ileri dönerek yerinde döner.', x: 'Tank, çapraz gidemez; sadece ileri giderken dönebilir (yay çizer).'},
      mec: {f: 'Mecanum ileri gider.', s: 'Mecanum tekerleklerin 45° açılı makaraları sayesinde yana kayabilir; ama itme gücü ve sürtünme kaybı vardır, savunmada kolay itilir.', r: 'Yerinde döner.', x: 'Mecanum her yöne gidip aynı anda dönebilir (holonomik).'},
      swerve: {f: 'Swerve: dört modül de ileri bakar ve döner.', s: 'Swerve: modüller 90° döner, robot tam güçle yana gider.', r: 'Swerve: modüller robot merkezine dik (teğet) yönlenir.', x: 'Swerve: her modül, öteleme + dönme vektörlerinin toplamı yönünde ve hızında döner. Tam holonomik ve tam güçlü.'}
    };
    b.querySelectorAll('[data-m]').forEach(bt => bt.onclick = () => { cmd = bt.dataset.m; tm = 0; pose = {x: 0, y: 0, t: 0}; b.querySelector('[data-i]').textContent = msg[dt][cmd]; });
    const mods = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    const lp = loop(d => {
      const {ctx, w, h} = c; if (!w) return;
      let [vx, vy, om] = cmd ? M[cmd] : [0, 0, 0];
      if (cmd) { tm += d; if (tm > 2.2) { tm = 0; pose = {x: 0, y: 0, t: 0}; } }
      if (dt === 'tank') { vy = 0; if (cmd === 'x') { vx = .7; om = .9; } }
      const sp = 60;
      pose.t += om * d * 1.2;
      const c0 = Math.cos(pose.t), s0 = Math.sin(pose.t);
      pose.x += (vx * c0 - vy * s0) * sp * d; pose.y += (vx * s0 + vy * c0) * sp * d;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      for (let x = 20; x < w; x += 30) line(ctx, [[x, 0], [x, h]], K.grid, 1);
      for (let y = 10; y < h; y += 30) line(ctx, [[0, y], [w, y]], K.grid, 1);
      const cx = w / 2 - 60 + pose.x, cy = h / 2 + 40 - pose.y;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-pose.t - Math.PI / 2);
      const R = 34;
      ctx.fillStyle = 'rgba(255,79,79,.85)'; rrect(ctx, -R - 8, -R - 8, 2 * R + 16, 2 * R + 16, 6); ctx.fill();
      ctx.fillStyle = '#1a222d'; rrect(ctx, -R, -R, 2 * R, 2 * R, 3); ctx.fill();
      arrow(ctx, 0, 0, 0, -R + 4, K.warn, 3);
      mods.forEach(([sx, sy], i) => {
        const mx = sx * (R - 12), my = sy * (R - 12);
        let a;
        if (dt === 'swerve') {
          const tx = vy * -1, ty = -vx; const rx = -my * om * .06, ry = mx * om * .06;
          const wx = -vy + om * -my * .045, wy = -vx + om * mx * .045;
          a = (Math.abs(wx) + Math.abs(wy) > .01) ? Math.atan2(wy, wx) + Math.PI / 2 : wheelA[i];
          wheelA[i] = lerp(wheelA[i], a, .3); a = wheelA[i];
        } else a = 0;
        ctx.save(); ctx.translate(mx, my); ctx.rotate(a);
        ctx.fillStyle = '#0d0f12'; ctx.strokeStyle = '#8e99a6'; ctx.lineWidth = 1.5;
        rrect(ctx, -6, -11, 12, 22, 3); ctx.fill(); ctx.stroke();
        if (dt === 'mec') { ctx.strokeStyle = K.mute; ctx.lineWidth = 1.2; for (let k = -8; k <= 8; k += 4) { const d2 = (sx * sy > 0 ? 1 : -1) * 5; line(ctx, [[-5, k - d2 / 2], [5, k + d2 / 2]], K.mute, 1.2); } }
        if (dt === 'swerve') line(ctx, [[0, -9], [0, 9]], K.ok, 2);
        ctx.restore();
      });
      ctx.restore();
      if (dt === 'tank' && cmd === 's') txt(ctx, 'Yana hareket mümkün değil', w / 2, 24, K.red, 14, 'center');
      txt(ctx, {tank: 'Tank (differential)', mec: 'Mecanum', swerve: 'Swerve'}[dt], 12, h - 12, K.mute, 13);
    });
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); c.stop(); };
  };

  /* ====================== 4. Motor eğrisi ve dişli hesabı ====================== */
  W.motorcurve = (b) => {
    const MOT = {
      x60: ['Kraken X60', 6000, 7.09, 366, 2], x60f: ['Kraken X60 (FOC)', 5800, 9.37, 483, 2], x44: ['Kraken X44', 7530, 4.11, 279, 1.5], falcon: ['Falcon 500', 6380, 4.69, 257, 1.5], neo: ['NEO (karşılaştırma)', 5676, 2.6, 105, 1.8]
    };
    b.innerHTML = `<div class="wgrid"><div><div class="cv"></div>${legend([[K.blue, 'Tork'], [K.ok, 'Mekanik güç'], [K.red, 'Akım']])}</div><div class="ctl">
      <select data-mot style="height:44px;border-radius:9px;background:var(--panel);border:1px solid var(--line2);padding:0 10px;font-size:16px">${Object.entries(MOT).map(([k, m]) => `<option value="${k}">${m[0]}</option>`).join('')}</select>
      ${SL('g', 'Dişli oranı (redüksiyon)', 1, 100, .25, 6.75)}${SL('d', 'Tekerlek çapı (inç)', 2, 6, .25, 4)}${SL('n', 'Motor sayısı', 1, 4, 1, 1)}
      <div class="stat"><div><small>Serbest hız (motor)</small><b data-a></b></div><div><small>Çıkış serbest hızı</small><b data-b></b></div><div><small>Tekerlek yüzey hızı</small><b data-c></b></div><div><small>Çıkış durma torku</small><b data-e></b></div></div>
      <p class="hint">Değerler üretici verilerine dayalı yaklaşık değerlerdir. 6.75:1 tipik bir swerve drive oranıdır.</p></div></div>`;
    const c = cvs(b.querySelector('.cv'), 260);
    let mk = 'x60';
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      const [nm, fr, st, sc, fc] = MOT[mk];
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const P = 40, X = r => P + r / fr * (w - P - 14), Y = f => h - 28 - f * (h - 50);
      line(ctx, [[P, h - 28], [w - 14, h - 28]], K.grid2, 1); line(ctx, [[P, 14], [P, h - 28]], K.grid2, 1);
      line(ctx, [[X(0), Y(1)], [X(fr), Y(0)]], K.blue, 2.5);
      line(ctx, [[X(0), Y(1)], [X(fr), Y(fc / sc)]], K.red, 2);
      const pts = []; for (let i = 0; i <= 40; i++) { const r = fr * i / 40; pts.push([X(r), Y(4 * (r / fr) * (1 - r / fr))]); } line(ctx, pts, K.ok, 2.5);
      txt(ctx, 'Hız (RPM) →', w - 16, h - 10, K.mute, 12, 'right'); txt(ctx, '0', P, h - 12, K.mute, 11, 'center'); txt(ctx, fr + '', X(fr), h - 12, K.mute, 11, 'right');
      txt(ctx, `${st} N·m · ${sc} A`, P + 6, 26, K.ink2, 12); txt(ctx, 'Max güç: hızın yarısında', X(fr / 2), Y(1) - 4 + 18, K.ok, 11.5, 'center');
      const g = v.g, d = v.d * .0254, n = v.n;
      const out = fr / g, ms = out / 60 * Math.PI * d;
      b.querySelector('[data-a]').textContent = fr + ' RPM';
      b.querySelector('[data-b]').textContent = out.toFixed(0) + ' RPM';
      b.querySelector('[data-c]').textContent = ms.toFixed(2) + ' m/s';
      b.querySelector('[data-e]').textContent = (st * g * n).toFixed(1) + ' N·m';
    };
    const v = bind(b, {g: x => x.toFixed(2) + ':1', d: x => x.toFixed(2) + '"', n: x => x}, draw);
    b.querySelector('[data-mot]').onchange = e => { mk = e.target.value; draw(); };
    c.onresize = draw;
    return () => c.stop();
  };

  /* ====================== 5. Elektrik şeması ====================== */
  W.electric = (b) => {
    const N = {
      bat: [40, 200, 'Akü', '12 V, ~18 Ah kurşun-asit akü. Her maç dolu akü takılır; akü voltajını izlemek yazılımın işidir (brownout önlemi).'],
      brk: [150, 200, 'Ana sigorta 120 A', 'Robotun açma/kapama düğmesi. Toplam akım çok yükselirse atar ve robot tamamen kapanır.'],
      pdh: [280, 200, 'PDH', 'Güç dağıtım merkezi. Her motor kendi kanalından, kendi sigortasıyla beslenir (genelde 40 A). Kanal akımları CAN üzerinden okunabilir.'],
      sc: [430, 90, 'SystemCore', 'Robot kontrolcüsü. Java kodun burada çalışır. 5 CAN-FD hattı, 6 Smart I/O, I2C, USB, Ethernet ve dahili IMU.'],
      rad: [600, 90, 'Radyo', 'Saha ağına (FMS) ve Driver Station\'a kablosuz bağlantı. SystemCore\'a Ethernet ile bağlanır.'],
      m1: [430, 330, 'TalonFX 1-4 (sürüş)', 'Kraken X60\'ların içindeki TalonFX kontrolcüleri. Hem PDH\'tan güç alırlar hem de CAN hattına bağlıdırlar.'],
      m2: [560, 330, 'TalonFX 5-8 (yön)', 'Swerve steer motorları. CANcoder\'larla birlikte yön kontrolü yaparlar.'],
      cc: [690, 330, 'CANcoder\'lar', 'Her modülün mutlak açı sensörü. CAN üzerinden veri gönderir.'],
      pg: [690, 210, 'Pigeon 2', 'Gyro/IMU. Robotun yönünü CAN üzerinden bildirir.'],
      ds: [740, 90, 'Driver Station', 'Sürücülerin bilgisayarı. Kumanda verilerini ve robotu enable/disable komutlarını radyo üzerinden gönderir.']
    };
    const E = [['bat', 'brk', 'pw'], ['brk', 'pdh', 'pw'], ['pdh', 'sc', 'pw'], ['pdh', 'rad', 'pw'], ['pdh', 'm1', 'pw'], ['pdh', 'm2', 'pw'], ['sc', 'm1', 'can'], ['m1', 'm2', 'can'], ['m2', 'cc', 'can'], ['cc', 'pg', 'can'], ['pg', 'pdh', 'can'], ['sc', 'rad', 'eth'], ['rad', 'ds', 'wifi']];
    const L = {pw: ['Güç', '#ff6b6b'], can: ['CAN', '#f2c230'], eth: ['Ethernet', '#5fd4ff'], wifi: ['Wi-Fi', '#b18cff']};
    b.innerHTML = `<div class="row" style="margin:0 0 10px">${seg('ly', [['all', 'Hepsi'], ['pw', 'Güç'], ['can', 'CAN veri yolu'], ['eth', 'Ağ']])}</div><div class="svgw" style="overflow-x:auto"></div><div class="info3d" data-i style="margin-top:10px"><b>Bir bileşene tıkla</b>Robotun elektrik sistemi üç ayrı ağdan oluşur: güç, CAN veri yolu ve Ethernet/Wi-Fi.</div>`;
    let ly = 'all', sel = null;
    const draw = () => {
      const on = k => ly === 'all' || k === ly || (ly === 'eth' && k === 'wifi');
      b.querySelector('.svgw').innerHTML = `<svg viewBox="0 0 820 400" style="min-width:600px;display:block;width:100%" role="img" aria-label="Elektrik şeması">
        <rect width="820" height="400" rx="10" fill="#070a0e"/>
        ${E.map(([a, c, k]) => { const A = N[a], B = N[c]; const mx = (A[0] + B[0]) / 2; return `<path d="M${A[0]} ${A[1]} C ${mx} ${A[1]}, ${mx} ${B[1]}, ${B[0]} ${B[1]}" fill="none" stroke="${L[k][1]}" stroke-width="${on(k) ? 3.5 : 1.5}" opacity="${on(k) ? 1 : .15}" ${k === 'wifi' ? 'stroke-dasharray="6 6"' : ''}/>`; }).join('')}
        ${Object.entries(N).map(([k, n]) => `<g data-n="${k}" style="cursor:pointer" tabindex="0" role="button" aria-label="${n[2]}"><rect x="${n[0] - 58}" y="${n[1] - 22}" width="116" height="44" rx="9" fill="${sel === k ? '#1f5fd1' : '#141a23'}" stroke="${sel === k ? '#3b8cff' : '#2f3b4b'}" stroke-width="2"/><text x="${n[0]}" y="${n[1] + 5}" fill="#e8edf4" font-size="13" font-family="Inter" font-weight="600" text-anchor="middle">${n[2]}</text></g>`).join('')}
        ${Object.entries(L).map(([k, [t, c]], i) => `<g transform="translate(${20 + i * 110},375)"><rect width="18" height="4" y="-4" fill="${c}"/><text x="24" fill="#b7c2d1" font-size="12.5" font-family="Inter">${t}</text></g>`).join('')}
      </svg>`;
      b.querySelectorAll('[data-n]').forEach(g => { const f = () => { sel = g.dataset.n; b.querySelector('[data-i]').innerHTML = `<b>${N[sel][2]}</b>${N[sel][3]}`; draw(); }; g.onclick = f; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    };
    bindSeg(b, 'ly', v => { ly = v; draw(); });
    draw();
  };

  /* ====================== 6. Proje dosya ağacı ====================== */
  W.filetree = (b) => {
    const F = [
      [0, 'MyRobot/', 'Proje klasörü. VS Code\'da "WPILib: Create a new project" ile oluşturulur.'],
      [1, '.wpilib/wpilib_preferences.json', 'Takım numarası ve proje ayarları. Kod robotu bu takım numarasıyla bulur.'],
      [1, 'build.gradle', 'Derleme (build) ayarları: GradleRIO sürümü, Java sürümü, bağımlılıklar. Sezon başında sürüm güncellenir.'],
      [1, 'gradlew / gradlew.bat', 'Gradle sarmalayıcısı. Terminalden ./gradlew build veya ./gradlew deploy çalıştırmanı sağlar.'],
      [1, 'vendordeps/', 'Üçüncü taraf kütüphanelerin tanım dosyaları (JSON). Phoenix6.json, PathplannerLib.json gibi.'],
      [2, 'Phoenix6.json', 'CTRE Phoenix 6 kütüphanesi: TalonFX, CANcoder, Pigeon2 sınıfları buradan gelir.'],
      [1, 'src/main/deploy/', 'Robota kodla birlikte kopyalanan dosyalar: PathPlanner yolları, ayar dosyaları.'],
      [2, 'pathplanner/', 'PathPlanner\'ın kaydettiği yol (.path) ve otonom (.auto) dosyaları.'],
      [1, 'src/main/java/frc/robot/', 'Tüm Java kodun burada.'],
      [2, 'Main.java', 'Programın giriş noktası. Neredeyse hiç değiştirilmez: sadece Robot sınıfını başlatır.'],
      [2, 'Robot.java', 'Robotun yaşam döngüsü: mod geçişleri (disabled/auto/teleop) ve her 20 ms\'de scheduler\'ın çalıştırılması.'],
      [2, 'RobotContainer.java', 'Robotun "montaj yeri": subsystem\'ler oluşturulur, kumanda butonları komutlara bağlanır, otonom seçilir.'],
      [2, 'Constants.java', 'Sabit değerler: CAN ID\'leri, dişli oranları, PID katsayıları, hız limitleri. Sihirli sayılar burada toplanır.'],
      [2, 'subsystems/', 'Her mekanizma için bir sınıf: DriveSubsystem, Intake, Elevator…'],
      [2, 'commands/', 'Karmaşık komutlar için sınıflar. Basit komutlar subsystem içindeki fabrika metotlarıyla yazılır.'],
      [2, 'generated/TunerConstants.java', 'CTRE Tuner X\'in swerve üreticisinin oluşturduğu dosya: modül ID\'leri, ofsetler, oranlar.'],
      [1, 'src/test/java/', 'Unit testler (JUnit). Robot olmadan mantığı test etmek için.']
    ];
    b.innerHTML = `<div class="wgrid"><div class="tree" style="font:14px var(--mono);display:grid;gap:2px"></div><div class="info3d" data-i><b>Bir dosyaya tıkla</b>Her dosyanın ne işe yaradığını gör.</div></div>`;
    const tr = b.querySelector('.tree');
    tr.innerHTML = F.map((f, i) => `<button data-f="${i}" style="text-align:left;background:none;border:0;padding:7px 8px 7px ${10 + f[0] * 20}px;border-radius:7px;cursor:pointer;color:${f[1].endsWith('/') ? '#9cc4ff' : '#d7e0ec'};min-height:36px">${f[1].endsWith('/') ? '▸ ' : '· '}${esc(f[1])}</button>`).join('');
    tr.querySelectorAll('button').forEach(bt => bt.onclick = () => { tr.querySelectorAll('button').forEach(x => x.style.background = x === bt ? 'var(--panel2)' : 'none'); const f = F[+bt.dataset.f]; b.querySelector('[data-i]').innerHTML = `<b>${esc(f[1])}</b>${f[2]}`; });
  };

  /* ====================== 7. Robot döngüsü ====================== */
  W.loop = (b) => {
    b.innerHTML = `<div class="row" style="margin:0 0 10px">${seg('m', [['Disabled', 'Disabled'], ['Autonomous', 'Autonomous'], ['Teleop', 'Teleop'], ['Utility', 'Utility (Test)']], 0)}<label style="display:flex;gap:8px;align-items:center;font-size:14px;margin-left:auto"><input type="checkbox" data-blk style="width:20px;height:20px;accent-color:#ff4f4f">Döngüde Thread.sleep(100) var</label></div>
      <div class="cv"></div><pre class="log" style="height:150px;overflow:auto;background:#070a0e;border:1px solid var(--line);border-radius:10px;margin-top:10px;font-size:12.5px"></pre>`;
    const c = cvs(b.querySelector('.cv'), 150), log = b.querySelector('.log');
    let mode = 'Disabled', pend = null, t = 0, cyc = 0, blk = false, hist = [], acc = 0;
    const pfx = {Disabled: 'disabled', Autonomous: 'autonomous', Teleop: 'teleop', Utility: 'utility'};
    const add = (s, col) => { const d = document.createElement('div'); d.textContent = s; if (col) d.style.color = col; log.appendChild(d); while (log.children.length > 80) log.firstChild.remove(); log.scrollTop = log.scrollHeight; };
    bindSeg(b, 'm', v => { pend = v; });
    b.querySelector('[data-blk]').onchange = e => { blk = e.target.checked; };
    add('robot başlatıldı: Robot() kurucusu çalıştı', K.ok);
    const lp = loop(dt => {
      t += dt; acc += dt;
      const period = blk ? .12 : .02, slow = 12;
      while (acc >= period * slow) {
        acc -= period * slow; cyc++;
        if (pend && pend !== mode) { add(`${pfx[mode]}Exit()`, K.warn); mode = pend; add(`${pfx[mode]}Init()`, K.ok); }
        pend = null;
        add(`[${(cyc * 20).toString().padStart(5)} ms] robotPeriodic() → CommandScheduler.run()  |  ${pfx[mode]}Periodic()`);
        if (blk) add('Watchdog: Loop time of 0.02s overrun! (döngü 120 ms sürdü)', K.red);
        hist.push({mode, blk}); if (hist.length > 40) hist.shift();
      }
      const {ctx, w, h} = c; if (!w) return;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const n = 40, bw = (w - 20) / n;
      const mc = {Disabled: '#3a4556', Autonomous: K.vio, Teleop: K.blue, Utility: K.warn};
      hist.forEach((hh, i) => {
        const x = 10 + i * bw;
        ctx.fillStyle = mc[hh.mode]; rrect(ctx, x + 1, 30, bw - 2, 50, 3); ctx.fill();
        if (hh.blk) { ctx.fillStyle = K.red; ctx.fillRect(x + 1, 84, bw - 2, 6); }
      });
      txt(ctx, 'Her kutu bir döngü (20 ms). Döngüler yavaşlatılarak gösteriliyor.', 10, 18, K.mute, 12);
      txt(ctx, `Mod: ${mode}`, 10, 112, '#fff', 14);
      txt(ctx, blk ? 'Döngü 20 ms yerine 120 ms sürüyor: robot 6 kat geç tepki veriyor!' : 'Döngü zamanında: robot saniyede 50 kez güncelleniyor.', 10, 134, blk ? K.red : K.ok, 13);
    });
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); c.stop(); };
  };

  /* ====================== 8. Command Scheduler simülatörü ====================== */
  W.scheduler = (b) => {
    const SUB = ['Drive', 'Intake', 'Elevator'];
    const DEF = {Drive: ['Joystick ile sür', 0], Elevator: ['Yüksekliği koru', 0]};
    const CMD = [
      ['Topla', ['Intake'], 2.5, 'Intake motorunu parça algılanana kadar çalıştırır.'],
      ['Dışarı at', ['Intake'], 1, 'Intake\'i ters çevirip parçayı atar.'],
      ['Yükselt: L3', ['Elevator'], 1.6, 'Elevator\'u L3 yüksekliğine çıkarır.'],
      ['Skor sırası', ['Elevator', 'Intake'], 3.2, 'Sequence: yükselt → bırak → indir. İki subsystem\'i birden ister.'],
      ['Hedefe hizalan', ['Drive'], 2, 'Vision ile hedefe döner; Drive\'ı ister, sürücünün joystick komutunu keser.'],
      ['LED yak', [], 1.5, 'Hiçbir subsystem istemez; her şeyle paralel çalışabilir.']
    ];
    b.innerHTML = `<div class="row" style="margin:0 0 12px">${CMD.map((c, i) => `<button class="btn ghost" data-c="${i}" title="${c[3]}">${c[0]}<small style="display:block;font-size:11.5px;color:var(--mute);font-weight:500">${c[1].length ? c[1].join(' + ') : 'gereksinim yok'}</small></button>`).join('')}</div>
      <div class="subs" style="display:grid;gap:8px"></div><pre class="log" style="height:130px;overflow:auto;background:#070a0e;border:1px solid var(--line);border-radius:10px;margin-top:12px;font-size:12.5px"></pre>`;
    const subs = b.querySelector('.subs'), log = b.querySelector('.log');
    let running = [], extra = [];
    const add = (s, col) => { const d = document.createElement('div'); d.textContent = s; if (col) d.style.color = col; log.appendChild(d); while (log.children.length > 60) log.firstChild.remove(); log.scrollTop = log.scrollHeight; };
    const draw = () => {
      subs.innerHTML = SUB.map(s => {
        const r = running.find(c => c.req.includes(s));
        const name = r ? r.name : DEF[s] ? DEF[s][0] + ' (default)' : 'boşta';
        const pct = r ? 100 * r.t / r.dur : 0;
        return `<div style="display:grid;grid-template-columns:100px minmax(0,1fr);gap:10px;align-items:center"><b style="font:600 14px var(--hf)">${s}</b><div style="position:relative;height:40px;border-radius:9px;background:var(--panel);border:1px solid ${r ? K.blue : 'var(--line)'};overflow:hidden"><i style="position:absolute;inset:0 auto 0 0;width:${pct}%;background:var(--blueT)"></i><span style="position:relative;display:block;padding:9px 12px;font-size:14px;color:${r ? '#fff' : 'var(--mute)'}">${name}</span></div></div>`;
      }).join('') + `<div style="display:grid;grid-template-columns:100px minmax(0,1fr);gap:10px;align-items:center"><b style="font:600 14px var(--hf)">Diğer</b><div style="font-size:14px;color:var(--ink2)">${running.filter(c => !c.req.length).map(c => c.name).join(', ') || '—'}</div></div>`;
    };
    b.querySelectorAll('[data-c]').forEach(bt => bt.onclick = () => {
      const [name, req, dur] = CMD[+bt.dataset.c];
      running.filter(r => r.req.some(q => req.includes(q))).forEach(r => { add(`✗ "${r.name}" KESİLDİ (interrupted): "${name}" aynı subsystem'i istedi → end(true)`, K.red); });
      running = running.filter(r => !r.req.some(q => req.includes(q)));
      running.push({name, req, dur, t: 0});
      add(`▶ "${name}" zamanlandı → initialize()`, K.ok);
      draw();
    });
    const lp = loop(dt => {
      let ch = false;
      running.forEach(r => { r.t += dt; });
      running = running.filter(r => { if (r.t >= r.dur) { add(`✓ "${r.name}" bitti: isFinished() = true → end(false)`, K.cyan); ch = true; r.req.forEach(s => { if (DEF[s]) add(`↺ ${s} boşta: default command "${DEF[s][0]}" yeniden başladı`, K.mute); }); return false; } return true; });
      draw();
    });
    add('Scheduler her 20 ms\'de çalışıyor. Bir komut butonuna bas.', K.mute);
    draw();
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); };
  };

  /* ====================== 9. Komut yaşam döngüsü ====================== */
  W.lifecycle = (b) => {
    const code = [
      'public class IntakeUntilPiece extends Command {',
      '  public IntakeUntilPiece(Intake intake) {',
      '    this.intake = intake;',
      '    addRequirements(intake);',
      '  }',
      '  @Override public void initialize() {',
      '    intake.setVoltage(8.0);        // motoru çalıştır',
      '  }',
      '  @Override public void execute() {',
      '    // her 20 ms: burada ek bir şey yok',
      '  }',
      '  @Override public boolean isFinished() {',
      '    return intake.hasPiece();      // sensör parçayı gördü mü?',
      '  }',
      '  @Override public void end(boolean interrupted) {',
      '    intake.stop();                 // her durumda motoru durdur',
      '  }',
      '}'];
    const R = {init: [5, 7], exec: [8, 10], fin: [11, 13], end: [14, 16]};
    b.innerHTML = `<div class="wgrid"><div class="code" style="margin:0"><pre><code class="lc"></code></pre></div><div class="ctl">
      <div class="stat"><div><small>Durum</small><b data-s>Zamanlanmadı</b></div><div><small>execute() sayısı</small><b data-n>0</b></div></div>
      <button class="btn" data-a="sch">schedule() et</button><button class="btn ghost" data-a="tick">20 ms ilerle (bir döngü)</button><button class="btn ghost" data-a="sens">Sensörü tetikle (parça geldi)</button><button class="btn ghost" data-a="int">Başka komutla kes (interrupt)</button>
      <div class="info3d" data-i style="min-height:70px">Komutu zamanla, sonra döngüleri tek tek ilerlet.</div></div></div>`;
    let st = 'idle', n = 0, piece = false, hlr = null;
    const draw = () => {
      b.querySelector('.lc').innerHTML = code.map((l, i) => `<span style="display:block;${hlr && i >= hlr[0] && i <= hlr[1] ? 'background:rgba(59,140,255,.18);box-shadow:inset 3px 0 #3b8cff' : ''}">${FRC.hl(l) || ' '}</span>`).join('');
      b.querySelector('[data-s]').textContent = {idle: 'Zamanlanmadı', run: 'Çalışıyor', done: 'Bitti', intr: 'Kesildi'}[st];
      b.querySelector('[data-n]').textContent = n;
    };
    const say = s => b.querySelector('[data-i]').innerHTML = s;
    b.querySelectorAll('[data-a]').forEach(bt => bt.onclick = () => {
      const a = bt.dataset.a;
      if (a === 'sch') { if (st === 'run') { say('Komut zaten çalışıyor.'); return; } st = 'run'; n = 0; piece = false; hlr = R.init; say('<b>initialize()</b> bir kez çağrıldı: motor 8 V ile çalışmaya başladı.'); }
      else if (st !== 'run') { say('Önce komutu zamanla (schedule).'); return; }
      else if (a === 'tick') { n++; hlr = R.exec; say(`Döngü #${n}: scheduler önce <b>execute()</b>, sonra <b>isFinished()</b> çağırdı. Sonuç: ${piece ? 'true' : 'false'}.`); if (piece) { st = 'done'; hlr = R.end; say(`isFinished() <b>true</b> döndü → <b>end(false)</b> çağrıldı: motor durdu. interrupted=false çünkü komut kendi kendine bitti.`); } }
      else if (a === 'sens') { piece = true; hlr = R.fin; say('Sensör parçayı gördü. Bir sonraki döngüde isFinished() true dönecek. "20 ms ilerle"ye bas.'); }
      else if (a === 'int') { st = 'intr'; hlr = R.end; say('Aynı subsystem\'i isteyen başka bir komut zamanlandı → <b>end(true)</b> çağrıldı. interrupted=true. Motor yine de durdu, çünkü temizlik kodu end() içinde.'); }
      draw();
    });
    draw();
  };

  /* ====================== 10. Komut birleştirme (composition) ====================== */
  W.compose = (b) => {
    b.innerHTML = `<div class="row" style="margin:0 0 10px">${seg('k', [['seq', 'sequence'], ['par', 'parallel'], ['race', 'race'], ['dead', 'deadline']])}</div>
      <div class="wgrid"><div><div class="cv"></div><div class="code" style="margin:10px 0 0"><pre><code class="cc"></code></pre></div></div><div class="ctl">${SL('a', 'A: Elevator yükselt (sn)', .5, 4, .1, 1.5)}${SL('b', 'B: Bilek çevir (sn)', .5, 4, .1, 2.5)}${SL('c', 'C: Intake çalıştır (sn)', .5, 4, .1, 1)}<div class="info3d" data-i></div></div></div>`;
    const c = cvs(b.querySelector('.cv'), 180);
    let k = 'seq';
    const ex = {seq: 'Komutlar sırayla çalışır: biri bitince diğeri başlar. Toplam süre = süreler toplamı.', par: 'Hepsi aynı anda başlar; grup, EN SON biten komut bitince biter.', race: 'Hepsi aynı anda başlar; İLK biten komut bitince grup biter ve diğerleri kesilir.', dead: 'İlk komut "deadline"dır: o bitince grup biter, diğerleri kesilir. Diğerleri daha önce biterse sadece onlar durur.'};
    const cd = {
      seq: `Commands.sequence(\n    elevator.raise(),   // A\n    wrist.flip(),       // B\n    intake.run()        // C\n);\n// veya: elevator.raise().andThen(wrist.flip()).andThen(intake.run())`,
      par: `Commands.parallel(\n    elevator.raise(),   // A\n    wrist.flip(),       // B\n    intake.run()        // C\n);\n// veya: elevator.raise().alongWith(wrist.flip(), intake.run())`,
      race: `Commands.race(\n    elevator.raise(),   // A\n    wrist.flip(),       // B\n    intake.run()        // C\n);\n// veya: elevator.raise().raceWith(wrist.flip(), intake.run())`,
      dead: `Commands.deadline(\n    elevator.raise(),   // A = deadline\n    wrist.flip(),       // B\n    intake.run()        // C\n);\n// veya: wrist.flip().alongWith(intake.run()).withDeadline(elevator.raise())`
    };
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      const d = [v.a, v.b, v.c], nm = ['A', 'B', 'C'], col = [K.blue, K.vio, K.ok];
      let bars = [], total;
      if (k === 'seq') { let t = 0; bars = d.map((x, i) => { const r = [t, t + x, false]; t += x; return r; }); total = t; }
      else if (k === 'par') { total = Math.max(...d); bars = d.map(x => [0, x, false]); }
      else if (k === 'race') { total = Math.min(...d); bars = d.map(x => [0, Math.min(x, total), x > total]); }
      else { total = d[0]; bars = d.map(x => [0, Math.min(x, total), x > total]); }
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const T = 12, sx = (w - 60) / T;
      for (let s = 0; s <= T; s++) { line(ctx, [[40 + s * sx, 10], [40 + s * sx, h - 30]], K.grid, 1); if (s % 2 === 0) txt(ctx, s + ' sn', 40 + s * sx, h - 12, K.mute, 11, 'center'); }
      bars.forEach(([s, e, cut], i) => {
        const y = 18 + i * 42;
        txt(ctx, nm[i], 18, y + 20, '#fff', 14, 'center');
        if (cut) { ctx.strokeStyle = col[i]; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; rrect(ctx, 40 + s * sx, y, d[i] * sx, 28, 6); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = col[i]; rrect(ctx, 40 + s * sx, y, (e - s) * sx, 28, 6); ctx.fill();
        if (cut) txt(ctx, 'kesildi', 40 + e * sx + 6, y + 19, K.red, 12);
      });
      line(ctx, [[40 + total * sx, 8], [40 + total * sx, h - 28]], K.warn, 2.5);
      txt(ctx, `grup biter: ${total.toFixed(1)} sn`, Math.min(w - 8, 40 + total * sx + 6), 14, K.warn, 12, 40 + total * sx > w - 120 ? 'right' : 'left');
      b.querySelector('.cc').innerHTML = FRC.hl(cd[k]);
      b.querySelector('[data-i]').innerHTML = `<b>${k}</b>${ex[k]}`;
    };
    const v = bind(b, {a: x => x.toFixed(1), b: x => x.toFixed(1), c: x => x.toFixed(1)}, draw);
    bindSeg(b, 'k', x => { k = x; draw(); });
    c.onresize = draw;
    return () => c.stop();
  };

  /* ====================== 11. Trigger bağlama türleri ====================== */
  W.triggers = (b) => {
    b.innerHTML = `<div class="row" style="margin:0 0 10px"><button class="btn" data-h style="user-select:none;touch-action:none;min-width:200px">A butonunu basılı tut</button><span class="hint" style="margin:0">ya da bu kutu seçiliyken boşluk tuşu</span></div><div class="cv"></div>
      <p class="hint">Her satır, aynı butona farklı şekilde bağlanmış 1,5 saniyelik bir komutu gösterir. Mavi: buton basılı. Yeşil: komut çalışıyor.</p>`;
    const c = cvs(b.querySelector('.cv'), 250);
    const R = [['onTrue', 'Basınca başlar, kendi bitene kadar çalışır'], ['whileTrue', 'Basılı tuttuğun sürece çalışır, bırakınca kesilir'], ['toggleOnTrue', 'Her basışta aç/kapa'], ['onFalse', 'Bırakınca başlar'], ['whileFalse', 'Basılı DEĞİLken çalışır']];
    let held = false, prev = false, hist = [], st = R.map(() => ({on: false, t: 0})), T = 0;
    const hb = b.querySelector('[data-h]');
    const set = v => { held = v; hb.style.background = v ? K.ok : ''; };
    hb.addEventListener('pointerdown', e => { e.preventDefault(); set(true); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => hb.addEventListener(ev, () => set(false)));
    hb.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); set(true); } });
    hb.addEventListener('keyup', e => { if (e.key === ' ') set(false); });
    const D = 1.5;
    const lp = loop(dt => {
      T += dt;
      const rise = held && !prev, fall = !held && prev; prev = held;
      st.forEach((s, i) => {
        if (s.on) s.t += dt;
        const k = R[i][0];
        if (k === 'onTrue') { if (rise && !s.on) { s.on = true; s.t = 0; } }
        if (k === 'whileTrue') { if (rise) { s.on = true; s.t = 0; } if (fall) s.on = false; }
        if (k === 'toggleOnTrue') { if (rise) { s.on = !s.on; s.t = 0; } }
        if (k === 'onFalse') { if (fall && !s.on) { s.on = true; s.t = 0; } }
        if (k === 'whileFalse') { if (fall) { s.on = true; s.t = 0; } if (rise) s.on = false; if (T < .1 && !held) s.on = true; }
        if (s.on && s.t >= D && k !== 'toggleOnTrue' && k !== 'whileFalse') s.on = false;
        if (s.on && k === 'whileTrue' && s.t >= D) s.on = false;
      });
      hist.push([held, ...st.map(s => s.on)]); if (hist.length > 360) hist.shift();
      const {ctx, w, h} = c; if (!w) return;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const lx = Math.min(250, w * .42), rw = w - lx - 10, n = hist.length, bw = rw / 360;
      const rows = [['A butonu', ''], ...R];
      rows.forEach((r, i) => {
        const y = 10 + i * 39;
        txt(ctx, r[0], 10, y + 15, i ? '#fff' : K.cyan, 13.5);
        if (r[1] && w > 520) txt(ctx, r[1], 10, y + 31, K.mute, 11.5);
        ctx.fillStyle = '#0d131a'; ctx.fillRect(lx, y + 4, rw, 24);
        ctx.fillStyle = i ? K.ok : K.blue;
        let s0 = -1;
        for (let j = 0; j <= n; j++) {
          const on = j < n && hist[j][i];
          if (on && s0 < 0) s0 = j;
          if (!on && s0 >= 0) { ctx.fillRect(lx + (360 - n + s0) * bw, y + 6, (j - s0) * bw, 20); s0 = -1; }
        }
      });
    });
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); c.stop(); };
  };

  /* ====================== 12. Birim / oran hesaplayıcı ====================== */
  W.units = (b) => {
    b.innerHTML = `<div class="wgrid"><div class="ctl">${SL('r', 'Motor dönüşü (rotor rotations)', 0, 200, .5, 50)}${SL('g', 'Dişli oranı (motor : mekanizma)', 1, 100, .5, 25)}${SL('d', 'Tambur/tekerlek çapı (cm)', 2, 15, .5, 5)}</div>
      <div><div class="stat"><div><small>Mekanizma dönüşü</small><b data-a></b></div><div><small>Derece</small><b data-b></b></div><div><small>Radyan</small><b data-c></b></div><div><small>Doğrusal yol (tambur)</small><b data-e></b></div></div>
      <div class="code" style="margin:12px 0 0"><pre><code data-cd></code></pre></div></div></div>`;
    const draw = () => {
      const m = v.r / v.g, deg = m * 360, rad = m * 2 * Math.PI, lin = m * Math.PI * v.d / 100;
      b.querySelector('[data-a]').textContent = m.toFixed(3) + ' tur';
      b.querySelector('[data-b]').textContent = deg.toFixed(1) + '°';
      b.querySelector('[data-c]').textContent = rad.toFixed(3);
      b.querySelector('[data-e]').textContent = lin.toFixed(3) + ' m';
      b.querySelector('[data-cd]').innerHTML = FRC.hl(`// Phoenix 6: oranı bir kez konfigürasyona yaz\ncfg.Feedback.SensorToMechanismRatio = ${v.g};\n// Artık getPosition() doğrudan mekanizma turu verir:\ndouble turns = motor.getPosition().getValueAsDouble(); // ${m.toFixed(3)}\ndouble meters = turns * Math.PI * ${(v.d / 100).toFixed(3)}; // ${lin.toFixed(3)} m`);
    };
    const v = bind(b, {r: x => x.toFixed(1), g: x => x.toFixed(1) + ':1', d: x => x.toFixed(1) + ' cm'}, draw);
    draw();
  };

  /* ====================== 13. Kontrol simülatörü (PID/FF/bang-bang) ====================== */
  W.ctrl = (b, o) => {
    const plant = o.plant || 'arm';
    const P = {
      arm: {kS: .12, kG: .9, kV: 1.8, kA: .12, lo: -.4, hi: 2.4, u: '°', sc: 180 / Math.PI, sp: [0, Math.PI / 4, Math.PI / 2], init: 0, name: 'Kol açısı'},
      elevator: {kS: .15, kG: .6, kV: 4, kA: .35, lo: 0, hi: 1.25, u: ' m', sc: 1, sp: [.2, .6, 1.1], init: 0, name: 'Yükseklik'},
      flywheel: {kS: .2, kG: 0, kV: .12, kA: .03, lo: -1e9, hi: 1e9, u: ' rps', sc: 1, sp: [40, 70, 90], init: 0, name: 'Hız'}
    }[plant];
    const show = o.show || ['kP', 'kD'];
    const R = {kP: [0, plant === 'flywheel' ? 2 : plant === 'elevator' ? 80 : 40, .01], kI: [0, plant === 'flywheel' ? 2 : 20, .01], kD: [0, plant === 'flywheel' ? .2 : 8, .01], kG: [0, 2, .01], kV: [0, plant === 'flywheel' ? .2 : 5, .001], kS: [0, .5, .01]};
    const init = Object.assign({kP: 0, kI: 0, kD: 0, kG: 0, kV: 0, kS: 0}, o.init || {});
    const modes = o.modes || ['pid'];
    const MN = {open: 'Açık döngü', bang: 'Bang-bang', pid: plant === 'flywheel' ? 'PID + FF' : 'PID + FF'};
    b.innerHTML = `<div class="wgrid"><div><div class="cv"></div>${legend([[K.warn, 'Hedef'], [K.blue, 'Gerçek'], [K.vio, 'Motor voltajı']])}</div><div class="ctl">
      ${modes.length > 1 ? seg('md', modes.map(m => [m, MN[m]]), modes.indexOf(o.mode || modes[modes.length - 1])) : ''}
      <div data-open style="display:none">${SL('ov', 'Sabit voltaj', 0, 12, .1, 6)}</div>
      <div data-pid>${show.map(k => SL(k, k, R[k][0], R[k][1], R[k][2], init[k])).join('')}</div>
      <div class="row" style="margin:0">${P.sp.map(s => `<button class="btn ghost" data-sp="${s}">Hedef ${Math.round(s * P.sc * 100) / 100}${P.u}</button>`).join('')}</div>
      ${plant === 'flywheel' ? '<button class="btn ghost" data-dist>Top atıldı (hız düşer)</button>' : '<button class="btn ghost" data-dist>Dış kuvvet uygula (çarpma)</button>'}
      <div class="stat"><div><small>${P.name}</small><b data-x>0</b></div><div><small>Aşım</small><b data-os>—</b></div><div><small>Kalıcı hata</small><b data-e>—</b></div><div><small>Oturma süresi</small><b data-st>—</b></div></div>
      ${o.challenge ? `<div class="info3d" data-ch style="min-height:0"><b>Görev</b>${o.challenge}</div>` : ''}
    </div></div>`;
    const c = cvs(b.querySelector('.cv'), 300);
    let mode = modes.length > 1 ? (o.mode || modes[modes.length - 1]) : modes[0];
    const v = bind(b, {kP: x => x.toFixed(2), kI: x => x.toFixed(2), kD: x => x.toFixed(2), kG: x => x.toFixed(2), kV: x => x.toFixed(3), kS: x => x.toFixed(2), ov: x => x.toFixed(1) + ' V'});
    let x = P.init, vel = 0, sp = P.sp[1], t = 0, integ = 0, lastE = null, u = 0, acc = 0, hist = [], stepT = 0, peak = null, settle = null, x0 = x, done = false;
    const setSP = s => { sp = s; stepT = t; peak = null; settle = null; x0 = x; integ = 0; done = false; };
    if (modes.length > 1) bindSeg(b, 'md', m => { mode = m; b.querySelector('[data-open]').style.display = m === 'open' ? '' : 'none'; b.querySelector('[data-pid]').style.display = m === 'pid' ? '' : 'none'; setSP(sp); });
    b.querySelector('[data-open]').style.display = mode === 'open' ? '' : 'none'; b.querySelector('[data-pid]').style.display = mode === 'pid' ? '' : 'none';
    b.querySelectorAll('[data-sp]').forEach(bt => bt.onclick = () => setSP(+bt.dataset.sp));
    b.querySelector('[data-dist]').onclick = () => { if (plant === 'flywheel') vel *= .65; else vel += plant === 'arm' ? -4 : -1.5; };
    b.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => setSP(sp)));
    const ctrl = () => {
      const meas = plant === 'flywheel' ? vel : x, e = sp - meas;
      if (mode === 'open') return v.ov;
      if (mode === 'bang') return plant === 'flywheel' ? (e > 0 ? 12 : 0) : (e > 0 ? 12 : -12);
      integ = clamp(integ + e * .02, -20, 20);
      const d = lastE === null ? 0 : (e - lastE) / .02; lastE = e;
      let ff = 0;
      if (plant === 'arm') ff = (v.kG || 0) * Math.cos(x) + (v.kS || 0) * Math.sign(e);
      else if (plant === 'elevator') ff = (v.kG || 0) + (v.kS || 0) * Math.sign(e);
      else ff = (v.kV || 0) * sp + (v.kS || 0) * Math.sign(sp);
      return (v.kP || 0) * e + (v.kI || 0) * integ + (v.kD || 0) * d + ff;
    };
    const lp = loop(dt => {
      acc += dt;
      while (acc >= .02) {
        acc -= .02;
        u = clamp(ctrl(), -12, 12);
        for (let i = 0; i < 4; i++) {
          const h = .005, g = plant === 'arm' ? P.kG * Math.cos(x) : P.kG;
          let a = (u - g - P.kV * vel - (Math.abs(vel) > 1e-3 ? P.kS * Math.sign(vel) : 0)) / P.kA;
          if (Math.abs(vel) < 1e-3 && Math.abs(u - g) < P.kS) { a = 0; vel = 0; }
          vel += a * h; x += vel * h;
          if (x < P.lo) { x = P.lo; vel = Math.max(0, vel); } if (x > P.hi) { x = P.hi; vel = Math.min(0, vel); }
        }
        t += .02;
        const meas = plant === 'flywheel' ? vel : x;
        hist.push([t, meas, u]); while (hist.length && hist[0][0] < t - 6) hist.shift();
        const span = Math.abs(sp - x0) || 1;
        const over = (meas - sp) * Math.sign(sp - x0) / span;
        peak = Math.max(peak ?? -1, over);
        if (Math.abs(meas - sp) > span * .03) settle = null; else if (settle === null) settle = t - stepT;
      }
      const {ctx, w, h} = c; if (!w) return;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const mw = Math.min(150, w * .3);
      // mekanizma çizimi
      const meas = plant === 'flywheel' ? vel : x;
      if (plant === 'arm') {
        const cx = mw / 2, cy = h * .55, L = mw * .4;
        ctx.strokeStyle = '#3a4556'; ctx.lineWidth = 6; line(ctx, [[cx, cy], [cx, h - 16]], '#3a4556', 8);
        const ta = sp; line(ctx, [[cx, cy], [cx + Math.cos(ta) * L, cy - Math.sin(ta) * L]], K.warn, 2, [5, 5]);
        line(ctx, [[cx, cy], [cx + Math.cos(x) * L, cy - Math.sin(x) * L]], K.blue, 9);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
      } else if (plant === 'elevator') {
        const x1 = mw * .3, x2 = mw * .7, top = 20, bot = h - 20, Y = q => bot - q / 1.25 * (bot - top - 30);
        line(ctx, [[x1, top], [x1, bot]], '#3a4556', 6); line(ctx, [[x2, top], [x2, bot]], '#3a4556', 6);
        line(ctx, [[x1 - 10, Y(sp)], [x2 + 10, Y(sp)]], K.warn, 2, [5, 5]);
        ctx.fillStyle = K.blue; rrect(ctx, x1 - 8, Y(x) - 26, x2 - x1 + 16, 26, 5); ctx.fill();
      } else {
        const cx = mw / 2, cy = h / 2, r = mw * .32;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * vel * .4);
        ctx.strokeStyle = K.blue; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
        for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); line(ctx, [[0, 0], [r, 0]], K.blue, 3); }
        ctx.restore();
        txt(ctx, `${vel.toFixed(0)} rps`, cx, cy + r + 24, '#fff', 13, 'center');
      }
      // grafik
      const gx = mw + 10, gw = w - gx - 8;
      let vmin, vmax;
      if (plant === 'flywheel') { vmin = -5; vmax = 110; } else if (plant === 'arm') { vmin = -.5; vmax = 2.4; } else { vmin = -.05; vmax = 1.3; }
      const tA = Math.max(6, t), t0 = tA - 6;
      const g = plot(ctx, gx, 8, gw, h * .68, [{d: hist.map(([a]) => [a, sp]), c: K.warn, w: 1.5, dash: [5, 4]}, {d: hist.map(([a, m]) => [a, m]), c: K.blue, w: 2.5}], {t0, t1: tA, v0: vmin, v1: vmax, label: P.name, yl: [Math.round(vmin * P.sc) + P.u, Math.round(vmax * P.sc) + P.u]});
      plot(ctx, gx, h * .68 + 14, gw, h * .32 - 22, [{d: hist.map(([a, , uu]) => [a, uu]), c: K.vio, w: 1.8}], {t0, t1: tA, v0: -12.5, v1: 12.5, label: 'Voltaj', yl: ['-12 V', '+12 V']});
      b.querySelector('[data-x]').textContent = (meas * P.sc).toFixed(plant === 'elevator' ? 2 : 0) + P.u;
      b.querySelector('[data-os]').textContent = peak === null ? '—' : '%' + Math.max(0, peak * 100).toFixed(0);
      b.querySelector('[data-e]').textContent = ((sp - meas) * P.sc).toFixed(plant === 'elevator' ? 3 : 1) + P.u;
      b.querySelector('[data-st]').textContent = settle === null ? '—' : settle.toFixed(2) + ' sn';
      const ch = b.querySelector('[data-ch]');
      if (ch && !done && settle !== null && settle < (o.goal?.t || 1) && peak < (o.goal?.os || .05) && Math.abs(sp - meas) * P.sc < (o.goal?.e || 2) && mode === 'pid' && t - stepT > settle + .4) {
        done = true; ch.innerHTML = `<b style="color:var(--ok)">Görev tamamlandı!</b>${o.challenge}<br>Oturma süresi ${settle.toFixed(2)} sn, aşım %${Math.max(0, peak * 100).toFixed(0)}.`;
      }
    });
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); c.stop(); };
  };

  /* ====================== 14. Hareket profili ====================== */
  W.profile = (b) => {
    b.innerHTML = `<div class="wgrid"><div><div class="cv"></div>${legend([[K.blue, 'Konum'], [K.ok, 'Hız'], [K.vio, 'İvme']])}</div><div class="ctl">${SL('d', 'Gidilecek mesafe (m)', .1, 2, .05, 1.2)}${SL('v', 'Maks. hız (m/s)', .2, 4, .1, 1.5)}${SL('a', 'Maks. ivme (m/s²)', .5, 10, .1, 3)}
      <div class="stat"><div><small>Toplam süre</small><b data-t></b></div><div><small>Profil şekli</small><b data-s></b></div><div><small>Ulaşılan tepe hız</small><b data-p></b></div></div><button class="btn ghost" data-play>Animasyonu oynat</button></div></div>`;
    const c = cvs(b.querySelector('.cv'), 260);
    let anim = -1;
    const prof = () => {
      const D = v.d, V = v.v, A = v.a;
      let ta = V / A, da = .5 * A * ta * ta, tc, vp = V;
      if (2 * da > D) { ta = Math.sqrt(D / A); vp = A * ta; da = D / 2; tc = 0; } else tc = (D - 2 * da) / V;
      const T = 2 * ta + tc;
      const at = t => t < ta ? [.5 * A * t * t, A * t, A] : t < ta + tc ? [da + vp * (t - ta), vp, 0] : t < T ? (() => { const r = T - t; return [D - .5 * A * r * r, A * r, -A]; })() : [D, 0, 0];
      return {T, at, vp, tri: tc === 0};
    };
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      const p = prof();
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const ex = 44, gw = w - ex - 8;
      const N = 120, tt = [...Array(N + 1)].map((_, i) => p.T * i / N);
      const t1 = Math.max(p.T * 1.05, .5);
      plot(ctx, ex, 8, gw, h - 16, [
        {d: tt.map(t => [t, p.at(t)[0] / 2]), c: K.blue, w: 2.5},
        {d: tt.map(t => [t, p.at(t)[1] / 4]), c: K.ok, w: 2.5},
        {d: tt.map(t => [t, p.at(t)[2] / 20]), c: K.vio, w: 1.6}
      ], {t0: 0, t1, v0: -.55, v1: 1.05, label: 'Zaman →'});
      // mini elevator
      const pos = anim >= 0 ? p.at(anim)[0] : v.d;
      line(ctx, [[20, 16], [20, h - 16]], '#3a4556', 5);
      ctx.fillStyle = K.blue; rrect(ctx, 10, h - 16 - pos / 2 * (h - 40) - 14, 20, 14, 3); ctx.fill();
      if (anim >= 0) line(ctx, [[ex + anim / t1 * gw, 8], [ex + anim / t1 * gw, h - 8]], K.warn, 1.5);
      b.querySelector('[data-t]').textContent = p.T.toFixed(2) + ' sn';
      b.querySelector('[data-s]').textContent = p.tri ? 'Üçgen' : 'Yamuk';
      b.querySelector('[data-p]').textContent = p.vp.toFixed(2) + ' m/s';
    };
    const v = bind(b, {d: x => x.toFixed(2) + ' m', v: x => x.toFixed(1), a: x => x.toFixed(1)}, draw);
    c.onresize = draw;
    b.querySelector('[data-play]').onclick = () => { anim = 0; };
    const lp = loop(dt => { if (anim < 0) return; anim += dt; if (anim > prof().T + .3) anim = -1; draw(); });
    return () => { lp.stop(); c.stop(); };
  };

  /* ====================== 15. Swerve kinematiği ====================== */
  W.kin = (b) => {
    b.innerHTML = `<div class="wgrid"><div><div class="cv"></div>${legend([[K.blue, 'Öteleme (vx, vy)'], [K.red, 'Dönme (ω × r)'], [K.ok, 'Toplam = modül durumu']])}</div><div class="ctl">${SL('vx', 'vx: ileri hız (m/s)', -4, 4, .1, 2)}${SL('vy', 'vy: sola hız (m/s)', -4, 4, .1, 0)}${SL('om', 'ω: dönüş hızı (rad/s)', -6, 6, .1, 2)}
      <label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" data-ds checked style="width:20px;height:20px">desaturateWheelSpeeds (maks 4.5 m/s)</label>
      <div class="tw" style="margin:0"><table><thead><tr><th>Modül</th><th>Açı</th><th>Hız</th></tr></thead><tbody data-tb></tbody></table></div></div></div>`;
    const c = cvs(b.querySelector('.cv'), w => Math.min(360, w * .9));
    const MP = [['Ön sol', .3, .3], ['Ön sağ', .3, -.3], ['Arka sol', -.3, .3], ['Arka sağ', -.3, -.3]];
    let ds = true;
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, s = Math.min(w, h) / 2.2, ps = 24;
      ctx.fillStyle = '#1a222d'; ctx.strokeStyle = K.red; ctx.lineWidth = 6; rrect(ctx, cx - .36 * s, cy - .36 * s, .72 * s, .72 * s, 6); ctx.fill(); ctx.stroke();
      arrow(ctx, cx, cy, cx, cy - .25 * s, K.warn, 3); txt(ctx, 'ön', cx + 6, cy - .2 * s, K.warn, 12);
      let st = MP.map(([n, x, y]) => { const ux = v.vx - v.om * y, uy = v.vy + v.om * x; return {n, x, y, ux, uy, sp: Math.hypot(ux, uy), tx: v.vx, ty: v.vy, rx: -v.om * y, ry: v.om * x}; });
      const mx = Math.max(...st.map(q => q.sp));
      const k = ds && mx > 4.5 ? 4.5 / mx : 1;
      st.forEach(q => {
        const X = cx - q.y * s, Y = cy - q.x * s;
        const P = (vx, vy) => [X - vy * ps, Y - vx * ps];
        arrow(ctx, X, Y, ...P(q.tx, q.ty), 'rgba(59,140,255,.75)', 2);
        arrow(ctx, X, Y, ...P(q.rx, q.ry), 'rgba(255,79,79,.75)', 2);
        arrow(ctx, X, Y, ...P(q.ux * k, q.uy * k), K.ok, 3.5);
        ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.atan2(-q.ux, -q.uy) + Math.PI);
        ctx.fillStyle = '#0d0f12'; ctx.strokeStyle = '#8e99a6'; ctx.lineWidth = 1.5; rrect(ctx, -6, -11, 12, 22, 3); ctx.fill(); ctx.stroke(); ctx.restore();
      });
      b.querySelector('[data-tb]').innerHTML = st.map(q => `<tr><td>${q.n}</td><td>${(Math.atan2(q.uy, q.ux) * 180 / Math.PI).toFixed(0)}°</td><td style="color:${q.sp * k > 4.49 ? K.warn : 'inherit'}">${(q.sp * k).toFixed(2)} m/s</td></tr>`).join('');
      if (k < 1) txt(ctx, `Doyum: tüm hızlar ${k.toFixed(2)} ile ölçeklendi`, 10, h - 10, K.warn, 12);
    };
    const v = bind(b, {vx: x => x.toFixed(1), vy: x => x.toFixed(1), om: x => x.toFixed(1)}, draw);
    b.querySelector('[data-ds]').onchange = e => { ds = e.target.checked; draw(); };
    c.onresize = draw;
    return () => c.stop();
  };

  /* ====================== 16. Sürülebilir swerve ====================== */
  W.swerve = (b) => {
    b.innerHTML = `<div class="row" style="margin:0 0 10px">${seg('fo', [['field', 'Field-oriented'], ['robot', 'Robot-oriented']])}<button class="btn ghost" data-rs>Gyro sıfırla</button></div>
      <div style="position:relative"><div class="cv"></div><div class="pads" style="position:absolute;inset:auto 0 8px 0;display:flex;justify-content:space-between;padding:0 8px;pointer-events:none"></div></div>
      <p class="hint">Sahaya tıkla, sonra <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ile sür, <kbd>Q</kbd>/<kbd>E</kbd> ile dön. Dokunmatik ekranda ya da fareyle köşedeki çubukları sürükle. Field-oriented modda <kbd>W</kbd> her zaman sahanın "ileri"sidir; robot-oriented modda robotun önüdür.</p>`;
    const c = cvs(b.querySelector('.cv'), w => Math.min(420, w * .55));
    c.c.tabIndex = 0;
    let fo = 'field', pose = {x: 4, y: 2, t: .6}, vel = {x: 0, y: 0, w: 0}, keys = {}, pad = [{x: 0, y: 0}, {x: 0, y: 0}], gyroOff = 0, trail = [], mods = [0, 0, 0, 0];
    bindSeg(b, 'fo', v => { fo = v; });
    b.querySelector('[data-rs]').onclick = () => { gyroOff = pose.t; };
    const kd = e => { const k = e.key.toLowerCase(); if ('wasdqe'.includes(k) && k.length === 1) { keys[k] = e.type === 'keydown'; e.preventDefault(); } };
    c.c.addEventListener('keydown', kd); c.c.addEventListener('keyup', kd); c.c.addEventListener('blur', () => keys = {});
    // sanal çubuklar
    const pads = b.querySelector('.pads');
    pads.innerHTML = [0, 1].map(i => `<div data-pad="${i}" style="pointer-events:auto;width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.18);position:relative;touch-action:none"><i style="position:absolute;left:34px;top:34px;width:28px;height:28px;border-radius:50%;background:rgba(59,140,255,.8)"></i></div>`).join('');
    pads.querySelectorAll('[data-pad]').forEach(p => {
      const i = +p.dataset.pad, knob = p.querySelector('i');
      const mv = e => { const r = p.getBoundingClientRect(); let x = (e.clientX - r.left - 48) / 40, y = (e.clientY - r.top - 48) / 40; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } if (i === 1) y = 0; pad[i] = {x, y}; knob.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
      p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); mv(e); });
      p.addEventListener('pointermove', e => { if (p.hasPointerCapture(e.pointerId)) mv(e); });
      p.addEventListener('pointerup', () => { pad[i] = {x: 0, y: 0}; knob.style.transform = ''; });
    });
    const FW = 16.54, FH = 8.07, MAX = 4.5, MAXW = 4;
    const lp = loop(dt => {
      let jx = (keys.w ? 1 : 0) - (keys.s ? 1 : 0) - pad[0].y, jy = (keys.a ? 1 : 0) - (keys.d ? 1 : 0) - pad[0].x, jw = (keys.q ? 1 : 0) - (keys.e ? 1 : 0) - pad[1].x;
      const m = Math.hypot(jx, jy); if (m > 1) { jx /= m; jy /= m; }
      let vx = jx * MAX, vy = jy * MAX; const w = jw * MAXW;
      if (fo === 'field') { const a = -(pose.t - gyroOff); [vx, vy] = [vx * Math.cos(a) - vy * Math.sin(a), vx * Math.sin(a) + vy * Math.cos(a)]; }
      const r = Math.min(1, dt * 8);
      vel.x = lerp(vel.x, vx, r); vel.y = lerp(vel.y, vy, r); vel.w = lerp(vel.w, w, r);
      const c0 = Math.cos(pose.t), s0 = Math.sin(pose.t);
      pose.x = clamp(pose.x + (vel.x * c0 - vel.y * s0) * dt, .5, FW - .5);
      pose.y = clamp(pose.y + (vel.x * s0 + vel.y * c0) * dt, .5, FH - .5);
      pose.t += vel.w * dt;
      trail.push([pose.x, pose.y]); if (trail.length > 160) trail.shift();
      const {ctx, w: W2, h} = c; if (!W2) return;
      const s = Math.min((W2 - 4) / FW, (h - 4) / FH), ox = (W2 - FW * s) / 2, oy = (h - FH * s) / 2;
      const X = x => ox + x * s, Y = y => h - oy - y * s;
      ctx.fillStyle = '#10151c'; ctx.fillRect(0, 0, W2, h);
      ctx.fillStyle = 'rgba(59,140,255,.10)'; ctx.fillRect(X(0), Y(FH), 3.95 * s, FH * s);
      ctx.fillStyle = 'rgba(255,79,79,.10)'; ctx.fillRect(X(FW - 3.95), Y(FH), 3.95 * s, FH * s);
      for (let i = 1; i < 16; i++) line(ctx, [[X(i), Y(0)], [X(i), Y(FH)]], K.grid, 1);
      for (let i = 1; i < 8; i++) line(ctx, [[X(0), Y(i)], [X(FW), Y(i)]], K.grid, 1);
      ctx.strokeStyle = '#3a4556'; ctx.lineWidth = 2; ctx.strokeRect(X(0), Y(FH), FW * s, FH * s);
      ctx.fillStyle = K.blue; ctx.fillRect(X(0) - 3, Y(FH), 3, FH * s); ctx.fillStyle = K.red; ctx.fillRect(X(FW), Y(FH), 3, FH * s);
      line(ctx, trail.map(([x, y]) => [X(x), Y(y)]), 'rgba(95,212,255,.35)', 2);
      const R = .45 * s;
      ctx.save(); ctx.translate(X(pose.x), Y(pose.y)); ctx.rotate(-pose.t);
      ctx.fillStyle = K.red; rrect(ctx, -R - 4, -R - 4, 2 * R + 8, 2 * R + 8, 4); ctx.fill();
      ctx.fillStyle = '#1a222d'; rrect(ctx, -R, -R, 2 * R, 2 * R, 3); ctx.fill();
      arrow(ctx, 0, 0, R * .8, 0, K.warn, 2.5);
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([mx, my], i) => {
        const px = mx * R * .62, py = -my * R * .62;
        const ux = vel.x - vel.w * my * .3, uy = vel.y + vel.w * mx * .3;
        const sp = Math.hypot(ux, uy);
        if (sp > .05) mods[i] = Math.atan2(uy, ux);
        ctx.save(); ctx.translate(px, py); ctx.rotate(-mods[i]);
        ctx.fillStyle = '#0d0f12'; ctx.strokeStyle = '#8e99a6'; ctx.lineWidth = 1.2; rrect(ctx, -R * .22, -R * .12, R * .44, R * .24, 2); ctx.fill(); ctx.stroke();
        if (sp > .05) arrow(ctx, 0, 0, Math.min(R * .9, sp * R * .25), 0, K.ok, 2);
        ctx.restore();
      });
      ctx.restore();
      txt(ctx, `vx ${vel.x.toFixed(2)}  vy ${vel.y.toFixed(2)} m/s  ω ${vel.w.toFixed(2)} rad/s   (robot ekseninde)`, 10, 18, K.ink2, 12);
      txt(ctx, `Pose: (${pose.x.toFixed(2)}, ${pose.y.toFixed(2)}, ${((pose.t * 180 / Math.PI) % 360).toFixed(0)}°)`, 10, 34, K.mute, 12);
      if (document.activeElement !== c.c) txt(ctx, 'Klavyeyle sürmek için sahaya tıkla', W2 / 2, h / 2, 'rgba(255,255,255,.6)', 14, 'center');
    });
    c.c.addEventListener('pointerdown', () => c.c.focus());
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); c.stop(); };
  };

  /* ====================== 17. Modül optimizasyonu ====================== */
  W.optimize = (b) => {
    b.innerHTML = `<div class="wgrid"><div class="cv"></div><div class="ctl">${SL('c', 'Modülün şu anki açısı', -180, 180, 5, 10)}${SL('t', 'İstenen açı', -180, 180, 5, 170)}
      <label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" data-op checked style="width:20px;height:20px">optimize() kullan</label>
      <div class="stat"><div><small>Dönmesi gereken</small><b data-r></b></div><div><small>Tekerlek yönü</small><b data-d></b></div></div><div class="info3d" data-i style="min-height:0"></div></div></div>`;
    const c = cvs(b.querySelector('.cv'), 240);
    let op = true;
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      const cur = v.c, tg = v.t;
      let diff = ((tg - cur + 540) % 360) - 180, fin = tg, dir = 1;
      if (op && Math.abs(diff) > 90) { fin = tg + 180; dir = -1; diff = ((fin - cur + 540) % 360) - 180; }
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * .36;
      ctx.strokeStyle = K.grid2; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      const A = d => -d * Math.PI / 180 - Math.PI / 2;
      ctx.strokeStyle = 'rgba(255,176,32,.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r * .7, A(cur), A(cur + diff), diff > 0); ctx.stroke();
      arrow(ctx, cx, cy, cx + Math.cos(A(tg)) * r, cy + Math.sin(A(tg)) * r, 'rgba(51,209,122,.5)', 2);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(A(cur + diff) + Math.PI / 2);
      ctx.fillStyle = '#0d0f12'; ctx.strokeStyle = '#8e99a6'; ctx.lineWidth = 2; rrect(ctx, -14, -28, 28, 56, 5); ctx.fill(); ctx.stroke();
      arrow(ctx, 0, 0, 0, dir * -46, dir > 0 ? K.ok : K.red, 3.5);
      ctx.restore();
      txt(ctx, 'Yeşil çizgi: istenen hareket yönü', 10, h - 10, K.mute, 12);
      b.querySelector('[data-r]').textContent = Math.abs(diff).toFixed(0) + '°';
      b.querySelector('[data-d]').textContent = dir > 0 ? 'İleri' : 'Geri (ters)';
      b.querySelector('[data-i]').innerHTML = op && dir < 0 ? 'Modül 180° dönmek yerine daha az dönüp tekerleği <b>ters yönde</b> çeviriyor. Sonuç aynı hareket, ama çok daha hızlı.' : Math.abs(diff) > 90 ? 'optimize() kapalıyken modül uzun yoldan dönüyor: bu sırada robot yanlış yöne itilir.' : 'Fark zaten 90°\'den küçük, olduğu gibi döner.';
    };
    const v = bind(b, {c: x => x + '°', t: x => x + '°'}, draw);
    b.querySelector('[data-op]').onchange = e => { op = e.target.checked; draw(); };
    c.onresize = draw;
    return () => c.stop();
  };

  /* ====================== 18. Joystick şekillendirme ====================== */
  W.deadband = (b) => {
    b.innerHTML = `<div class="wgrid"><div><div class="cv"></div>${legend([[K.mute, 'Ham giriş'], [K.blue, 'İşlenmiş çıkış'], [K.ok, 'Slew limitli']])}</div><div class="ctl">${SL('db', 'Deadband', 0, .3, .01, .08)}${SL('ex', 'Üs (1 = doğrusal, 2 = kare)', 1, 3, .1, 2)}${SL('sr', 'Slew rate (birim/sn)', .5, 10, .1, 3)}${SL('in', 'Joystick konumu', -1, 1, .01, .5)}
      <div class="stat"><div><small>Çıkış</small><b data-o></b></div></div><button class="btn ghost" data-st>Ani tam gaz (adım) testi</button></div></div>`;
    const c = cvs(b.querySelector('.cv'), 280);
    let step = -1, slew = 0, sh = [];
    const f = x => { const d = v.db; if (Math.abs(x) < d) return 0; const n = (Math.abs(x) - d) / (1 - d); return Math.sign(x) * Math.pow(n, v.ex); };
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const gw = Math.min(h - 20, w * .55), gx = 10, gy = 10;
      const X = x => gx + (x + 1) / 2 * gw, Y = y => gy + (1 - (y + 1) / 2) * gw;
      line(ctx, [[X(-1), Y(0)], [X(1), Y(0)]], K.grid2, 1); line(ctx, [[X(0), Y(-1)], [X(0), Y(1)]], K.grid2, 1);
      ctx.fillStyle = 'rgba(255,176,32,.12)'; ctx.fillRect(X(-v.db), gy, X(v.db) - X(-v.db), gw);
      line(ctx, [[X(-1), Y(-1)], [X(1), Y(1)]], K.mute, 1.5, [4, 4]);
      const pts = []; for (let i = 0; i <= 100; i++) { const x = -1 + i / 50; pts.push([X(x), Y(f(x))]); } line(ctx, pts, K.blue, 2.5);
      ctx.fillStyle = K.warn; ctx.beginPath(); ctx.arc(X(v.in), Y(f(v.in)), 6, 0, 7); ctx.fill();
      txt(ctx, 'giriş →', X(1) - 2, Y(0) + 14, K.mute, 11, 'right');
      const sx = gx + gw + 20, sw = w - sx - 8;
      if (sw > 80) plot(ctx, sx, 10, sw, gw, [{d: sh.map(([t, a]) => [t, a]), c: K.blue, w: 2}, {d: sh.map(([t, , b2]) => [t, b2]), c: K.ok, w: 2.5}], {t0: 0, t1: 2, v0: -.1, v1: 1.1, label: 'Adım testi (2 sn)'});
      b.querySelector('[data-o]').textContent = f(v.in).toFixed(3);
    };
    const v = bind(b, {db: x => x.toFixed(2), ex: x => x.toFixed(1), sr: x => x.toFixed(1), in: x => x.toFixed(2)}, draw);
    b.querySelector('[data-st]').onclick = () => { step = 0; slew = 0; sh = []; };
    c.onresize = draw;
    const lp = loop(dt => { if (step < 0) return; step += dt; const tgt = step > .1 ? 1 : 0; slew += clamp(tgt - slew, -v.sr * dt, v.sr * dt); sh.push([step, tgt, slew]); if (step > 2) step = -1; draw(); });
    return () => { lp.stop(); c.stop(); };
  };

  /* ====================== 19. Odometri ve vision füzyonu ====================== */
  W.odometry = (b, o) => {
    b.innerHTML = `<div class="wgrid"><div><div class="cv"></div>${legend([[K.ok, 'Gerçek konum'], [K.red, 'Odometri tahmini'], [K.vio, 'Vision ölçümü']])}</div><div class="ctl">${SL('sl', 'Tekerlek kayması / gürültü', 0, 1, .05, .4)}${SL('gy', 'Gyro kayması (°/dk)', 0, 20, .5, 2)}
      <label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" data-vi ${o.vision ? 'checked' : ''} style="width:20px;height:20px">Vision düzeltmesi (pose estimator)</label>
      ${SL('sd', 'Vision güveni (std sapma, küçük = güçlü)', .05, 2, .05, .5)}
      <div class="stat"><div><small>Konum hatası</small><b data-e></b></div><div><small>Süre</small><b data-t></b></div></div><button class="btn ghost" data-r>Sıfırla</button></div></div>`;
    const c = cvs(b.querySelector('.cv'), w => Math.min(340, w * .55));
    let vi = !!o.vision, t = 0, tru, est, tr = [], er = [], vis = [], seed = 1, lastV = 0;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
    const reset = () => { t = 0; tru = {x: 8.27, y: 4.03, h: 0}; est = {...tru}; tr = []; er = []; vis = []; seed = 1; };
    reset();
    b.querySelector('[data-vi]').onchange = e => { vi = e.target.checked; };
    b.querySelector('[data-r]').onclick = reset;
    const v = bind(b, {sl: x => x.toFixed(2), gy: x => x.toFixed(1), sd: x => x.toFixed(2)});
    const lp = loop(dt => {
      t += dt;
      const nx = 8.27 + 5.5 * Math.sin(t * .35), ny = 4.03 + 2.6 * Math.sin(t * .7);
      const dx = nx - tru.x, dy = ny - tru.y; tru = {x: nx, y: ny, h: Math.atan2(dy, dx)};
      const d = Math.hypot(dx, dy), gyroErr = v.gy / 60 * Math.PI / 180 * t;
      const sl = v.sl;
      const meas = d * (1 + rnd() * sl * .25 + sl * .04), hd = tru.h + gyroErr + rnd() * sl * .05;
      est.x += meas * Math.cos(hd); est.y += meas * Math.sin(hd);
      if (vi && t - lastV > .25) {
        lastV = t;
        const vx = tru.x + rnd() * .12, vy = tru.y + rnd() * .12; vis.push([vx, vy, t]);
        const kk = clamp(.03 / (v.sd * v.sd + .03), .01, .9);
        est.x += (vx - est.x) * kk; est.y += (vy - est.y) * kk;
      }
      vis = vis.filter(q => t - q[2] < 1.5);
      tr.push([tru.x, tru.y]); er.push([est.x, est.y]); if (tr.length > 400) { tr.shift(); er.shift(); }
      const {ctx, w, h} = c; if (!w) return;
      const FW = 16.54, FH = 8.07, s = Math.min((w - 4) / FW, (h - 4) / FH), ox = (w - FW * s) / 2, oy = (h - FH * s) / 2;
      const X = x => ox + x * s, Y = y => h - oy - y * s;
      ctx.fillStyle = '#10151c'; ctx.fillRect(0, 0, w, h);
      for (let i = 1; i < 16; i++) line(ctx, [[X(i), Y(0)], [X(i), Y(FH)]], K.grid, 1);
      ctx.strokeStyle = '#3a4556'; ctx.lineWidth = 2; ctx.strokeRect(X(0), Y(FH), FW * s, FH * s);
      line(ctx, tr.map(([x, y]) => [X(x), Y(y)]), 'rgba(51,209,122,.6)', 2);
      line(ctx, er.map(([x, y]) => [X(x), Y(y)]), 'rgba(255,79,79,.7)', 2);
      vis.forEach(([x, y]) => { ctx.fillStyle = K.vio; ctx.beginPath(); ctx.arc(X(x), Y(y), 3, 0, 7); ctx.fill(); });
      [[tru, K.ok], [est, K.red]].forEach(([p, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 7, 0, 7); ctx.fill(); });
      const e = Math.hypot(est.x - tru.x, est.y - tru.y);
      b.querySelector('[data-e]').textContent = (e * 100).toFixed(0) + ' cm';
      b.querySelector('[data-e]').style.color = e > .5 ? K.red : e > .15 ? K.warn : K.ok;
      b.querySelector('[data-t]').textContent = t.toFixed(0) + ' sn';
    });
    const uv = visible(b, lp);
    return () => { lp.stop(); uv(); c.stop(); };
  };

  /* ====================== 20. Kamera görüş alanı ve AprilTag ====================== */
  W.vision = (b) => {
    const FW = 16.54, FH = 8.07;
    const TAGS = [[0, 1.5, 0], [0, 4.03, 0], [0, 6.5, 0], [FW, 1.5, 180], [FW, 4.03, 180], [FW, 6.5, 180], [4.8, 4.03 - .7, 90], [4.8, 4.03 + .7, -90], [4.1, 4.03, 0], [5.5, 4.03, 180], [FW - 4.8, 4.03 - .7, 90], [FW - 4.8, 4.03 + .7, -90], [FW - 4.1, 4.03, 0], [FW - 5.5, 4.03, 180], [8.27, 0, 90], [8.27, FH, -90]];
    b.innerHTML = `<div class="wgrid"><div class="cv"></div><div class="ctl">${SL('h', 'Robot yönü', -180, 180, 5, 160)}${SL('f', 'Kamera görüş açısı (FOV)', 40, 100, 1, 70)}${SL('r', 'Algılama menzili (m)', 2, 8, .5, 5)}
      <div class="stat"><div><small>Görülen tag</small><b data-n></b></div><div><small>En yakın tag</small><b data-d></b></div><div><small>Ölçüm kalitesi</small><b data-q></b></div></div><p class="hint">Robotu taşımak için sahaya tıkla. Mor kareler AprilTag'ler. Kamera robotun önüne bakıyor.</p></div></div>`;
    const c = cvs(b.querySelector('.cv'), w => w * FH / FW + 4);
    let rp = {x: 11.5, y: 2.3};
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      const s = (w - 4) / FW, X = x => 2 + x * s, Y = y => h - 2 - y * s;
      ctx.fillStyle = '#10151c'; ctx.fillRect(0, 0, w, h);
      for (let i = 1; i < 16; i++) line(ctx, [[X(i), Y(0)], [X(i), Y(FH)]], K.grid, 1);
      ctx.strokeStyle = '#3a4556'; ctx.lineWidth = 2; ctx.strokeRect(2, 2, w - 4, h - 4);
      [[4.8, 'rgba(59,140,255,.25)'], [FW - 4.8, 'rgba(255,79,79,.25)']].forEach(([x, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(x), Y(FH / 2), .7 * s, 0, 7); ctx.fill(); });
      const th = v.h * Math.PI / 180, fov = v.f * Math.PI / 180, R = v.r;
      ctx.fillStyle = 'rgba(177,140,255,.12)'; ctx.beginPath(); ctx.moveTo(X(rp.x), Y(rp.y)); ctx.arc(X(rp.x), Y(rp.y), R * s, -th - fov / 2, -th + fov / 2); ctx.closePath(); ctx.fill();
      let seen = [];
      TAGS.forEach(([tx, ty, ta], i) => {
        const dx = tx - rp.x, dy = ty - rp.y, d = Math.hypot(dx, dy);
        let ang = Math.atan2(dy, dx) - th; ang = Math.atan2(Math.sin(ang), Math.cos(ang));
        const facing = Math.cos((ta * Math.PI / 180) - Math.atan2(-dy, -dx)) > .15;
        const ok = d < R && Math.abs(ang) < fov / 2 && facing;
        if (ok) { seen.push(d); line(ctx, [[X(rp.x), Y(rp.y)], [X(tx), Y(ty)]], 'rgba(177,140,255,.7)', 1.5, [4, 3]); }
        ctx.fillStyle = ok ? K.vio : '#4a3d66'; ctx.fillRect(X(tx) - 5, Y(ty) - 5, 10, 10);
        txt(ctx, String(i + 1), X(tx), Y(ty) - 8, ok ? '#fff' : K.mute, 10, 'center');
      });
      ctx.save(); ctx.translate(X(rp.x), Y(rp.y)); ctx.rotate(-th);
      const rs = .45 * s; ctx.fillStyle = K.red; rrect(ctx, -rs - 3, -rs - 3, 2 * rs + 6, 2 * rs + 6, 4); ctx.fill(); ctx.fillStyle = '#1a222d'; rrect(ctx, -rs, -rs, 2 * rs, 2 * rs, 3); ctx.fill();
      ctx.fillStyle = K.vio; ctx.fillRect(rs - 6, -4, 6, 8); ctx.restore();
      const nd = seen.length ? Math.min(...seen) : null;
      b.querySelector('[data-n]').textContent = seen.length;
      b.querySelector('[data-d]').textContent = nd ? nd.toFixed(2) + ' m' : '—';
      const q = !seen.length ? ['Ölçüm yok', K.mute] : seen.length >= 2 && nd < 4 ? ['Çok iyi', K.ok] : nd < 3 ? ['İyi', K.ok] : seen.length >= 2 ? ['Orta', K.warn] : ['Zayıf (uzak, tek tag)', K.red];
      const qe = b.querySelector('[data-q]'); qe.textContent = q[0]; qe.style.color = q[1];
    };
    const v = bind(b, {h: x => x + '°', f: x => x + '°', r: x => x + ' m'}, draw);
    c.c.addEventListener('click', e => { const r = c.c.getBoundingClientRect(), s = (c.w - 4) / FW; rp = {x: clamp((e.clientX - r.left - 2) / s, .5, FW - .5), y: clamp((c.h - 2 - (e.clientY - r.top)) / s, .5, FH - .5)}; draw(); });
    c.onresize = draw;
    return () => c.stop();
  };

  /* ====================== 21. Yol çizici ====================== */
  W.path = (b) => {
    const FW = 16.54, FH = 8.07;
    b.innerHTML = `<div class="wgrid"><div class="cv"></div><div class="ctl">${SL('v', 'Maks. hız (m/s)', 1, 5, .1, 3.5)}${SL('a', 'Maks. ivme (m/s²)', 1, 8, .1, 3)}${SL('eh', 'Bitiş yönü', -180, 180, 15, 180)}
      <div class="row" style="margin:0"><button class="btn" data-p>Otonomu oynat</button><button class="btn ghost" data-u>Son noktayı sil</button><button class="btn ghost" data-c>Temizle</button></div>
      <div class="stat"><div><small>Yol uzunluğu</small><b data-l></b></div><div><small>Tahmini süre</small><b data-t></b></div></div><p class="hint">Sahaya tıklayarak ara noktalar (waypoint) ekle. Robot mavi ittifak bölgesinden başlar. Yol, noktalardan geçen yumuşak bir eğri (spline) olur.</p></div></div>`;
    const c = cvs(b.querySelector('.cv'), w => w * FH / FW + 4);
    let pts = [[1.5, 2], [4, 1.2], [7.5, 2.4], [6, 5.6], [2.8, 5.8]], anim = -1, samp = [];
    const spline = () => {
      if (pts.length < 2) return pts.slice();
      const P = [pts[0], ...pts, pts[pts.length - 1]], out = [];
      for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 24; k++) {
        const t = k / 24, [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]], t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
      out.push(pts[pts.length - 1]); return out;
    };
    const timing = () => {
      samp = spline(); const cum = [0]; for (let i = 1; i < samp.length; i++) cum.push(cum[i - 1] + Math.hypot(samp[i][0] - samp[i - 1][0], samp[i][1] - samp[i - 1][1]));
      const D = cum[cum.length - 1], V = v.v, A = v.a;
      let ta = V / A, da = .5 * A * ta * ta, tc, vp = V; if (2 * da > D) { ta = Math.sqrt(D / A); vp = A * ta; da = D / 2; tc = 0; } else tc = (D - 2 * da) / V;
      const T = 2 * ta + tc;
      const sAt = t => t < ta ? .5 * A * t * t : t < ta + tc ? da + vp * (t - ta) : t < T ? D - .5 * A * (T - t) ** 2 : D;
      return {cum, D, T, sAt};
    };
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      const s = (w - 4) / FW, X = x => 2 + x * s, Y = y => h - 2 - y * s;
      ctx.fillStyle = '#10151c'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(59,140,255,.10)'; ctx.fillRect(X(0), 2, 3.95 * s, FH * s);
      ctx.fillStyle = 'rgba(255,79,79,.10)'; ctx.fillRect(X(FW - 3.95), 2, 3.95 * s, FH * s);
      for (let i = 1; i < 16; i++) line(ctx, [[X(i), Y(0)], [X(i), Y(FH)]], K.grid, 1);
      ctx.strokeStyle = '#3a4556'; ctx.lineWidth = 2; ctx.strokeRect(2, 2, w - 4, h - 4);
      [[4.8, 'rgba(59,140,255,.3)'], [FW - 4.8, 'rgba(255,79,79,.3)']].forEach(([x, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(x), Y(FH / 2), .7 * s, 0, 7); ctx.fill(); });
      const tm = timing();
      line(ctx, samp.map(([x, y]) => [X(x), Y(y)]), K.cyan, 3);
      pts.forEach(([x, y], i) => { ctx.fillStyle = i === 0 ? K.ok : i === pts.length - 1 ? K.red : '#fff'; ctx.beginPath(); ctx.arc(X(x), Y(y), 6, 0, 7); ctx.fill(); });
      let rp = pts[0], hd = 0;
      if (anim >= 0 && samp.length > 1) {
        const sd = tm.sAt(anim); let i = tm.cum.findIndex(q => q >= sd); if (i < 1) i = 1;
        const f = (sd - tm.cum[i - 1]) / ((tm.cum[i] - tm.cum[i - 1]) || 1);
        rp = [lerp(samp[i - 1][0], samp[i][0], f), lerp(samp[i - 1][1], samp[i][1], f)];
        hd = lerp(0, v.eh * Math.PI / 180, clamp(anim / tm.T, 0, 1));
      }
      ctx.save(); ctx.translate(X(rp[0]), Y(rp[1])); ctx.rotate(-hd);
      const rs = .4 * s; ctx.fillStyle = K.blue; rrect(ctx, -rs - 3, -rs - 3, 2 * rs + 6, 2 * rs + 6, 4); ctx.fill(); ctx.fillStyle = '#1a222d'; rrect(ctx, -rs, -rs, 2 * rs, 2 * rs, 3); ctx.fill();
      arrow(ctx, 0, 0, rs * .8, 0, K.warn, 2.5); ctx.restore();
      b.querySelector('[data-l]').textContent = tm.D.toFixed(2) + ' m';
      b.querySelector('[data-t]').textContent = tm.T.toFixed(2) + ' sn';
    };
    const v = bind(b, {v: x => x.toFixed(1), a: x => x.toFixed(1), eh: x => x + '°'}, draw);
    c.c.addEventListener('click', e => { const r = c.c.getBoundingClientRect(), s = (c.w - 4) / FW; pts.push([clamp((e.clientX - r.left - 2) / s, .3, FW - .3), clamp((c.h - 2 - (e.clientY - r.top)) / s, .3, FH - .3)]); anim = -1; draw(); });
    b.querySelector('[data-p]').onclick = () => { anim = 0; };
    b.querySelector('[data-u]').onclick = () => { if (pts.length > 1) pts.pop(); anim = -1; draw(); };
    b.querySelector('[data-c]').onclick = () => { pts = [[1.5, 2]]; anim = -1; draw(); };
    c.onresize = draw;
    const lp = loop(dt => { if (anim < 0) return; anim += dt; if (anim > timing().T + .5) anim = -1; draw(); });
    return () => { lp.stop(); c.stop(); };
  };

  /* ====================== 22. Atış tablosu (interpolasyon) ====================== */
  W.interp = (b) => {
    let rows = [[1.5, 2800], [2.5, 3200], [3.5, 3700], [4.5, 4300], [5.5, 4700]];
    b.innerHTML = `<div class="wgrid"><div class="cv"></div><div class="ctl">${SL('d', 'Hedefe mesafe (m)', 1, 6, .05, 3)}<div class="stat"><div><small>İnterpole edilen RPM</small><b data-r></b></div></div><div class="tw" style="margin:0"><table><thead><tr><th>Mesafe (m)</th><th>RPM</th></tr></thead><tbody data-tb></tbody></table></div><p class="hint">Tablodaki RPM değerlerini değiştir: bunlar deneme atışlarıyla bulunan noktalar.</p></div></div>`;
    const c = cvs(b.querySelector('.cv'), 260);
    const get = d => { const r = rows.slice().sort((a, b2) => a[0] - b2[0]); if (d <= r[0][0]) return r[0][1]; if (d >= r[r.length - 1][0]) return r[r.length - 1][1]; for (let i = 1; i < r.length; i++) if (d <= r[i][0]) return lerp(r[i - 1][1], r[i][1], (d - r[i - 1][0]) / (r[i][0] - r[i - 1][0])); };
    const tb = b.querySelector('[data-tb]');
    tb.innerHTML = rows.map((r, i) => `<tr><td>${r[0]}</td><td><input type="number" data-i="${i}" value="${r[1]}" step="50" style="width:100%;height:36px;background:var(--panel2);border:1px solid var(--line2);border-radius:6px;padding:0 8px;font-size:16px"></td></tr>`).join('');
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const X = d => 40 + (d - 1) / 5 * (w - 60), Y = r => h - 28 - (r - 2000) / 3500 * (h - 50);
      line(ctx, [[40, h - 28], [w - 20, h - 28]], K.grid2, 1); line(ctx, [[40, 10], [40, h - 28]], K.grid2, 1);
      const sr = rows.slice().sort((a, b2) => a[0] - b2[0]);
      line(ctx, sr.map(([d, r]) => [X(d), Y(r)]), K.blue, 2.5);
      sr.forEach(([d, r]) => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(d), Y(r), 5, 0, 7); ctx.fill(); });
      const r = get(v.d);
      line(ctx, [[X(v.d), h - 28], [X(v.d), Y(r)], [40, Y(r)]], K.warn, 1.5, [4, 4]);
      ctx.fillStyle = K.warn; ctx.beginPath(); ctx.arc(X(v.d), Y(r), 6, 0, 7); ctx.fill();
      for (let d = 1; d <= 6; d++) txt(ctx, d + ' m', X(d), h - 10, K.mute, 11, 'center');
      txt(ctx, 'RPM', 8, 20, K.mute, 11);
      b.querySelector('[data-r]').textContent = Math.round(r) + ' RPM';
    };
    const v = bind(b, {d: x => x.toFixed(2) + ' m'}, draw);
    tb.querySelectorAll('input').forEach(inp => inp.oninput = () => { rows[+inp.dataset.i][1] = +inp.value || 0; draw(); });
    c.onresize = draw;
    return () => c.stop();
  };

  /* ====================== 23. Superstructure durum makinesi ====================== */
  W.statemachine = (b) => {
    const S = {STOW: [120, 150, 'Elevator 0 m, kol içeride'], INTAKE: [120, 50, 'Kol aşağıda, intake çalışıyor'], HOLD: [330, 50, 'Parça içeride, her şey güvenli'], PREP_L2: [520, 50, 'Elevator 0.5 m, kol 30°'], PREP_L4: [520, 150, 'Elevator 1.2 m, kol 60°'], SCORE: [330, 150, 'Uç efektör parçayı bırakır']};
    const T = {STOW: ['INTAKE', 'HOLD'], INTAKE: ['STOW', 'HOLD'], HOLD: ['PREP_L2', 'PREP_L4', 'STOW'], PREP_L2: ['SCORE', 'HOLD', 'PREP_L4'], PREP_L4: ['SCORE', 'HOLD', 'PREP_L2'], SCORE: ['STOW']};
    b.innerHTML = `<div class="svgw" style="overflow-x:auto"></div><div class="row">${Object.keys(S).map(k => `<button class="btn ghost" data-s="${k}">${k}</button>`).join('')}</div><p class="fb" data-i style="color:var(--ink2);font-weight:500">Şu anki durum: STOW. Sürücü isteği olarak bir duruma tıkla.</p>`;
    let cur = 'STOW', bad = null;
    const draw = () => {
      b.querySelector('.svgw').innerHTML = `<svg viewBox="0 0 640 200" style="min-width:520px;display:block;width:100%"><defs><marker id="smA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4a5668"/></marker></defs>
        ${Object.entries(T).flatMap(([a, ts]) => ts.map(t2 => { const A = S[a], B = S[t2]; const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), ox = -dy / l * 6, oy = dx / l * 6; return `<line x1="${A[0] + dx / l * 52 + ox}" y1="${A[1] + dy / l * 22 + oy}" x2="${B[0] - dx / l * 52 + ox}" y2="${B[1] - dy / l * 22 + oy}" stroke="${a === cur ? '#3b8cff' : '#2f3b4b'}" stroke-width="${a === cur ? 2.2 : 1.4}" marker-end="url(#smA)"/>`; })).join('')}
        ${Object.entries(S).map(([k, [x, y]]) => `<g><rect x="${x - 55}" y="${y - 20}" width="110" height="40" rx="9" fill="${k === cur ? '#1f5fd1' : k === bad ? 'rgba(255,79,79,.25)' : '#141a23'}" stroke="${k === cur ? '#3b8cff' : k === bad ? '#ff4f4f' : '#2f3b4b'}" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#e8edf4" font-size="13" font-family="JetBrains Mono" font-weight="600">${k}</text></g>`).join('')}</svg>`;
    };
    b.querySelectorAll('[data-s]').forEach(bt => bt.onclick = () => {
      const k = bt.dataset.s, i = b.querySelector('[data-i]');
      if (k === cur) { i.textContent = `Zaten ${k} durumundayız.`; bad = null; }
      else if (T[cur].includes(k)) { i.innerHTML = `<span style="color:var(--ok)">Geçiş izinli:</span> ${cur} → ${k}. ${S[k][2]}.`; cur = k; bad = null; }
      else { bad = k; i.innerHTML = `<span style="color:#ff8a8a">Reddedildi:</span> ${cur} → ${k} geçişi tanımlı değil. Örneğin kol içerideyken elevator'u yükseltmek mekanizmaları çarpıştırabilir; durum makinesi bunu engeller.`; }
      draw();
    });
    draw();
  };

  /* ====================== 24. Log görüntüleyici ====================== */
  W.loggraph = (b) => {
    const N = 600, dt = .02;
    const D = {sp: [], pos: [], volt: [], bat: [], cur: []};
    let p = 0, vv = 0;
    for (let i = 0; i < N; i++) {
      const t = i * dt, sp = t < 2 ? 0 : t < 6 ? 1.1 : t < 9 ? .4 : 1.1;
      const bat = 12.4 - (t > 9.3 && t < 10.6 ? 6.0 * Math.sin((t - 9.3) / 1.3 * Math.PI) : 0) - (sp > .5 ? .5 : 0);
      let u = clamp(25 * (sp - p) - 2 * vv + .6, -12, 12); u = clamp(u, -bat + 1, bat - 1); if (bat < 6.8) u = 0;
      const a = (u - .6 - 4 * vv) / .35; vv += a * dt; p = clamp(p + vv * dt, 0, 1.25);
      D.sp.push(sp); D.pos.push(p); D.volt.push(u); D.bat.push(bat); D.cur.push(Math.abs(u) * 9 + (t > 9.3 && t < 10.6 ? 180 * Math.sin((t - 9.3) / 1.3 * Math.PI) : 0));
    }
    const SR = [['sp', 'Elevator/Setpoint (m)', K.warn, 0, 1.4], ['pos', 'Elevator/Position (m)', K.blue, 0, 1.4], ['volt', 'Elevator/Voltage (V)', K.vio, -12, 12], ['bat', 'SystemCore/BatteryVoltage (V)', K.ok, 5, 13], ['cur', 'Drive/TotalCurrent (A)', K.red, 0, 260]];
    let on = {sp: 1, pos: 1, volt: 0, bat: 1, cur: 0}, cur = 480;
    b.innerHTML = `<div class="row" style="margin:0 0 10px">${SR.map(([k, n, col]) => `<label style="display:flex;gap:6px;align-items:center;font:12.5px var(--mono);padding:6px 10px;border:1px solid var(--line2);border-radius:8px;cursor:pointer"><input type="checkbox" data-s="${k}" ${on[k] ? 'checked' : ''} style="accent-color:${col};width:18px;height:18px">${n}</label>`).join('')}</div><div class="cv"></div><div class="stat" data-v style="margin-top:10px"></div><p class="hint">Grafiğin üzerinde sürükleyerek zaman imlecini taşı. Bu, maçtan sonra AdvantageScope'ta bir log dosyasını incelemeye benzer.</p>`;
    const c = cvs(b.querySelector('.cv'), 280);
    const draw = () => {
      const {ctx, w, h} = c; if (!w) return;
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
      const X = i => 10 + i / (N - 1) * (w - 20);
      for (let s = 0; s <= 12; s += 2) { line(ctx, [[X(s / dt), 8], [X(s / dt), h - 22]], K.grid, 1); txt(ctx, s + ' sn', X(s / dt), h - 6, K.mute, 11, 'center'); }
      if (D.bat.some(x => x < 6.8)) { const i0 = D.bat.findIndex(x => x < 6.8), i1 = D.bat.length - 1 - [...D.bat].reverse().findIndex(x => x < 6.8); ctx.fillStyle = 'rgba(255,79,79,.12)'; ctx.fillRect(X(i0), 8, X(i1) - X(i0), h - 30); txt(ctx, 'BROWNOUT', X(i0) + 4, 22, K.red, 11); }
      SR.forEach(([k, , col, lo, hi]) => { if (!on[k]) return; line(ctx, D[k].map((q, i) => [X(i), 8 + (1 - (q - lo) / (hi - lo)) * (h - 30)]), col, 2); });
      line(ctx, [[X(cur), 4], [X(cur), h - 20]], '#fff', 1.5);
      b.querySelector('[data-v]').innerHTML = `<div><small>Zaman</small><b>${(cur * dt).toFixed(2)} sn</b></div>` + SR.filter(([k]) => on[k]).map(([k, n, col]) => `<div><small>${n.split('/')[1]}</small><b style="color:${col}">${D[k][cur].toFixed(2)}</b></div>`).join('');
    };
    b.querySelectorAll('[data-s]').forEach(cb => cb.onchange = () => { on[cb.dataset.s] = cb.checked; draw(); });
    const mv = e => { const r = c.c.getBoundingClientRect(); cur = clamp(Math.round((e.clientX - r.left - 10) / (c.w - 20) * (N - 1)), 0, N - 1); draw(); };
    c.c.addEventListener('pointerdown', e => { c.c.setPointerCapture(e.pointerId); mv(e); });
    c.c.addEventListener('pointermove', e => { if (c.c.hasPointerCapture(e.pointerId)) mv(e); });
    c.onresize = draw;
    return () => c.stop();
  };

  /* ====================== 25. Sözlük ====================== */
  W.glossary = (b, o) => {
    b.innerHTML = `<input type="search" data-q placeholder="Terim ara… (ör. PID, CAN, pose)" style="width:100%;height:44px;border-radius:9px;border:1px solid var(--line2);background:var(--panel);padding:0 14px;font-size:16px;margin-bottom:12px" aria-label="Sözlükte ara"><div class="terms" data-l style="margin:0"></div>`;
    const L = b.querySelector('[data-l]'), lc = s => s.toLocaleLowerCase('tr');
    const draw = q => { const r = o.items.filter(([t, d]) => !q || lc(t + ' ' + d).includes(lc(q))); L.innerHTML = r.length ? r.map(([t, d]) => `<div class="term"><b>${t}</b><span>${d}</span></div>`).join('') : '<p class="hint">Eşleşen terim yok.</p>'; };
    b.querySelector('[data-q]').oninput = e => draw(e.target.value.trim());
    draw('');
  };

  /* ====================== 26. CAN ID planlayıcı ====================== */
  W.canplan = (b) => {
    const rows = [['Ön sol drive', 1], ['Ön sol steer', 2], ['Ön sol CANcoder', 3], ['Ön sağ drive', 4], ['Ön sağ steer', 5], ['Ön sağ CANcoder', 6], ['Arka sol drive', 7], ['Arka sol steer', 8], ['Arka sol CANcoder', 9], ['Arka sağ drive', 10], ['Arka sağ steer', 11], ['Arka sağ CANcoder', 12], ['Pigeon 2', 13], ['Elevator lider', 20], ['Elevator takipçi', 20], ['Intake', 30]];
    b.innerHTML = `<div class="tw" style="margin:0;max-height:360px;overflow:auto"><table><thead><tr><th>Cihaz</th><th>CAN ID</th><th>Durum</th></tr></thead><tbody data-tb></tbody></table></div><p class="hint">Bu tabloda kasıtlı bir hata var: aynı türden iki cihaz aynı ID'yi paylaşıyor. ID'leri düzenleyip çakışmayı gider.</p>`;
    const tb = b.querySelector('[data-tb]');
    const type = n => /CANcoder/.test(n) ? 'cc' : /Pigeon/.test(n) ? 'pg' : 'fx';
    const draw = () => {
      tb.querySelectorAll('tr').forEach((tr, i) => {
        const dup = rows.some((r, j) => j !== i && r[1] === rows[i][1] && type(r[0]) === type(rows[i][0]));
        tr.lastChild.innerHTML = dup ? '<span style="color:#ff8a8a;font-weight:600">Çakışma!</span>' : '<span style="color:var(--ok)">OK</span>';
      });
    };
    tb.innerHTML = rows.map((r, i) => `<tr><td>${r[0]}</td><td><input type="number" min="0" max="62" value="${r[1]}" data-i="${i}" style="width:80px;height:36px;background:var(--panel2);border:1px solid var(--line2);border-radius:6px;padding:0 8px;font-size:16px"></td><td></td></tr>`).join('');
    tb.querySelectorAll('input').forEach(inp => inp.oninput = () => { rows[+inp.dataset.i][1] = +inp.value; draw(); });
    draw();
  };
}
