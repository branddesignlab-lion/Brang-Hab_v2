/* BRAND HUB — 3D keypad (Three.js)
 * 레퍼런스(정면·측면·아이소) 비율로 모델링한 키패드.
 * main.js 의 window.BH 상태를 읽어 그립니다. 실패하면 2D 키패드가 그대로 보입니다. */
(async () => {
  const body = document.body;
  const fail = (e) => { if (e) console.warn("[3D] fallback to 2D:", e); body.classList.remove("try-3d"); };
  const failTimer = setTimeout(() => fail("timeout"), 9000);

  const BH = window.BH;
  if (!BH) return fail("no BH");
  try {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2") || c.getContext("webgl"))) return fail("no webgl");
  } catch (e) { return fail(e); }

  let THREE, RoomEnvironment;
  try {
    [THREE, { RoomEnvironment }] = await Promise.all([
      import("three"),
      import("three/addons/environments/RoomEnvironment.js"),
    ]);
  } catch (e) { clearTimeout(failTimer); return fail(e); }
  try { await document.fonts.load("12px Galmuri11"); await document.fonts.ready; } catch (_) {}

  const { state, slots } = BH;
  const B_ICONS = window.BRAND.icons;
  const css = getComputedStyle(document.documentElement);
  const SANS = css.getPropertyValue("--font-sans") || "sans-serif";
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  /* ================================================================ renderer */
  const stage = document.querySelector(".stage");
  const canvas = document.createElement("canvas");
  canvas.className = "gl";
  canvas.setAttribute("aria-hidden", "true");
  stage.prepend(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(18, 1, 1, 500);

  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(-6, 8, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.radius = 5;
  sun.shadow.blurSamples = 25;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xfff2e2, 0.35);
  fill.position.set(8, -6, 10);
  scene.add(fill);

  /* ================================================================ helpers */
  const C = (hex) => new THREE.Color(hex);
  const tex = (cv, srgb = true) => {
    const t = new THREE.CanvasTexture(cv);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const shadowed = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };

  // 고운 입자감 (무광 플라스틱 그레인)
  const grain = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const g = cv.getContext("2d"), d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = 110 + Math.random() * 40; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
    const t = tex(cv, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
    return t;
  })();
  const matte = (color, o = {}) => new THREE.MeshPhysicalMaterial({
    color: C(color), roughness: 0.62, metalness: 0, bumpMap: grain, bumpScale: 0.35,
    clearcoat: 0.08, clearcoatRoughness: 0.7, ...o,
  });

  const svgImage = (svg, color, size) => new Promise((res) => {
    let s = svg.replace(/currentColor/g, color);
    if (!/xmlns=/.test(s)) s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    s = s.replace("<svg", `<svg width="${size}" height="${size}"`);
    const img = new Image();
    img.onload = () => res(img); img.onerror = () => res(null);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  });
  const rrPath = (g, x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  };
  const rrShape = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };

  /* ================================================================ dimensions
   * 1 unit ≈ 레퍼런스 정면 이미지 100px. z 는 윗면 방향. */
  const L = -5.15, R = 5.15, B = -7.1, T = 7.1;
  const PLATE = 0.42, ZT = 2.5;                 // 받침판 두께, 본체 윗면 높이
  const NX = 3.35, NY = 3.45;                  // 다이얼 자리(오른쪽 위 노치)
  const WX = 2.45, WY = 3.15, WH = 1.9;        // 화면 쐐기: 오른쪽 끝, 시작 y, 최고 높이
  const KX = [-3.12, 0, 3.12], KY = [1.25, -1.88, -5.0];
  const KNOB = { x: 4.75, y: 5.4, r: 1.95 };

  const CREAM = "#E8E2D4";
  const creamMat = matte(CREAM);
  const device = new THREE.Group();
  scene.add(device);

  /* ---------------------------------------------------------------- body */
  const outline = (() => {
    const s = new THREE.Shape(), rb = 0.95, rt = 0.85, rn = 0.32;
    s.moveTo(L + rb, B); s.lineTo(R - rb, B); s.quadraticCurveTo(R, B, R, B + rb);
    s.lineTo(R, NY - rn); s.quadraticCurveTo(R, NY, R - rn, NY);
    s.lineTo(NX + rn, NY); s.quadraticCurveTo(NX, NY, NX, NY + rn);
    s.lineTo(NX, T - rn); s.quadraticCurveTo(NX, T, NX - rn, T);
    s.lineTo(L + rt, T); s.quadraticCurveTo(L, T, L, T - rt);
    s.lineTo(L, B + rb); s.quadraticCurveTo(L, B, L + rb, B);
    return s;
  })();
  const bev = 0.09;
  const bodyGeo = new THREE.ExtrudeGeometry(outline, { depth: ZT - PLATE - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 24 });
  const bodyMesh = shadowed(new THREE.Mesh(bodyGeo, creamMat));
  bodyMesh.position.z = PLATE + bev;
  device.add(bodyMesh);

  const plateGeo = new THREE.ExtrudeGeometry(outline, { depth: PLATE - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.0, bevelSegments: 2, curveSegments: 24 });
  const plateMat = matte("#C9CCCE", { roughness: 0.45, bumpScale: 0.15 });
  const plate = shadowed(new THREE.Mesh(plateGeo, plateMat));
  plate.position.z = 0.03;
  device.add(plate);

  /* ---------------------------------------------------------------- screen housing
   * 측면 프로파일(경사 → 평평한 윗면 → 둥근 앞모서리)을 x 방향으로 뽑아낸 뒤
   * 평면상의 모서리를 둥글게 다듬습니다. */
  const TOPW = 0.5;                              // 맨 위 평평한 면의 폭
  const TY = T - TOPW;                           // 경사가 끝나는 y
  const wedgeH = (y) => Math.max(0, Math.min(WH, WH * (y - WY) / (TY - WY)));
  const housing = (() => {
    const pr = new THREE.Shape(), rr = 0.36, kk = 0.25;   // rr: 윗 앞모서리, kk: 경사-윗면 연결부
    const sl = WH / (TY - WY);
    pr.moveTo(WY, 0);
    pr.lineTo(TY - kk, WH - kk * sl);
    pr.quadraticCurveTo(TY, WH, TY + kk, WH);
    pr.lineTo(T - rr, WH);
    pr.quadraticCurveTo(T, WH, T, WH - rr);
    pr.lineTo(T, 0);
    pr.lineTo(WY, 0);
    const width = WX - L;
    const g = new THREE.ExtrudeGeometry(pr, { depth: width - 0.12, steps: 80, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.0, bevelSegments: 4, curveSegments: 16 });
    const p = g.attributes.position;
    const rc1 = 0.85, c1 = [L + rc1, T - rc1];      // 왼쪽 위
    const rc2 = 0.55, c2 = [WX - rc2, T - rc2];     // 오른쪽 위
    for (let i = 0; i < p.count; i++) {
      const xs = p.getX(i), ys = p.getY(i), zs = p.getZ(i);
      let x = L + 0.06 + zs, y = xs;
      const z = ys;
      if (x < c1[0] && y > c1[1]) {
        const dx = x - c1[0], dy = y - c1[1], d = Math.hypot(dx, dy);
        if (d > rc1) { x = c1[0] + dx / d * rc1; y = c1[1] + dy / d * rc1; }
      } else if (x > c2[0] && y > c2[1]) {
        const dx = x - c2[0], dy = y - c2[1], d = Math.hypot(dx, dy);
        if (d > rc2) { x = c2[0] + dx / d * rc2; y = c2[1] + dy / d * rc2; }
      }
      p.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  })();
  const wedgeMesh = shadowed(new THREE.Mesh(housing, creamMat));
  wedgeMesh.position.z = ZT - 0.02;
  device.add(wedgeMesh);

  // 화면 패널 (경사면 위, 위쪽 모서리 둥글게)
  const SY0 = WY + 0.12, SY1 = TY - 0.12, SX0 = L + 0.2, SX1 = WX - 0.2;
  const slope = WH / (TY - WY), theta = Math.atan(slope);
  const SW = SX1 - SX0, SL = (SY1 - SY0) / Math.cos(theta);
  const scv = document.createElement("canvas");
  scv.width = 1440; scv.height = Math.round(1440 * SL / SW);
  const sctx = scv.getContext("2d");
  const screenTex = tex(scv);
  const screenMat = new THREE.MeshPhysicalMaterial({
    map: screenTex, emissiveMap: screenTex, emissive: 0xffffff, emissiveIntensity: 0.95,
    roughness: 0.3, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, transparent: true,
  });
  const screen = shadowed(new THREE.Mesh(new THREE.PlaneGeometry(SW, SL), screenMat), false, true);
  {
    const yc = (SY0 + SY1) / 2;
    screen.position.set((SX0 + SX1) / 2, yc, ZT - 0.02 + wedgeH(yc) + 0.025);
    screen.rotation.x = theta;
  }
  device.add(screen);

  /* ---------------------------------------------------------------- LED */
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x7a2e00, emissive: 0xff6000, emissiveIntensity: 1, roughness: 0.2 });
  // LED 주변 은은한 빛
  const ledGlow = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,140,60,1)"); gr.addColorStop(0.3, "rgba(255,96,0,.45)"); gr.addColorStop(1, "rgba(255,96,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.2 }));
  })();
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16), ledMat);
  led.scale.z = 0.45;
  led.position.set(2.95, 3.6, ZT);
  led.scale.setScalar(0.85); led.scale.z = 0.4;
  device.add(led);
  ledGlow.position.set(2.95, 3.6, ZT + 0.12);
  device.add(ledGlow);

  /* ---------------------------------------------------------------- knob */
  const knob = new THREE.Group();
  knob.position.set(KNOB.x, KNOB.y, 0);
  device.add(knob);
  const knurlTex = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, 64, 64);
    g.fillStyle = "#000";
    g.beginPath(); g.moveTo(32, 4); g.lineTo(60, 32); g.lineTo(32, 60); g.lineTo(4, 32); g.closePath();
    g.fillStyle = "#777"; g.fill();
    const t = tex(cv, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 7);
    return t;
  })();
  const cyl = (r, h, z0, mat, open = false) => {
    const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 128, 1, open).rotateX(Math.PI / 2), mat));
    m.position.z = z0 + h / 2;
    knob.add(m);
    return m;
  };
  cyl(1.82, PLATE, 0.03, plateMat);                                   // 받침
  cyl(KNOB.r, 0.75, PLATE, creamMat);                                  // 아랫단
  cyl(KNOB.r + 0.03, ZT + 0.75 - (PLATE + 0.75), PLATE + 0.75,
    matte("#DCD2BC", { roughness: 0.55, bumpMap: knurlTex, bumpScale: 2.5 }));   // 널링
  cyl(KNOB.r - 0.03, 0.55, ZT + 0.75, creamMat);                       // 윗단
  const KTOP = ZT + 1.3;

  const knobTop = new THREE.Group();
  knobTop.position.z = KTOP;
  knob.add(knobTop);
  // 윗면: 바깥 링 + 파란 LED 링 + 살짝 볼록한 안쪽 캡
  const outerTop = shadowed(new THREE.Mesh(new THREE.RingGeometry(1.66, KNOB.r - 0.04, 96), matte("#F1EDE4", { roughness: 0.5 })), false, true);
  outerTop.position.z = 0.006;
  knobTop.add(outerTop);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xff6000, emissive: 0xff6000, emissiveIntensity: 1.0, roughness: 0.3 });
  const ledRing = new THREE.Mesh(new THREE.RingGeometry(1.56, 1.66, 128), ringMat);
  ledRing.position.z = 0.004;
  knobTop.add(ledRing);
  const glowCv = document.createElement("canvas"); glowCv.width = glowCv.height = 512;
  {
    const g = glowCv.getContext("2d");
    g.shadowColor = "rgba(255,96,0,1)"; g.shadowBlur = 24;
    g.strokeStyle = "rgba(255,110,20,.7)"; g.lineWidth = 5;
    g.beginPath(); g.arc(256, 256, 214, 0, Math.PI * 2); g.stroke();
  }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 3.95),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCv), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glow.position.z = 0.02;
  knobTop.add(glow);

  const dial = new THREE.Group();
  knobTop.add(dial);
  const capGeo = (() => {
    const pts = [], Rr = 1.54;
    for (let i = 0; i <= 28; i++) { const t = i / 28; pts.push(new THREE.Vector2(Rr * t, 0.1 * (1 - t * t))); }
    pts.push(new THREE.Vector2(Rr, -0.06));
    return new THREE.LatheGeometry(pts, 128).rotateX(Math.PI / 2);
  })();
  const capCv = document.createElement("canvas"); capCv.width = capCv.height = 512;
  const capTex = tex(capCv);
  const knobCap = shadowed(new THREE.Mesh(capGeo, matte("#F4F1EA", { roughness: 0.48, bumpScale: 0.2 })), false, true);
  dial.add(knobCap);
  // 로고 (index.html 의 .knob__logo SVG) — 회전하지 않음
  const logo = new THREE.Mesh(new THREE.CircleGeometry(1.3, 64),
    new THREE.MeshBasicMaterial({ map: capTex, transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  logo.position.z = 0.105;
  knobTop.add(logo);
  const logoEl = document.querySelector(".knob__logo");
  if (logoEl) svgImage(logoEl.outerHTML, "#111111", 512).then((img) => {
    if (!img) return;
    capCv.getContext("2d").drawImage(img, 36, 36, 440, 440);
    capTex.needsUpdate = true;
  });
  // 회전 표시 (작은 홈)
  const notch = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshStandardMaterial({ color: 0x8b8578 }));
  notch.position.set(0, 1.32, 0.04);
  dial.add(notch);

  /* ---------------------------------------------------------------- keycaps */
  // 사다리꼴 측면 + 둥근 윗모서리 + 오목한 윗면을 가진 키캡 지오메트리
  function keycapGeometry({ base = 2.84, top = 2.26, h = 1.42, rb = 0.4, rt = 0.5, fillet = 0.2, dish = 0.08 } = {}) {
    const M = 8, S = 6, F = 6, K = 10;
    const perim = (half, r) => {
      const pts = [], c = half - r;
      const corners = [[c, c, 0], [-c, c, 0.5], [-c, -c, 1], [c, -c, 1.5]];
      corners.forEach(([cx, cy, a0]) => {
        for (let k = 0; k <= M; k++) {
          const a = (a0 + (k / M) * 0.5) * Math.PI;
          pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
        }
      });
      return pts;
    };
    const rings = [];
    for (let i = 0; i <= S; i++) {
      const t = i / S;
      rings.push({ pts: perim(THREE.MathUtils.lerp(base / 2, top / 2, t), THREE.MathUtils.lerp(rb, rt, t)), z: t * (h - fillet) });
    }
    for (let j = 1; j <= F; j++) {
      const a = (j / F) * Math.PI / 2;
      const d = fillet * (1 - Math.cos(a));
      rings.push({ pts: perim(top / 2 - d, Math.max(rt - d, 0.08)), z: h - fillet + fillet * Math.sin(a) });
    }
    const edge = rings[rings.length - 1].pts;
    const sideRings = rings.length;
    for (let k = 1; k <= K; k++) {
      const s = 1 - k / K;
      rings.push({ pts: edge.map(([x, y]) => [x * s, y * s]), z: h - dish * (1 - s * s) });
    }
    const N = edge.length, pos = [], uv = [], idx = [];
    const topW = top - fillet * 2;
    rings.forEach((rg) => rg.pts.forEach(([x, y]) => { pos.push(x, y, rg.z); uv.push(x / topW + 0.5, y / topW + 0.5); }));
    const g = new THREE.BufferGeometry();
    let sideCount = 0;
    for (let i = 0; i < rings.length - 1; i++) {
      for (let p = 0; p < N; p++) {
        const a = i * N + p, b = i * N + (p + 1) % N, c = (i + 1) * N + (p + 1) % N, d = (i + 1) * N + p;
        idx.push(a, b, c, a, c, d);
      }
      if (i === sideRings - 2) sideCount = idx.length;
    }
    g.setIndex(idx);
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    g.addGroup(0, sideCount, 0);
    g.addGroup(sideCount, idx.length - sideCount, 1);
    return g;
  }
  const capGeom = keycapGeometry();
  const wellGeo = new THREE.ShapeGeometry(rrShape(3.0, 3.0, 0.5), 12);
  const wellMat = new THREE.MeshStandardMaterial({ color: 0x1d1814, roughness: 0.8 });

  const isDark = (hex) => { const c = C(hex); c.convertLinearToSRGB(); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.5; };
  async function drawKeyTop(cv, s) {
    const g = cv.getContext("2d"), W = cv.width;
    g.fillStyle = s.key.bg; g.fillRect(0, 0, W, W);
    const gr = g.createRadialGradient(W / 2, W * 0.55, W * 0.15, W / 2, W / 2, W * 0.72);
    gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0.06)");
    g.fillStyle = gr; g.fillRect(0, 0, W, W);
    const icon = isDark(s.key.bg) ? "#ffffff" : "#1b1b1b";
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = icon;
    const img = await svgImage(B_ICONS[s.icon], icon, 260);
    if (img) g.drawImage(img, W / 2 - 130, W / 2 - 146, 260, 260);
    g.fillStyle = "#1C1C1C";   // 키 이름은 모든 키에서 한 색
    g.globalAlpha = 0.78;
    g.font = `600 32px ${SANS}`;
    if ("letterSpacing" in g) g.letterSpacing = "4px";
    g.fillText(s.title.toUpperCase(), W / 2, W - 44);
    g.globalAlpha = 1;
  }

  const keys = [];
  slots.forEach((s, i) => {
    const x = KX[i % 3], y = KY[Math.floor(i / 3)];
    const well = new THREE.Mesh(wellGeo, wellMat);
    well.position.set(x, y, ZT + 0.004);
    well.receiveShadow = true;
    device.add(well);

    const g = new THREE.Group();
    g.position.set(x, y, ZT - 0.02);
    device.add(g);
    const cv = document.createElement("canvas"); cv.width = cv.height = 512;
    const t = tex(cv);
    drawKeyTop(cv, s).then(() => { t.needsUpdate = true; });
    const sideMat = matte(s.key.bg, { roughness: 0.5, clearcoat: 0.1 });
    const topMat = matte("#ffffff", { map: t, roughness: 0.5, clearcoat: 0.1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 });
    const cap = shadowed(new THREE.Mesh(capGeom, [sideMat, topMat]));
    cap.userData.key = i;
    g.add(cap);
    keys.push({ g, cap, mats: [sideMat, topMat], z: 0, vz: 0, glow: 0 });
  });

  const pickables = keys.map((k) => k.cap);
  knob.traverse((o) => { if (o.isMesh) { o.userData.knob = true; pickables.push(o); } });

  /* ================================================================ dot-matrix screen */
  const screenText = document.getElementById("screenText");
  const screenPage = document.getElementById("screenPage");
  const screenCount = document.getElementById("screenCount");
  const LW = 240, LH = Math.round(LW * scv.height / scv.width);
  const lo = document.createElement("canvas"); lo.width = LW; lo.height = LH;
  const lctx = lo.getContext("2d", { willReadFrequently: true });
  let blinkOn = true;
  // 목록이 화면(3줄)보다 길면 한 줄씩 위로 넘겨 전부 보여줌
  let off = 0, lastText = "", changedAt = 0, overflow = 0;
  setInterval(() => {
    if (overflow <= 0 || performance.now() - changedAt < 1400) return;
    off = off >= overflow ? 0 : off + 1;
    drawScreen();
  }, 1500);

  function readRuns() {
    const runs = []; let cursor = false;
    screenText.childNodes.forEach((n) => {
      if (n.nodeType === 3) runs.push({ t: n.textContent, dim: false });
      else if (n.classList && n.classList.contains("cursor")) cursor = true;
      else runs.push({ t: n.textContent, dim: n.classList && n.classList.contains("dim") });
    });
    return { runs, cursor };
  }

  function drawScreen() {
    // 1) 저해상도 캔버스에 픽셀 폰트로 글자
    const g = lctx;
    g.clearRect(0, 0, LW, LH);
    g.font = "12px Galmuri11, monospace";
    g.textBaseline = "top";
    const padX = 14, padY = 14, lh = 16, maxW = LW - padX * 2;
    const { runs, cursor } = readRuns();
    const lines = [[]]; let w = 0;
    runs.forEach((r) => r.t.split(/([ \n]+)/).forEach((word) => {
      if (!word) return;
      if (word.includes("\n")) { word.split("\n").forEach((_, k) => { if (k) { lines.push([]); w = 0; } }); return; }
      const ww = g.measureText(word).width;
      if (w + ww > maxW && w > 0) { lines.push([]); w = 0; if (/^ +$/.test(word)) return; }
      lines[lines.length - 1].push({ t: word, dim: r.dim, w: ww }); w += ww;
    }));
    const txt = screenText.textContent;
    if (txt !== lastText) { if (txt.length < lastText.length) off = 0; lastText = txt; changedAt = performance.now(); }
    const VIS = 3;
    overflow = Math.max(0, lines.length - 1 - VIS);
    if (off > overflow) off = 0;
    const shown = lines.length > 1 ? [lines[0], ...lines.slice(1 + off, 1 + off + VIS)] : lines;
    let y = padY, lx = padX, ly = y;
    shown.forEach((ln) => {
      let x = padX;
      ln.forEach((c) => { g.fillStyle = c.dim ? "#9c978d" : "#E9E6DE"; g.fillText(c.t, x, y); x += c.w; });
      lx = x; ly = y; y += lh;
    });
    if (cursor && blinkOn) { g.fillStyle = "#E9E6DE"; g.fillRect(Math.round(lx + 2), ly + 10, 6, 2); }
    g.font = "12px Galmuri11, monospace";
    g.textBaseline = "alphabetic";
    g.fillStyle = "#E08974"; g.fillText(screenPage.textContent, padX, LH - 10);
    g.fillStyle = "#33C24F"; g.textAlign = "right"; g.fillText(screenCount.textContent, LW - padX, LH - 10); g.textAlign = "left";

    // 2) 고해상도 화면에 점(도트)으로 다시 그리기
    const H = sctx, W = scv.width, HH = scv.height, sc = W / LW;
    H.clearRect(0, 0, W, HH);
    const rt = 70; // 위쪽 모서리 둥글게
    H.beginPath();
    H.moveTo(0, HH); H.lineTo(0, rt); H.quadraticCurveTo(0, 0, rt, 0);
    H.lineTo(W - rt, 0); H.quadraticCurveTo(W, 0, W, rt); H.lineTo(W, HH); H.closePath();
    H.fillStyle = "#111112"; H.fill();
    const d = g.getImageData(0, 0, LW, LH).data;
    const rad = sc * 0.36;
    for (let py = 0; py < LH; py++) {
      for (let px = 0; px < LW; px++) {
        const o = (py * LW + px) * 4;
        if (d[o + 3] < 110) continue;
        H.fillStyle = `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`;
        H.beginPath(); H.arc(px * sc + sc / 2, py * sc + sc / 2, rad, 0, Math.PI * 2); H.fill();
      }
    }
    screenTex.needsUpdate = true;
  }
  new MutationObserver(drawScreen).observe(screenText, { childList: true, subtree: true, characterData: true });
  setInterval(() => { blinkOn = !blinkOn; drawScreen(); }, 530);
  drawScreen();

  /* ================================================================ interaction */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  let hover = -1, hoverKnob = false;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    if (!hit) return { key: -1, knob: false };
    return { key: hit.object.userData.key ?? -1, knob: !!hit.object.userData.knob };
  }
  addEventListener("pointermove", (e) => {
    tilt.tx = (e.clientX / innerWidth - 0.5) * 2;
    tilt.ty = (e.clientY / innerHeight - 0.5) * 2;
    if (e.pointerType !== "mouse" || BH.isIndexOpen()) return;
    const p = pick(e);
    hoverKnob = p.knob;
    canvas.style.cursor = p.key >= 0 || p.knob ? "pointer" : "";
    if (p.key !== hover) { hover = p.key; if (!state.busy) BH.select(hover); }
  });
  canvas.addEventListener("click", (e) => {
    const p = pick(e);
    if (p.key >= 0) { BH.select(p.key); BH.press(p.key); }
    else if (p.knob) BH.knobClick();
  });
  canvas.addEventListener("wheel", (e) => BH.wheel(e), { passive: false });
  document.addEventListener("mouseleave", () => { tilt.tx = tilt.ty = 0; });

  /* ================================================================ layout */
  const CENTER = new THREE.Vector3(0, 0.34, 1.5);   // 본체 중심 = 화면 중심
  device.position.set(-CENTER.x, -CENTER.y, 0);
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // 본체 기준 대칭으로 맞춤: 위아래 여백(푸터 포함), 좌우는 다이얼 돌출분까지 확보
    const reserve = 110;
    const usable = Math.max(h - reserve, 240) / h;
    const dist = Math.max((15.4 / 2) / (t * usable), (14.6 / 2) / (t * camera.aspect));
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  /* ================================================================ loop */
  const clock = new THREE.Clock();
  const t0 = performance.now();
  let knobRot = 0, knobZ = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pivot = new THREE.Group();          // 기울기 회전 중심
  scene.add(pivot);
  pivot.add(device);

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const now = performance.now();
    const time = (now - t0) / 1000;

    // 등장: 아이소 각도에서 정면으로
    const k = reduce ? 1 : Math.min(1, time / 1.8);
    const e = 1 - Math.pow(1 - k, 4);
    tilt.x += (tilt.tx - tilt.x) * 0.05;
    tilt.y += (tilt.ty - tilt.y) * 0.05;
    const mx = reduce ? 0 : tilt.x, my = reduce ? 0 : tilt.y;
    pivot.rotation.x = THREE.MathUtils.lerp(-0.85, -0.12 + my * 0.12, e);
    pivot.rotation.y = THREE.MathUtils.lerp(0.25, mx * 0.16, e);
    pivot.rotation.z = THREE.MathUtils.lerp(0.55, 0, e);

    keys.forEach((kk, i) => {
      let target = state.sel === i ? 0.08 : 0;
      const p = state.press;
      if (p && p.i === i && (state.busy || now - p.t < 170)) target = -0.45;
      const steps = Math.ceil(dt / (1 / 240)), hh = dt / steps;
      for (let n = 0; n < steps; n++) { kk.vz += ((target - kk.z) * 700 - kk.vz * 34) * hh; kk.z += kk.vz * hh; }
      kk.g.position.z = ZT - 0.02 + kk.z;
      kk.glow += ((state.sel === i ? 1 : 0) - kk.glow) * 0.15;
      kk.mats[0].emissive.setRGB(1, 1, 1).multiplyScalar(0.04 * kk.glow);
      kk.mats[1].emissiveIntensity = 0.12 + 0.06 * kk.glow;
    });

    knobRot += (THREE.MathUtils.degToRad(-state.rot) - knobRot) * 0.14;
    dial.rotation.z = knobRot;
    const kp = state.knobPress && now - state.knobPress < 160 ? -0.2 : (hoverKnob ? 0.04 : 0);
    knobZ += (kp - knobZ) * 0.3;
    knobTop.position.z = KTOP + knobZ;

    // LED: 평소엔 천천히 숨쉬듯, 키 선택 시 밝게, 이동 중엔 빠르게 깜빡임
    let led = reduce ? 0.8 : 0.78 + 0.07 * Math.sin(time * 1.6);
    if (state.sel >= 0) led = 0.9;
    if (state.busy) led = Math.sin(time * 18) > 0 ? 0.95 : 0.45;
    ledMat.emissiveIntensity = 0.5 + 0.6 * led;
    ledGlow.material.opacity = 0.22 * led;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  renderer.compile(scene, camera);
  requestAnimationFrame(() => {
    frame();
    clearTimeout(failTimer);
    body.classList.add("is-3d");
  });
  addEventListener("pageshow", () => { hover = -1; });
})();
