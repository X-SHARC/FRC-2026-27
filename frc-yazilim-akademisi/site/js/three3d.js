/* 3D modeller: robot, swerve modülü, kol (arm). Three.js r128 */
{
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, metalness: .35, roughness: .55}, o));
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  const cyl = (r, h, mat, seg = 28, r2) => new THREE.Mesh(new THREE.CylinderGeometry(r, r2 ?? r, h, seg), mat);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const rot = (m, x, y, z) => { m.rotation.set(x, y, z); return m; };

  function makeMats() {
    return {
      alu: M(0xb9c3cd, {metalness: .7, roughness: .35}),
      alu2: M(0x8e99a6, {metalness: .7, roughness: .4}),
      dark: M(0x2a3038),
      black: M(0x15181c, {roughness: .8}),
      tread: M(0x101214, {roughness: .95, metalness: 0}),
      motor: M(0x34393f, {metalness: .55, roughness: .4}),
      orange: M(0xff7a1a, {metalness: .2}),
      red: M(0xd62b2b, {roughness: .9, metalness: 0}),
      blue: M(0x1f5fd1, {roughness: .9, metalness: 0}),
      poly: M(0x9fd0ff, {transparent: true, opacity: .28, metalness: .1, roughness: .2}),
      green: M(0x22a35a),
      yellow: M(0xf2c230, {metalness: .1}),
      white: M(0xe6e8eb, {metalness: .1}),
      screen: M(0x3b8cff, {emissive: 0x1d4aa0, emissiveIntensity: .9}),
      brass: M(0xc9a24a, {metalness: .8, roughness: .3})
    };
  }

  /* ---- motor (Kraken tipi) ---- */
  function kraken(mt, len = .085) {
    const g = new THREE.Group();
    g.add(cyl(.03, len, mt.motor, 32));
    for (let i = 0; i < 6; i++) g.add(at(cyl(.0315, .006, mt.dark, 32), 0, -len / 2 + .012 + i * .012, 0));
    g.add(at(cyl(.022, .01, mt.alu2), 0, len / 2 + .005, 0));
    g.add(at(box(.035, .012, .02, mt.black), .028, -len / 2 + .02, 0));
    g.add(at(cyl(.004, .02, mt.alu), 0, len / 2 + .018, 0));
    return g;
  }

  /* ---- swerve modülü ---- */
  function swerveModule(mt, opt = {}) {
    const parts = {};
    const root = new THREE.Group();
    const steer = new THREE.Group(); root.add(steer);
    const plate = new THREE.Group();
    plate.add(box(.13, .008, .13, mt.alu));
    plate.add(at(box(.13, .008, .13, mt.alu), 0, -.045, 0));
    [[-.055, -.055], [.055, -.055], [-.055, .055], [.055, .055]].forEach(([x, z]) => plate.add(at(cyl(.005, .045, mt.alu2, 10), x, -.0225, z)));
    plate.position.y = .11;
    root.add(plate); parts.plate = plate;
    const ring = new THREE.Group();
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(.052, .007, 10, 48), mt.alu2));
    ring.children[0].rotation.x = Math.PI / 2;
    ring.add(cyl(.047, .012, mt.dark, 40));
    ring.position.y = .095; steer.add(ring); parts.ring = ring;
    const fork = new THREE.Group();
    fork.add(at(box(.008, .08, .07, mt.alu), -.032, .045, 0));
    fork.add(at(box(.008, .08, .07, mt.alu), .032, .045, 0));
    steer.add(fork); parts.fork = fork;
    const wheel = new THREE.Group();
    const w = cyl(.05, .038, mt.tread, 40); w.rotation.z = Math.PI / 2; wheel.add(w);
    const hub = cyl(.03, .04, mt.alu, 24); hub.rotation.z = Math.PI / 2; wheel.add(hub);
    for (let i = 0; i < 6; i++) { const s = box(.041, .004, .052, mt.alu2); s.rotation.x = i * Math.PI / 3; wheel.add(s); }
    const bevel = cyl(.018, .01, mt.brass, 16, .026); bevel.rotation.z = Math.PI / 2; bevel.position.x = .024; wheel.add(bevel);
    wheel.position.y = .05; steer.add(wheel); parts.wheel = wheel;
    const dm = kraken(mt); dm.position.set(.03, .17, .025); root.add(dm); parts.drive = dm;
    const sm = kraken(mt, .07); sm.position.set(-.035, .165, -.03); root.add(sm); parts.steerM = sm;
    const cc = new THREE.Group();
    cc.add(box(.03, .012, .03, mt.orange));
    cc.add(at(cyl(.006, .006, mt.black, 12), 0, -.009, 0));
    cc.position.set(0, .125, 0); root.add(cc); parts.cancoder = cc;
    const arrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, .002, 0), .12, 0x33d17a, .03, .02);
    arrow.visible = !!opt.arrow; steer.add(arrow); parts.arrow = arrow;
    root.userData = {steer, wheel, parts};
    return root;
  }

  /* ---- robot ---- */
  function buildRobot(mt, scene) {
    const R = new THREE.Group(); scene.add(R);
    const P = [];
    const part = (name, desc, obj, ex) => { obj.userData.ex = ex; obj.userData.base = obj.position.clone(); R.add(obj); P.push({name, desc, obj}); return obj; };
    const S = .36;
    // şasi
    const frame = new THREE.Group();
    [[0, -S], [0, S]].forEach(([x, z]) => frame.add(at(box(2 * S + .05, .05, .025, mt.alu), x, 0, z)));
    [[-S, 0], [S, 0]].forEach(([x, z]) => frame.add(at(box(.025, .05, 2 * S, mt.alu), x, 0, z)));
    frame.add(at(box(.025, .05, 2 * S, mt.alu), 0, 0, 0));
    frame.add(at(box(2 * S, .004, 2 * S, mt.alu2), 0, -.027, 0));
    frame.position.y = .085;
    part('Şasi (frame)', 'Robotun iskeleti: alüminyum kutu profillerden kare bir çerçeve ve altında "belly pan" denen ince alüminyum plaka. Elektronikler genellikle belly pan üzerine dizilir.', frame, [0, -.25, 0]);
    // swerve modülleri
    const mods = [];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
      const m = swerveModule(mt); m.position.set(sx * (S - .07), 0, sz * (S - .07));
      if (sx > 0) m.rotation.y = Math.PI;
      mods.push(m);
      part(['Ön sol', 'Ön sağ', 'Arka sol', 'Arka sağ'][i] + ' swerve modülü', 'Her köşede bir swerve modülü var. İçinde iki Kraken X60 motor bulunur: biri tekerleği döndürür (drive), diğeri tekerleğin yönünü çevirir (steer). Turuncu CANcoder tekerleğin mutlak açısını ölçer.', m, [sx * .35, -.1, sz * .35]);
    });
    // bumper
    const bump = new THREE.Group();
    const T = .075, H = .12, L = 2 * S + .05 + 2 * T;
    [[0, -(S + .025 + T / 2), L, T], [0, S + .025 + T / 2, L, T]].forEach(([x, z, w, d]) => bump.add(at(box(w, H, d, mt.red), x, 0, z)));
    [[-(S + .025 + T / 2), 0], [S + .025 + T / 2, 0]].forEach(([x, z]) => bump.add(at(box(T, H, 2 * S + .05, mt.red), x, 0, z)));
    bump.position.y = .1;
    part('Bumper', 'Kumaş kaplı, köpük dolgulu koruma. Rengi robotun ittifakını gösterir (kırmızı ya da mavi). Kurallar bumper ölçülerini ve yüksekliğini sıkı şekilde belirler.', bump, [0, 0, 0]);
    bump.userData.exScale = 1.25;
    // elevator
    const elev = new THREE.Group();
    [-.12, .12].forEach(x => { elev.add(at(box(.04, .95, .04, mt.alu), x, .475, 0)); });
    elev.add(at(box(.28, .04, .04, mt.alu), 0, .95, 0));
    const st2 = new THREE.Group();
    [-.09, .09].forEach(x => st2.add(at(box(.03, .85, .03, mt.alu2), x, .425, .035)));
    st2.add(at(box(.21, .03, .03, mt.alu2), 0, .85, .035));
    elev.add(st2);
    [-.06, .06].forEach(x => { const k = kraken(mt); k.rotation.z = Math.PI / 2; k.position.set(x * 2.4, .05, -.06); elev.add(k); });
    elev.position.set(0, .11, .12);
    part('Elevator (asansör)', 'Teleskopik iki kademeli asansör. Alttaki iki motor bir zincir/kayış sistemiyle kademeleri yukarı çeker. Yazılımda bir "pozisyon kontrolü" mekanizmasıdır: hedef yükseklik verilir, PID + feedforward ile oraya gidilir.', elev, [0, .25, .25]);
    const carr = new THREE.Group();
    carr.add(box(.2, .12, .05, mt.dark));
    carr.add(at(box(.008, .14, .22, mt.poly), -.1, 0, -.11));
    carr.add(at(box(.008, .14, .22, mt.poly), .1, 0, -.11));
    [0.03, -0.04].forEach(y => { const r = cyl(.022, .19, mt.green, 20); r.rotation.z = Math.PI / 2; r.position.set(0, y, -.18); carr.add(r); });
    carr.position.set(0, .3, .08);
    elev.add(carr);
    // intake
    const intake = new THREE.Group();
    [-.3, .3].forEach(x => intake.add(at(box(.008, .14, .26, mt.poly), x, 0, 0)));
    [[.04, .06], [-.03, -.06]].forEach(([y, z]) => { const r = cyl(.028, .59, mt.green, 20); r.rotation.z = Math.PI / 2; r.position.set(0, y, z); intake.add(r); });
    const ik = kraken(mt, .07); ik.rotation.z = Math.PI / 2; ik.position.set(.345, .04, .06); intake.add(ik);
    intake.position.set(0, .2, -(S + .17)); intake.rotation.x = -.35;
    part('Intake (toplayıcı)', 'Yerdeki oyun parçasını robotun içine çeken döner silindirler (roller). Basit bir "hız/gerilim" mekanizmasıdır; parçanın içeri girdiğini genellikle bir sensör (beam break, CANrange) algılar.', intake, [0, 0, -.3]);
    // elektronik
    const sc = new THREE.Group();
    sc.add(box(.14, .035, .1, mt.black));
    sc.add(at(box(.07, .002, .035, mt.screen), -.02, .0185, -.015));
    [-.05, -.03, -.01, .01, .03, .05].forEach(x => sc.add(at(box(.012, .008, .012, mt.white), x, .006, .052)));
    sc.position.set(-.14, .07, -.12);
    part('SystemCore (robot kontrolcüsü)', '2027 sezonunda roboRIO\'nun yerini alan robot beyni. Raspberry Pi CM5 tabanlı; 5 CAN-FD hattı, 6 Smart I/O portu, USB, Ethernet ve dahili IMU içerir. Senin yazdığın Java kodu burada çalışır.', sc, [-.2, .35, -.1]);
    const pdh = new THREE.Group();
    pdh.add(box(.17, .04, .11, mt.dark));
    for (let i = 0; i < 10; i++) pdh.add(at(box(.012, .012, .02, i % 2 ? mt.orange : mt.yellow), -.07 + i * .0155, .026, -.035));
    pdh.position.set(.14, .075, -.12);
    part('PDH (güç dağıtım)', 'Power Distribution Hub: aküden gelen gücü her motora ve cihaza ayrı sigortalarla dağıtır. Her kanalın akımını CAN üzerinden okuyabilirsin.', pdh, [.2, .35, -.1]);
    const bat = new THREE.Group();
    bat.add(box(.18, .17, .077, mt.black));
    bat.add(at(cyl(.008, .02, mt.red, 10), -.05, .095, 0));
    bat.add(at(cyl(.008, .02, mt.black, 10), .05, .095, 0));
    bat.position.set(.17, .145, .27);
    part('Akü (batarya)', '12 V kurşun-asit akü. Bir maçta motorlar yüzlerce amper çekebilir; voltaj düşerse "brownout" olur ve robot motorları keser. Her maça dolu akü takılır.', bat, [.2, .2, .2]);
    const brk = new THREE.Group();
    brk.add(box(.05, .05, .04, mt.black));
    brk.add(at(box(.02, .008, .03, mt.red), 0, .029, 0));
    brk.position.set(.27, .095, .1);
    part('Ana sigorta (120 A)', 'Robotun ana açma/kapama düğmesi ve ana sigortası. Kırmızı düğmeye basınca robotun tüm gücü kesilir.', brk, [.3, .15, 0]);
    const radio = new THREE.Group();
    radio.add(box(.1, .03, .07, mt.white));
    [-.03, .03].forEach(x => radio.add(at(cyl(.004, .06, mt.black, 8), x, .045, -.03)));
    radio.position.set(-.22, .075, .22);
    part('Robot radyosu', 'Robotun sahadaki Wi-Fi bağlantısı. Driver Station bilgisayarından gelen komutlar ve joystick verileri bu radyo üzerinden robota ulaşır. SystemCore\'a Ethernet ile bağlanır.', radio, [-.25, .3, .2]);
    const pig = new THREE.Group();
    pig.add(box(.05, .02, .05, mt.dark));
    pig.add(at(box(.035, .003, .035, mt.orange), 0, .011, 0));
    pig.position.set(-.05, .068, .05);
    part('Pigeon 2.0 (gyro/IMU)', 'Robotun hangi yöne baktığını ölçen jiroskop. Swerve ve field-oriented sürüşün temelidir. SystemCore\'da dahili IMU da var; birçok takım yine de CTRE Pigeon 2 kullanır.', pig, [0, .3, .05]);
    // CAN hattı
    const pts = [[-.14, .07, -.12], [-.3, .09, -.29], [.3, .09, -.29], [.14, .075, -.12], [.3, .09, .29], [-.3, .09, .29], [-.05, .068, .05]].map(p => new THREE.Vector3(...p));
    const can = new THREE.Group();
    can.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .004, 6), mt.yellow));
    can.add(at(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.clone().add(new THREE.Vector3(0, .008, 0)))), 120, .004, 6), mt.green), 0, 0, 0));
    part('CAN hattı', 'Sarı (CAN High) ve yeşil (CAN Low) kabloların oluşturduğu veri yolu. SystemCore, motorlar, CANcoder\'lar, Pigeon ve PDH bu hat üzerinden birbiriyle konuşur. Her cihazın benzersiz bir CAN ID\'si olmalı.', can, [0, .18, 0]);
    return {R, P, mods, elev: {st2, carr}, bump};
  }

  /* ---- kol (arm) ---- */
  function buildArm(mt, scene) {
    const R = new THREE.Group(); scene.add(R);
    const P = [];
    const part = (name, desc, obj, ex, parent = R) => { obj.userData.ex = ex; obj.userData.base = obj.position.clone(); parent.add(obj); P.push({name, desc, obj}); return obj; };
    const tower = new THREE.Group();
    [-.07, .07].forEach(x => tower.add(at(box(.012, .5, .12, mt.alu), x, .25, 0)));
    tower.add(at(box(.3, .02, .3, mt.alu2), 0, .01, 0));
    part('Kule (tower)', 'Kolun döndüğü mili taşıyan sabit yapı.', tower, [0, -.1, 0]);
    const pivot = new THREE.Group(); pivot.position.set(0, .48, 0); R.add(pivot);
    const shaft = cyl(.012, .2, mt.alu, 16); shaft.rotation.z = Math.PI / 2;
    const sh = new THREE.Group(); sh.add(shaft); sh.add(at(rot(cyl(.07, .012, mt.alu2, 40), 0, 0, Math.PI / 2), -.03, 0, 0));
    part('Pivot mili ve dişli', 'Kol bu mil etrafında döner. Büyük dişli, motorun yüksek hızını düşürüp torku artırır (ör. 60:1 redüksiyon).', sh, [0, 0, 0], pivot);
    const arm = new THREE.Group();
    arm.add(at(box(.05, .05, .55, mt.alu), 0, 0, -.27));
    const ee = new THREE.Group();
    ee.add(box(.16, .1, .1, mt.dark));
    const rr = cyl(.022, .15, mt.green, 18); rr.rotation.z = Math.PI / 2; rr.position.set(0, 0, -.06); ee.add(rr);
    ee.position.set(0, 0, -.58); arm.add(ee);
    pivot.add(arm);
    P.push({name: 'Kol ve uç efektör', desc: 'Kolun ucunda parçayı tutan/atan uç efektör (end effector) var. Kol yatayken yerçekimi torku en büyük, dikken sıfırdır: kG·cos(θ).', obj: arm});
    arm.userData.ex = [0, 0, 0]; arm.userData.base = arm.position.clone();
    const mot = kraken(mt); mot.rotation.z = Math.PI / 2; mot.position.set(.16, .38, .05);
    part('Motor + redüktör', 'Kraken X60 motor ve planet dişli kutusu. Motor dönüşü redüktör ve dişlilerle kola aktarılır.', mot, [.15, 0, 0]);
    const cc = new THREE.Group(); cc.add(box(.03, .03, .012, mt.orange)); cc.position.set(-.09, .48, 0); cc.rotation.y = Math.PI / 2;
    part('CANcoder (mutlak enkoder)', 'Kolun gerçek açısını ölçer. Robot açılınca kolun nerede olduğunu bilmemizi sağlar; TalonFX ile "FusedCANcoder" olarak birleştirilebilir.', cc, [-.12, 0, 0]);
    const g = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, .48, -.58), .18, 0xff4f4f, .04, .03);
    R.add(g);
    return {R, P, pivot, g};
  }

  /* ---- görüntüleyici ---- */
  FRC.W['3d'] = (body, o, el) => {
    if (typeof THREE === 'undefined') { body.innerHTML = '<p class="hint">3D görüntüleyici yüklenemedi (internet bağlantısı gerekli).</p>'; return; }
    const hero = !!o.hero;
    const H = o.h || (hero ? null : 380);
    body.innerHTML = `<div class="${hero ? '' : 'wgrid'}">
      <div class="v3d" style="${H ? `height:${H}px` : 'height:100%'}"><canvas aria-label="3D model, sürükleyerek döndür"></canvas><span class="lbl3">Sürükle: döndür · Tıkla: parça seç</span><div class="zb"><button data-z="-1" aria-label="Yakınlaş">+</button><button data-z="1" aria-label="Uzaklaş">−</button></div></div>
      <div class="ctl">${hero ? '' : '<div class="info3d"><b>Bir parçaya tıkla</b>Model üzerinde ya da aşağıdaki listede bir parça seç; ne işe yaradığı burada görünür.</div>'}<div class="ctlx"></div>${hero ? '' : '<div class="plist"></div>'}</div>
    </div>`;
    if (hero) { el.style.margin = '0'; body.style.padding = '10px'; }
    const wrap = body.querySelector('.v3d'), cv = wrap.querySelector('canvas'), ctl = body.querySelector('.ctlx');
    if (hero) wrap.style.height = 'min(52vh,440px)';
    const renderer = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true});
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, 1, .01, 50);
    scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a1f28, .85));
    const dl = new THREE.DirectionalLight(0xffffff, .9); dl.position.set(2, 3, 1.5); scene.add(dl);
    const dl2 = new THREE.DirectionalLight(0x6fa8ff, .35); dl2.position.set(-2, 1, -2); scene.add(dl2);
    const grid = new THREE.GridHelper(4, 16, 0x2f4058, 0x1a2330); scene.add(grid);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(.6, 40), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: .35}));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .001; scene.add(shadow);
    const mt = makeMats();
    let model, target = new THREE.Vector3(0, .25, 0), rad = 2.0, th = .8, ph = 1.05, explode = 0, exTarget = 0, spin = hero, tick = () => {};
    let wheelSpin = 0;

    if (o.m === 'robot') {
      model = buildRobot(mt, scene);
      target.set(0, .3, 0); rad = hero ? 2.3 : 2.2;
      ctl.innerHTML = `<div class="row" style="margin:0"><button class="btn ghost" data-ex>Parçalarına ayır</button><div class="seg" data-al><button class="on" data-c="red">Kırmızı ittifak</button><button data-c="blue">Mavi ittifak</button></div></div>
        <div class="sl" style="margin-top:8px"><label>Elevator yüksekliği <output>0 cm</output></label><input type="range" min="0" max="100" value="0" data-el aria-label="Elevator yüksekliği"></div>
        ${hero ? '<div class="info3d" style="min-height:0;margin-top:4px"><b>Parçalara tıkla</b>Robotun hangi parçasının ne işe yaradığını görmek için modele tıkla.</div>' : ''}`;
      if (hero) body.querySelector('.ctl').style.marginTop = '10px';
      const elIn = ctl.querySelector('[data-el]');
      elIn.oninput = () => {
        const v = elIn.value / 100;
        model.elev.st2.position.y = v * .55; model.elev.carr.position.y = .3 + v * 1.05;
        elIn.previousElementSibling.querySelector('output').textContent = Math.round(v * 140) + ' cm';
      };
      ctl.querySelectorAll('[data-al] button').forEach(b => b.onclick = () => {
        ctl.querySelectorAll('[data-al] button').forEach(x => x.classList.toggle('on', x === b));
        model.bump.children.forEach(c => { c.material = (b.dataset.c === 'red' ? mt.red : mt.blue).clone(); c.material.userData.e0 = 0; });
        if (selP) select(selP);
      });
    } else if (o.m === 'module') {
      const m = swerveModule(mt, {arrow: true}); scene.add(m);
      const p = m.userData.parts;
      const P = [
        {name: 'Tekerlek', desc: 'Genellikle 4 inç (≈10 cm) çaplı, kauçuk sırtlı tekerlek. Drive motorunun dönüşü konik (bevel) dişliyle tekerleğe aktarılır.', obj: p.wheel, ex: [0, -.08, 0]},
        {name: 'Çatal (fork)', desc: 'Tekerleği taşıyan ve onunla birlikte dönen yapı. Steer motoru bu yapıyı büyük dişli üzerinden çevirir.', obj: p.fork, ex: [0, -.04, 0]},
        {name: 'Steer dişlisi', desc: 'Modülün yönünü çeviren büyük dişli. Steer motoru bu dişliyi döndürerek tekerleği istenen açıya getirir.', obj: p.ring, ex: [0, 0, 0]},
        {name: 'Gövde plakaları', desc: 'Modülü şasiye bağlayan üst ve alt alüminyum plakalar.', obj: p.plate, ex: [0, .1, 0]},
        {name: 'Drive motoru (Kraken X60)', desc: 'Tekerleği döndürür: robotun ne kadar hızlı gideceğini belirler. Yazılımda "velocity" (hız) kontrolüyle sürülür.', obj: p.drive, ex: [.12, .2, .05]},
        {name: 'Steer motoru (Kraken X60)', desc: 'Tekerleğin yönünü çevirir. Yazılımda "position" (konum) kontrolüyle hedef açıya getirilir.', obj: p.steerM, ex: [-.12, .2, -.05]},
        {name: 'CANcoder', desc: 'Mutlak manyetik enkoder: modülün açısını robot kapalıyken bile hatırlar. Robot açıldığında tekerleklerin hangi yöne baktığını bilmemizi sağlar.', obj: p.cancoder, ex: [0, .14, 0]}
      ];
      P.forEach(q => { q.obj.userData.ex = q.ex; q.obj.userData.base = q.obj.position.clone(); });
      model = {R: m, P};
      target.set(0, .1, 0); rad = .75; ph = 1.1;
      ctl.innerHTML = `<div class="sl"><label>Steer açısı <output>0°</output></label><input type="range" min="-180" max="180" value="0" data-a aria-label="Steer açısı"></div>
        <div class="sl"><label>Drive hızı <output>0.0 m/s</output></label><input type="range" min="-45" max="45" value="15" data-v aria-label="Drive hızı"></div>
        <div class="row" style="margin:0"><button class="btn ghost" data-ex>Parçalarına ayır</button></div>
        <p class="hint">Yeşil ok "modül durumu"nu (SwerveModuleState) gösterir: yönü açı, uzunluğu hız.</p>`;
      const a = ctl.querySelector('[data-a]'), v = ctl.querySelector('[data-v]');
      const upd = () => {
        m.userData.steer.rotation.y = -a.value * Math.PI / 180;
        a.previousElementSibling.querySelector('output').textContent = a.value + '°';
        const sp = v.value / 10;
        v.previousElementSibling.querySelector('output').textContent = sp.toFixed(1) + ' m/s';
        p.arrow.setLength(.04 + Math.abs(sp) * .04, .03, .02);
        p.arrow.setDirection(new THREE.Vector3(0, 0, sp >= 0 ? -1 : 1));
      };
      a.oninput = v.oninput = upd; upd();
      tick = dt => { wheelSpin += dt * v.value / 10 / .05; p.wheel.rotation.x = -wheelSpin; };
    } else if (o.m === 'arm') {
      model = buildArm(mt, scene);
      target.set(0, .4, -.2); rad = 1.7; th = 1.3;
      ctl.innerHTML = `<div class="sl"><label>Kol açısı (yataydan) <output>0°</output></label><input type="range" min="-20" max="110" value="0" data-a aria-label="Kol açısı"></div>
        <div class="stat"><div><small>cos(θ)</small><b data-c>1.00</b></div><div><small>Yerçekimi torku</small><b data-t>%100</b></div></div>
        <div class="row" style="margin:0"><button class="btn ghost" data-ex>Parçalarına ayır</button></div>
        <p class="hint">Kırmızı ok yerçekimi. Kol yatayken (0°) motorun yerçekimine karşı vermesi gereken tork en büyük, 90°'de sıfırdır.</p>`;
      const a = ctl.querySelector('[data-a]');
      const upd = () => {
        const d = +a.value, r = d * Math.PI / 180;
        model.pivot.rotation.x = r;
        a.previousElementSibling.querySelector('output').textContent = d + '°';
        const c = Math.cos(r);
        ctl.querySelector('[data-c]').textContent = c.toFixed(2);
        ctl.querySelector('[data-t]').textContent = '%' + Math.round(Math.abs(c) * 100);
        const tip = new THREE.Vector3(0, 0, -.58).applyAxisAngle(new THREE.Vector3(1, 0, 0), r).add(new THREE.Vector3(0, .48, 0));
        model.g.position.copy(tip);
      };
      a.oninput = upd; upd();
    }

    // parça listesi + vurgulama
    const plist = body.querySelector('.plist');
    model.P.forEach(p => { p.meshes = []; p.obj.traverse(c => { if (c.isMesh && c.material.emissive) { c.material = c.material.clone(); c.userData.p = p; p.meshes.push(c); } }); });
    if (plist) plist.innerHTML = model.P.map((p, i) => `<button data-p="${i}">${p.name}</button>`).join('');
    let selP = null;
    function select(p) {
      model.P.forEach(q => q.meshes.forEach(m => m.material.emissive.setHex(q === p ? 0x1d4aa0 : (m.material.userData.e0 || 0))));
      selP = p;
      const ib = body.querySelector('.info3d');
      if (ib && p) ib.innerHTML = `<b>${p.name}</b>${p.desc}`;
      if (plist) plist.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', model.P[i] === p));
      spin = false;
    }
    model.P.forEach(q => q.meshes.forEach(m => { m.material.userData.e0 = m.material.emissive.getHex(); }));
    if (plist) plist.querySelectorAll('button').forEach(b => b.onclick = () => select(model.P[+b.dataset.p]));
    const exb = ctl.querySelector('[data-ex]');
    if (exb) exb.onclick = () => { exTarget = exTarget ? 0 : 1; exb.textContent = exTarget ? 'Birleştir' : 'Parçalarına ayır'; spin = false; };

    // kamera kontrolü
    let down = null, moved = 0;
    const ray = new THREE.Raycaster(), mv = new THREE.Vector2();
    cv.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY}; moved = 0; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; moved += Math.abs(dx) + Math.abs(dy);
      th -= dx * .008; ph = Math.max(.15, Math.min(1.5, ph - dy * .006)); down = {x: e.clientX, y: e.clientY}; spin = false; draw();
    });
    cv.addEventListener('pointerup', e => {
      cv.style.cursor = 'grab';
      if (down && moved < 6) {
        const r = cv.getBoundingClientRect();
        mv.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(mv, cam);
        const hit = ray.intersectObjects(model.P.flatMap(p => p.meshes), false)[0];
        if (hit) select(hit.object.userData.p);
      }
      down = null;
    });
    wrap.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { rad = Math.max(.4, Math.min(5, rad * (1 + .18 * b.dataset.z))); draw(); });

    function size() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw();
    }
    function draw() {
      cam.position.set(target.x + rad * Math.sin(ph) * Math.sin(th), target.y + rad * Math.cos(ph), target.z + rad * Math.sin(ph) * Math.cos(th));
      cam.lookAt(target);
      renderer.render(scene, cam);
    }
    let raf = 0, vis = true, last = performance.now();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function loop(t) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (!vis || document.hidden) return;
      if (spin && !reduce) th += dt * .25;
      explode += (exTarget - explode) * Math.min(1, dt * 6);
      model.P.forEach(p => {
        const ex = p.obj.userData.ex, b = p.obj.userData.base;
        if (ex && b) p.obj.position.set(b.x + ex[0] * explode, b.y + ex[1] * explode, b.z + ex[2] * explode);
        if (p.obj.userData.exScale) { const s = 1 + (p.obj.userData.exScale - 1) * explode; p.obj.scale.set(s, 1, s); }
      });
      tick(dt);
      draw();
    }
    const ro = new ResizeObserver(() => requestAnimationFrame(size)); ro.observe(wrap);
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(wrap);
    size(); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); scene.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose?.(); }); };
  };
}
