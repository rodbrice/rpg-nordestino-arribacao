// Arribação · o mundo em 3D (three.js r187, licença MIT, nesta pasta). Carregado sob demanda por script.js.
// O mapa manuscrito de 1800 (Mariano Gregório do Amaral, domínio público) assentado sobre o relevo real do Ceará
// (Copernicus GLO-90), à noite, sob a lua e uma lamparina. A rolagem leva a câmera de lugar em lugar; os pinos
// do mapa continuam sendo os links do HTML, só reposicionados sobre a cena. Nenhum texto da página mora aqui:
// a cena é apresentação, e sem ela (sem WebGL, com movimento reduzido ou com o 3D desligado) a página mostra tudo.
(() => {
  "use strict";
  const T3 = window.THREE;
  const LARG = 100, PROF = (LARG * 1810) / 1800; // o papel do mapa (1800 x 1810 px), em unidades da cena
  const KM = 5.13; // quilômetros por unidade, medidos no próprio mapa entre Fortaleza e Aracati
  const EXAG = 20; // a altura vai exagerada 20 vezes, como nas maquetes de relevo
  const ESC = EXAG / (KM * 1000); // unidades da cena por metro de altitude
  const NOITE = 0x0b0a09;
  const liso = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- dados locais (em .js, para funcionar também aberto por file://, sem servidor) ----------
  function carregarScript(src) {
    return new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
  }
  async function dado(base, nome) {
    const D = (window.ARRIBACAO_DADOS = window.ARRIBACAO_DADOS || {});
    if (!D[nome]) await carregarScript(base + "assets/mundo/" + nome + ".js");
    const url = D[nome]; delete D[nome];
    const i = url.indexOf(","), mime = url.slice(5, url.indexOf(";")), bin = atob(url.slice(i + 1));
    const u = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
    return new Blob([u], { type: mime });
  }
  async function lerRelevo(blob) {
    const bmp = await createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const c = document.createElement("canvas"); c.width = bmp.width; c.height = bmp.height;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; if (bmp.close) bmp.close();
    const m = new Float32Array(c.width * c.height);
    for (let i = 0, j = 0; i < m.length; i++, j += 4) m[i] = (d[j] * 256 + d[j + 1]) / 50; // metros
    return { w: c.width, h: c.height, m };
  }

  async function iniciar(op) {
    const { base, celular, T, aoFalhar } = op;
    const raiz = document.documentElement;
    const [rBlob, mBlob] = await Promise.all([dado(base, celular ? "relevo-256" : "relevo-512"), dado(base, celular ? "mapa-1024" : "mapa-1800")]);
    const R = await lerRelevo(rBlob);
    const bmpMapa = await createImageBitmap(mBlob, { imageOrientation: "flipY" });

    // altitude (em unidades da cena) num ponto do papel
    const altM = (u, v) => {
      const x = lim(u * R.w - 0.5, 0, R.w - 1), y = lim(v * R.h - 0.5, 0, R.h - 1);
      const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(R.w - 1, x0 + 1), y1 = Math.min(R.h - 1, y0 + 1), fx = x - x0, fy = y - y0, m = R.m, w = R.w;
      return (m[y0 * w + x0] * (1 - fx) + m[y0 * w + x1] * fx) * (1 - fy) + (m[y1 * w + x0] * (1 - fx) + m[y1 * w + x1] * fx) * fy;
    };
    const altura = (x, z) => altM(x / LARG + 0.5, z / PROF + 0.5) * ESC;
    const noPapel = (u, v) => new T3.Vector3((u - 0.5) * LARG, 0, (v - 0.5) * PROF);

    // ---------- palco ----------
    const palco = document.createElement("div"); palco.className = "mundo"; palco.setAttribute("aria-hidden", "true");
    let renderer;
    try {
      renderer = new T3.WebGLRenderer({ antialias: !celular, powerPreference: "high-performance" });
    } catch (e) { aoFalhar && aoFalhar(e); return null; }
    let dpr = Math.min(devicePixelRatio || 1, celular ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = T3.SRGBColorSpace;
    renderer.shadowMap.enabled = !celular; renderer.shadowMap.type = T3.PCFShadowMap;
    palco.appendChild(renderer.domElement);
    document.body.prepend(palco);
    renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); parar(); aoFalhar && aoFalhar(new Error("contexto perdido")); });

    const cena = new T3.Scene(); cena.background = new T3.Color(NOITE);
    cena.fog = new T3.FogExp2(NOITE, 0.004);
    const cam = new T3.PerspectiveCamera(40, 1, 0.5, 600);

    // o papel do mapa, levantado pelo relevo real
    const tex = new T3.Texture(bmpMapa); tex.flipY = false; tex.colorSpace = T3.SRGBColorSpace;
    tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), celular ? 4 : 12);
    tex.minFilter = T3.LinearMipmapLinearFilter; tex.needsUpdate = true;
    const seg = celular ? [180, 181] : [420, 422];
    const geo = new T3.PlaneGeometry(LARG, PROF, seg[0], seg[1]); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, altura(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();
    const papel = new T3.Mesh(geo, new T3.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 }));
    papel.receiveShadow = papel.castShadow = !celular;
    cena.add(papel);

    // luzes: um resto de céu, a lua baixa (que faz o relevo aparecer) e a lamparina
    const CEU = 0.34, LUA = 0.85;
    const ceu = new T3.HemisphereLight(0x9c8c70, 0x0b0a09, CEU); cena.add(ceu);
    const lua = new T3.DirectionalLight(0xcfc8ba, LUA);
    lua.position.set(-55, 38, -42);
    if (!celular) {
      lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048);
      const sc = lua.shadow.camera; sc.left = -78; sc.right = 78; sc.top = 78; sc.bottom = -78; sc.near = 1; sc.far = 220;
      lua.shadow.bias = -0.0006; lua.shadow.normalBias = 0.04;
    }
    cena.add(lua); cena.add(lua.target);
    const lamp = new T3.PointLight(0xffb060, 0, 30, 1.25); cena.add(lamp);

    // a cinza que cai do céu limpo: poucos flocos, só perto do que se olha
    const N = celular ? 150 : 480;
    const flocos = new Float32Array(N * 3), ritmo = new Float32Array(N);
    const CX = 40, CY = 18, CZ = 40;
    for (let i = 0; i < N; i++) { flocos[i * 3] = (Math.random() - 0.5) * CX; flocos[i * 3 + 1] = Math.random() * CY; flocos[i * 3 + 2] = (Math.random() - 0.5) * CZ; ritmo[i] = 0.6 + Math.random() * 0.8; }
    const gCinza = new T3.BufferGeometry(); gCinza.setAttribute("position", new T3.BufferAttribute(flocos, 3));
    const disco = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new T3.CanvasTexture(c); })();
    const mCinza = new T3.PointsMaterial({ color: 0xc9bba0, size: celular ? 0.17 : 0.13, map: disco, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true });
    const cinza = new T3.Points(gCinza, mCinza); cinza.frustumCulled = false; cena.add(cinza);

    // ---------- os lugares: os mesmos pontos dos pinos do HTML ----------
    const pinos = [...document.querySelectorAll(".mapa-nav .pino")];
    const lugares = pinos.map((li) => {
      const cs = getComputedStyle(li);
      const u = parseFloat(cs.getPropertyValue("--x")) / 100, v = parseFloat(cs.getPropertyValue("--y")) / 100;
      const p = noPapel(u, v); p.y = altura(p.x, p.z);
      return p;
    });
    const centro = (i) => lugares[i] ? lugares[i].clone() : new T3.Vector3();

    // ---------- poses: para onde a câmera olha (alvo), de que distância, altura e lado ----------
    const pose = (o) => ({ alvo: o.alvo, dist: o.dist, alt: o.alt, az: o.az || 0, luz: o.luz ?? 1, cinza: o.cinza ?? 0.3, nevoa: o.nevoa ?? 0.004, lamp: o.lamp ?? 1, raio: o.raio ?? 1, atrai: o.atrai || 0, dx: o.dx || 0, dy: o.dy || 0 });
    const P = (i, o = {}) => pose({ alvo: centro(i), dist: 24, alt: 36, az: (i - 3) * 7, dy: 0.2, ...o });
    const ABERTURA = () => pose({ alvo: new T3.Vector3(-3, 3, -31), dist: celular ? 40 : 30, alt: 13, az: -10, luz: 0.9, cinza: 0.55, nevoa: 0.016, dx: celular ? 0 : 0.17, dy: celular ? 0.16 : 0 });
    const GERAL = () => pose({ alvo: new T3.Vector3(0, 0, celular ? -6 : -4), dist: celular ? 190 : 118, alt: celular ? 64 : 52, luz: 1, cinza: 0.15, nevoa: 0.0018, dx: cartaoLado() });
    const SERTAO = () => pose({ alvo: noPapel(0.36, 0.42), dist: 58, alt: 42, az: 8, cinza: 0.45, dy: 0.2 });
    const ALTO = () => pose({ alvo: new T3.Vector3(0, 0, -6), dist: 140, alt: 70, luz: 0.8, cinza: 0.2, nevoa: 0.002, lamp: 0.5, dy: 0.2 });
    const FINAL = () => pose({ alvo: new T3.Vector3(0, 0, -2), dist: celular ? 230 : 150, alt: 58, az: 0, luz: 1, cinza: 0.1, nevoa: 0.0015, lamp: 0.45, dy: 0.24 });
    const lado = matchMedia("(min-width: 1180px)");
    function cartaoLado() { const c = document.querySelector(".mapa-card"); return lado.matches && c && !c.hidden ? -(c.offsetWidth + 22) / 2 / innerWidth : 0; }

    // As paradas, na ordem da página. Cada uma tem um elemento, uma pose e, quando é um lugar do mapa, a placa.
    const defs = [
      { sel: ".capa", pose: ABERTURA, chega: 0 },
      { sel: "#mapa .mapa-palco", pose: GERAL, chega: 0, mapa: true, vooDesde: 0.08 },
      { sel: "#artigo", pose: () => P(0), placa: 0 },
      { sel: "#mundo", pose: () => P(1, { cinza: 1, alt: 30 }), placa: 1 },
      { sel: "#real", pose: () => P(2), placa: 2 },
      { sel: "#encomendas", pose: SERTAO },
      { sel: "#lendas", pose: () => P(3, { alt: 30 }), placa: 3 },
      { sel: "#situacao", pose: ALTO },
      { sel: "#noite", pose: () => P(4, { alt: 20, dist: 22, luz: 0.06, cinza: 0.9, atrai: 1, lamp: 0.55, raio: 0.45, nevoa: 0.014 }), placa: 4 },
      { sel: "#livro", pose: () => P(5, { alt: 30 }), placa: 5 },
      { sel: "#faq", pose: () => P(6), placa: 6 },
      { sel: ".convite", pose: FINAL },
    ];
    let paradas = [];
    function medirParadas() {
      const vh = innerHeight;
      paradas = defs.map((d) => ({ ...d, el: document.querySelector(d.sel) })).filter((d) => d.el);
      paradas.forEach((d) => {
        // um elemento grudado (sticky) muda de lugar com a rolagem; o pai dele, não
        const r = (getComputedStyle(d.el).position === "sticky" ? d.el.parentElement : d.el).getBoundingClientRect();
        d.topo = r.top + scrollY; d.fim = r.bottom + scrollY;
        d.janela = parseFloat(getComputedStyle(d.el).marginTop) || 0; // o vão acima do elemento, por onde se vê a cena
        d.A = d.chega === 0 ? Math.max(0, d.topo) : d.topo - 0.55 * vh; // chegada completa
        if (d.sel === ".capa") d.A = 0;
      });
      for (let k = 0; k < paradas.length; k++) {
        const d = paradas[k], prox = paradas[k + 1];
        const voo = prox ? lim(prox.janela + 0.35 * vh, 0.45 * vh, 1.3 * vh) : 0;
        d.D = !prox ? Infinity : prox.vooDesde != null ? Math.min(prox.A, d.A + prox.vooDesde * vh) : Math.max(d.A, prox.A - voo); // começa a partir
      }
    }

    // ---------- estado e interpolação ----------
    const atual = { alvo: new T3.Vector3(), dist: 100, alt: 50, az: 0, luz: 1, cinza: 0, nevoa: 0.004, lamp: 1, raio: 1, atrai: 0, dx: 0, dy: 0 };
    let foco = -1, focoT = 0, focoDir = 0, focoIni = 0, focoT0 = 0; // lugar escolhido no mapa: voa em 1,4 s, volta em 1,1 s
    let paradaAtual = 0, tVoo = 0, placaK = -1;
    function poseDaRolagem() {
      const s = scrollY;
      let k = 0;
      while (k < paradas.length - 1 && s >= paradas[k].D) k++;
      // k é a primeira parada cuja partida ainda não chegou; se s < A_k, estamos voando de k-1 para k
      const d = paradas[k];
      if (!d) return { p: ABERTURA(), k: 0, t: 1 };
      if (k > 0 && s < d.A) {
        const a = paradas[k - 1], t = liso(lim((s - a.D) / Math.max(1, d.A - a.D), 0, 1));
        return { p: entre(a.pose(), d.pose(), t), k, t };
      }
      return { p: d.pose(), k, t: 1 };
    }
    function entre(a, b, t) {
      const dAlvo = a.alvo.distanceTo(b.alvo);
      let daz = b.az - a.az; if (daz > 180) daz -= 360; if (daz < -180) daz += 360;
      return {
        alvo: a.alvo.clone().lerp(b.alvo, t), dist: mix(a.dist, b.dist, t) + Math.sin(Math.PI * t) * dAlvo * 0.45,
        alt: mix(a.alt, b.alt, t) + Math.sin(Math.PI * t) * Math.min(14, dAlvo * 0.3), az: a.az + daz * t,
        luz: mix(a.luz, b.luz, t), cinza: mix(a.cinza, b.cinza, t), nevoa: mix(a.nevoa, b.nevoa, t), lamp: mix(a.lamp, b.lamp, t), raio: mix(a.raio, b.raio, t),
        atrai: mix(a.atrai, b.atrai, t), dx: mix(a.dx, b.dx, t), dy: mix(a.dy, b.dy, t),
      };
    }

    // ---------- a lamparina segue o cursor sobre o papel (computador) ----------
    const ray = new T3.Raycaster(), ptr = new T3.Vector2(), plano = new T3.Plane(new T3.Vector3(0, 1, 0), -1.2), hit = new T3.Vector3();
    const lampAlvo = new T3.Vector3(), lampPos = new T3.Vector3(0, 6, 0);
    let ponteiro = null; // {x, y} em px quando o cursor está sobre uma janela da cena
    const fino = matchMedia("(pointer: fine)").matches;
    if (fino) {
      addEventListener("pointermove", (e) => { ponteiro = { x: e.clientX, y: e.clientY }; acordar(); }, { passive: true });
      document.addEventListener("pointerleave", () => { ponteiro = null; });
    }

    // ---------- placa do lugar e crédito da cena ----------
    const placa = document.createElement("div"); placa.className = "placa"; placa.setAttribute("aria-hidden", "true");
    const credito = document.createElement("p"); credito.className = "cena-credito"; credito.setAttribute("aria-hidden", "true"); credito.textContent = T.creditoCena;
    document.body.append(placa, credito);
    function mostrarPlaca(i) {
      if (i === placaK) return; placaK = i;
      if (i < 0) { placa.classList.remove("viva"); return; }
      const li = pinos[i];
      placa.innerHTML = `<span class="placa-selo">${T.real}</span><span class="placa-nome">${li.dataset.lugar}</span><span class="placa-mapa">${T.noMapa} <i>${T.aq[0]}${li.dataset.noMapa}${T.aq[1]}</i></span>`;
      placa.classList.add("viva");
    }

    // ---------- os pinos do HTML, sobre a cena ----------
    const palcoMapa = document.querySelector("#mapa .mapa-palco");
    const proj = new T3.Vector3();
    // Os pinos seguem o lugar na tela. Quando o lugar sai da área livre (a câmera chegou perto de outro lugar),
    // o pino fica na borda, do lado em que o lugar está: continua à vista e clicável, como na página sem 3D.
    const cabMapa = document.querySelector("#mapa .mapa-cab"), legMapa = document.querySelector("#mapa .legenda-mapa");
    function posicionarPinos() {
      if (!palcoMapa) return;
      const r = palcoMapa.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      // (w e h são o tamanho do canvas, que no celular é a tela inteira, maior que innerHeight com a barra do navegador)
      // a área livre, em px do palco: sem o que cobre o mapa (cabeçalho, legenda, card) e dentro da janela
      let aEsq = 0, aTopo = Math.max(0, -r.top), aDir = r.width, aBase = Math.min(r.height, innerHeight - r.top);
      const cobre = (el) => el && !el.hidden && el.getBoundingClientRect();
      const c = cobre(cabMapa); if (c && c.bottom > r.top) aTopo = Math.max(aTopo, c.bottom - r.top);
      const l = cobre(legMapa); if (l && l.top < r.bottom) aBase = Math.min(aBase, l.top - r.top);
      const k = cobre(document.querySelector(".mapa-card"));
      if (k && k.width) { if (lado.matches) aDir = Math.min(aDir, k.left - r.left); else if (k.top < r.bottom) aBase = Math.min(aBase, k.top - r.top); }
      const mx = celular ? 26 : 84, my = celular ? 26 : 28;
      const x0 = aEsq + mx, x1 = aDir - mx, y0 = aTopo + my, y1 = aBase - my, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const cabe = x1 > x0 && y1 > y0, borda = [];
      pinos.forEach((li, i) => {
        proj.copy(lugares[i]); proj.y += 0.15; proj.project(cam);
        let x = (proj.x * 0.5 + 0.5) * w - r.left, y = (-proj.y * 0.5 + 0.5) * h - r.top;
        const atras = proj.z > 1, dentro = !atras && x >= x0 && x <= x1 && y >= y0 && y <= y1;
        if (cabe && !dentro) {
          let vx = x - cx, vy = y - cy; if (atras) { vx = -vx; vy = -vy; }
          const s = Math.min(vx ? (x1 - cx) / Math.abs(vx) : 1e9, vy ? (y1 - cy) / Math.abs(vy) : 1e9);
          borda.push({ li, x: cx + vx * s, y: cy + vy * s });
        } else { li.style.left = x.toFixed(1) + "px"; li.style.top = y.toFixed(1) + "px"; }
        li.classList.toggle("pino-borda", cabe && !dentro);
        li.classList.toggle("pino-fora", !cabe);
      });
      // na borda, um pino não cobre o outro: em ordem ao longo do contorno, cada um anda até caber
      if (borda.length > 1) {
        const W = x1 - x0, H = y1 - y0, P = 2 * (W + H), md = (t) => ((t % P) + P) % P;
        const paraT = (x, y) => { const d = [Math.abs(y - y0), Math.abs(x - x1), Math.abs(y - y1), Math.abs(x - x0)], e = d.indexOf(Math.min(...d)); return [x - x0, W + y - y0, W + H + x1 - x, 2 * W + H + y1 - y][e]; };
        const deT = (t) => { t = md(t); return t < W ? [x0 + t, y0] : t < W + H ? [x1, y0 + t - W] : t < 2 * W + H ? [x1 - (t - W - H), y1] : [x0, y1 - (t - 2 * W - H)]; };
        const deitado = (t) => { t = md(t); return t < W || (t >= W + H && t < 2 * W + H); };
        borda.forEach((b) => { b.t = paraT(b.x, b.y); const tam = tamanhoRotulo(b.li); b.lw = tam[0]; b.lh = tam[1]; });
        borda.sort((p, q) => p.t - q.t);
        // (numa quina, a distância pelo contorno engana: os dois lados somam, e os rótulos ainda se tocam; por isso
        // o pino segue andando até as duas caixas ficarem separadas de verdade)
        const soltos = (a, b) => { const [ax, ay] = deT(a.t), [bx, by] = deT(b.t); return Math.abs(bx - ax) >= (a.lw + b.lw) / 2 + 8 || Math.abs(by - ay) >= (a.lh + b.lh) / 2 + 8; };
        for (let j = 1; j < borda.length; j++) {
          const a = borda[j - 1], b = borda[j]; const g = (deitado(b.t) ? (a.lw + b.lw) / 2 : (a.lh + b.lh) / 2) + 8;
          if (b.t < a.t + g) b.t = a.t + g;
          for (let n = 0; n < 150 && !soltos(a, b); n++) b.t += 4;
        }
        borda.forEach((b) => { [b.x, b.y] = deT(b.t); });
      }
      borda.forEach((b) => { b.li.style.left = b.x.toFixed(1) + "px"; b.li.style.top = b.y.toFixed(1) + "px"; });
    }
    let tamanhos = new WeakMap();
    function tamanhoRotulo(li) { let t = tamanhos.get(li); if (!t) { const a = li.querySelector("a"); t = [a.offsetWidth || 44, a.offsetHeight || 44]; if (a.offsetWidth) tamanhos.set(li, t); } return t; }

    // ---------- medida e cobertura ----------
    let w = 1, h = 1;
    function medir() {
      w = palco.clientWidth || innerWidth; h = palco.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h; cam.fov = w < h ? 52 : 40; cam.updateProjectionMatrix();
      medirParadas(); tamanhos = new WeakMap(); acordar();
    }
    new ResizeObserver(medir).observe(palco);
    new ResizeObserver(() => { medirParadas(); acordar(); }).observe(document.body);
    let coberto = false;
    const VAZIO = "main, .capa, .mapa, .mapa-mesa, .mapa-palco, .papel, .noite, .leitura, div.wrap:not(.opaco)";
    function checarCobertura() {
      const pts = [[0.5, 0.12], [0.5, 0.5], [0.5, 0.88], [0.04, 0.5], [0.96, 0.5]];
      coberto = pts.every(([fx, fy]) => { const el = document.elementFromPoint(fx * innerWidth, fy * innerHeight); return el && el.closest(".opaco"); });
      // o crédito da cena só aparece onde não cobre nenhum texto: cada ponto da caixa dele tem de cair no vazio
      let livre = !coberto && !!credito;
      if (livre) {
        const r = credito.getBoundingClientRect();
        for (const [fx, fy] of [[0.02, 0.1], [0.5, 0.1], [0.98, 0.1], [0.02, 0.9], [0.5, 0.9], [0.98, 0.9]]) {
          const el = document.elementFromPoint(r.left + fx * r.width, r.top + fy * r.height);
          if (!el || !(el === document.body || el === raiz || el.matches(VAZIO))) { livre = false; break; }
        }
      }
      raiz.classList.toggle("cena-canto", livre);
    }

    // ---------- o laço: só desenha quando a cena aparece ----------
    let rodando = false, ultimo = 0, relogio = 0, primeiro = true, somaDt = 0, aquecido = false, desistiu = false, ultimaCobertura = 0;
    const tempos = [];
    const alvoTmp = new T3.Vector3();
    function quadro(agora) {
      if (!rodando) return;
      const dtReal = Math.min(0.25, (agora - (ultimo || agora)) / 1000), dt = Math.min(0.05, dtReal); ultimo = agora; relogio += dt;
      if (agora - ultimaCobertura > 200) { ultimaCobertura = agora; checarCobertura(); }
      if ((coberto && !primeiro) || document.hidden) { rodando = false; ultimo = 0; return; }

      const { p: alvoPose, k, t } = poseDaRolagem();
      paradaAtual = k; tVoo = t;
      let P0 = alvoPose;
      const naMapa = paradas[k] && paradas[k].mapa && t > 0.98;
      if (focoDir > 0) focoT = Math.min(1, focoT0 + (agora - focoIni) / 1400); else if (focoDir < 0) focoT = Math.max(0, focoT0 - (agora - focoIni) / 1100);
      if (focoDir < 0 && focoT === 0) { focoDir = 0; foco = -1; }
      if (!naMapa && foco >= 0 && focoDir > 0) { focoDir = -1; focoIni = agora; focoT0 = focoT; }
      if (foco >= 0 && focoT > 0) P0 = entre(alvoPose, P(foco, { dx: cartaoLado(), dy: !lado.matches ? 0.2 : 0, cinza: 0.3 }), liso(focoT));
      // suavização: a câmera persegue a pose com amortecimento
      const a = primeiro ? 1 : 1 - Math.exp(-dtReal * 4.2);
      atual.alvo.lerp(P0.alvo, a);
      for (const c of ["dist", "alt", "luz", "cinza", "nevoa", "lamp", "raio", "atrai", "dx", "dy"]) atual[c] += (P0[c] - atual[c]) * a;
      let daz = P0.az - atual.az; if (daz > 180) daz -= 360; if (daz < -180) daz += 360; atual.az += daz * a;
      // um respiro lento na tela de abertura
      const respiro = k === 0 ? Math.sin(relogio / 7) * 3 : 0;
      const al = T3.MathUtils.degToRad(atual.alt), az = T3.MathUtils.degToRad(atual.az + respiro);
      cam.position.set(atual.alvo.x + atual.dist * Math.cos(al) * Math.sin(az), atual.alvo.y + atual.dist * Math.sin(al), atual.alvo.z + atual.dist * Math.cos(al) * Math.cos(az));
      cam.lookAt(atual.alvo);
      if (Math.abs(atual.dx) > 1e-4 || Math.abs(atual.dy) > 1e-4) cam.setViewOffset(w, h, -atual.dx * w, atual.dy * h, w, h); else cam.clearViewOffset();
      cam.updateMatrixWorld();

      // luzes
      lua.intensity = LUA * atual.luz; ceu.intensity = CEU * (0.3 + 0.7 * atual.luz);
      lua.target.position.copy(atual.alvo); lua.position.copy(atual.alvo).add(alvoTmp.set(-55, 38, -42));
      cena.fog.density = atual.nevoa;
      // lamparina: no cursor, se ele estiver sobre a cena; senão, perto do alvo
      let noCursor = false;
      if (ponteiro && (k <= 1)) {
        ptr.set((ponteiro.x / w) * 2 - 1, -(ponteiro.y / h) * 2 + 1); ray.setFromCamera(ptr, cam);
        if (ray.ray.intersectPlane(plano, hit) && Math.abs(hit.x) < LARG / 2 && Math.abs(hit.z) < PROF / 2) { lampAlvo.set(hit.x, altura(hit.x, hit.z) + 2.6 + atual.dist * 0.012, hit.z); noCursor = true; }
      }
      if (!noCursor) lampAlvo.set(atual.alvo.x, atual.alvo.y + 2.8 + atual.dist * 0.012, atual.alvo.z + 1.5);
      lampPos.lerp(lampAlvo, primeiro ? 1 : 1 - Math.exp(-dtReal * 6));
      lamp.position.copy(lampPos);
      lamp.distance = (22 + atual.dist * 0.18) * atual.raio;
      const chama = 1 + Math.sin(relogio * 5.9) * 0.05 + Math.sin(relogio * 18.7) * 0.03;
      lamp.intensity = (26 + atual.dist * 0.55) * atual.lamp * chama;

      // cinza: cai devagar, com vento; na noite, procura a lamparina (os Ofuscados)
      const esc = lim(atual.dist / 30, 0.6, 3.2);
      cinza.position.set(atual.alvo.x, atual.alvo.y - 1, atual.alvo.z); cinza.scale.setScalar(esc);
      mCinza.opacity = 0.62 * atual.cinza;
      if (atual.cinza > 0.02) {
        const lx = (lampPos.x - cinza.position.x) / esc, ly = (lampPos.y - cinza.position.y) / esc, lz = (lampPos.z - cinza.position.z) / esc;
        for (let i = 0; i < N; i++) {
          const j = i * 3; let x = flocos[j], y = flocos[j + 1], z = flocos[j + 2];
          y -= dt * 0.55 * ritmo[i]; x += dt * (0.35 + Math.sin(relogio * 0.7 + i) * 0.25); z += dt * Math.cos(relogio * 0.5 + i * 1.7) * 0.15;
          if (atual.atrai > 0.05) { const ax = lx - x, ay = ly - y, az2 = lz - z, d = Math.hypot(ax, ay, az2) + 0.5; const f = (atual.atrai * dt * 2.2) / d; x += ax * f + az2 * f * 0.6; y += ay * f * 0.7; z += az2 * f - ax * f * 0.6; }
          if (y < 0) { y = CY; x = (Math.random() - 0.5) * CX; z = (Math.random() - 0.5) * CZ; }
          if (x > CX / 2) x -= CX; if (x < -CX / 2) x += CX; if (z > CZ / 2) z -= CZ; if (z < -CZ / 2) z += CZ;
          flocos[j] = x; flocos[j + 1] = y; flocos[j + 2] = z;
        }
        gCinza.attributes.position.needsUpdate = true;
      }

      // placa do lugar: aparece no vão por onde se vê a cena
      const d = paradas[k];
      let pl = -1;
      if (d && d.placa != null) {
        const vaoFim = d.topo - scrollY, vaoIni = vaoFim - d.janela; // o vão, em px da tela
        const visto = (Math.min(innerHeight, vaoFim) - Math.max(0, vaoIni)) / innerHeight;
        if (visto > 0.28 && t > 0.45) { pl = d.placa; placa.style.top = lim(vaoFim - placa.offsetHeight - 22, 16, innerHeight - placa.offsetHeight - 30).toFixed(0) + "px"; }
      }
      mostrarPlaca(pl);
      raiz.classList.toggle("no-mapa", !!(paradas[k] && paradas[k].mapa && t > 0.6));

      renderer.render(cena, cam);
      posicionarPinos();
      if (primeiro) { primeiro = false; raiz.classList.add("mundo-pronto"); try { op.aoFicarPronto && op.aoFicarPronto(); } catch (e) {} } // um erro de fora não para a cena
      // se o aparelho não dá conta, desenha com menos pixels: olha o quadro mediano a cada segundo e meio
      // (a mediana ignora um tranco isolado; o primeiro intervalo, com as texturas subindo, não conta).
      // Se nem com metade dos pixels passa de 15 quadros por segundo, desiste: a página volta a ser a versão sem 3D.
      tempos.push(dtReal); somaDt += dtReal;
      if (somaDt > 1.5 && tempos.length >= 6) {
        tempos.sort((p, q) => p - q);
        const mediano = tempos[tempos.length >> 1];
        tempos.length = 0; somaDt = 0;
        if (aquecido && mediano > 1 / 26 && dpr > 0.55) { dpr = mediano > 1 / 12 ? 0.5 : Math.max(0.5, dpr * 0.75); renderer.setPixelRatio(dpr); medir(); }
        else if (aquecido && mediano > 1 / 15) { desistiu = true; rodando = false; renderer.dispose(); aoFalhar && aoFalhar(new Error("lento demais")); return; }
        aquecido = true;
      }
      requestAnimationFrame(quadro);
    }
    function acordar() { if (!rodando && !desistiu && !document.hidden) { rodando = true; requestAnimationFrame(quadro); } }
    function parar() { rodando = false; }
    addEventListener("scroll", () => { checarCobertura(); acordar(); }, { passive: true });
    document.addEventListener("visibilitychange", acordar);

    medir();
    // compila os shaders antes do primeiro quadro visível
    try { renderer.compile(cena, cam); } catch (e) {}
    acordar();

    const api = {
      focar(i) {
        const agora = performance.now();
        if (i >= 0) { if (foco !== i) focoT = 0; foco = i; focoDir = 1; } else if (foco >= 0) focoDir = -1;
        focoIni = agora; focoT0 = focoT; acordar();
      },
      remedir() { medirParadas(); acordar(); },
      estado: () => ({ parada: paradas[paradaAtual] && paradas[paradaAtual].sel, t: +tVoo.toFixed(3), dpr, rodando, coberto, foco, cam: cam.position.toArray().map((v) => +v.toFixed(1)), alvo: atual.alvo.toArray().map((v) => +v.toFixed(1)), dist: +atual.dist.toFixed(1), luz: +atual.luz.toFixed(2), paradas: paradas.map((d) => [d.sel, Math.round(d.A), Math.round(d.D)]) }),
    };
    window.ARRIBACAO_MUNDO.ativo = api; // para os testes automáticos
    return api;
  }
  window.ARRIBACAO_MUNDO = { iniciar };
})();
