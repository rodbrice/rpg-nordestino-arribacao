// Sertão de Cinzas · o mundo em 3D (three.js r187, licença MIT, nesta pasta). Carregado sob demanda por script.js.
// O mapa manuscrito de 1800 (Mariano Gregório do Amaral, domínio público) assentado sobre o relevo real do Ceará
// (Copernicus GLO-90), à noite, sob a lua e uma lamparina. A câmera só se move quando alguém escolhe um lugar (um nome
// sobre o mapa, o roteiro ou o card): ela voa direto, rente ao relevo, e a rolagem só rola a página. Atrás da leitura,
// a cena fica parada. Perto de um lugar, a povoação sobe do papel em miniatura (vilas.js e os
// arquivos de cada vila, feitos à mão a partir de fotos e documentos reais, carregados só quando a câmera chega
// perto); ao se afastar, ela recolhe. Rios e caminhos são os que o mapa de 1800 desenha.
// Nenhum texto da página mora aqui: a cena é apresentação, e sem ela (sem WebGL, com movimento reduzido ou com o
// 3D desligado) a página mostra tudo. Os nomes sobre a cena são cópias decorativas dos links do roteiro.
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
  const suave = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const giro = (d) => { d %= 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };

  // As povoações, na ordem dos pinos. sitio: onde a vila assenta, em unidades a partir do pino do mapa (o desenho de
  // 1800 erra uns 18 km, e o relevo encaixado nele às vezes põe a vila em cima da serra; a vila vai para o pé dela).
  // vila: o arquivo de assets/mundo/ com a maquete (null enquanto não houver). az: de que lado a câmera olha a vila.
  // raio: o chão da vila é aplanado nesse raio, como a base de uma maquete (o relevo em volta continua o real).
  const LUGARES = [
    { id: "jardim", sitio: [3.9, -3.7], vila: "vila-jardim", az: -105, raio: 2.4 },
    { id: "crato", sitio: [-5.4, 1.2], vila: "vila-crato", az: 0, raio: 3.0 },
    { id: "ico", sitio: [-2.4, 0.5], vila: "vila-ico", az: -18, raio: 3.4 },
    { id: "inhamuns", sitio: [0.5, -1.2], vila: "vila-inhamuns", az: 10, raio: 3.0 },
    { id: "jaguaribe", sitio: [0.82, 0.52], vila: "vila-jaguaribe", az: 46, raio: 3.0 },
    { id: "uruburetama", sitio: [-0.91, 1.71], vila: "vila-uruburetama", az: 180, raio: 2.6 },
    { id: "riacho-do-sangue", sitio: [0.82, -1.66], vila: "vila-riacho-do-sangue", az: -10, raio: 2.8 },
  ];

  // ---------- dados locais ----------
  // Por http(s), os arquivos binários (o mapa é o mesmo JPEG da página, que o navegador já pode ter guardado).
  // Aberta do disco (file://), o navegador não deixa o WebGL usar imagens locais: aí vêm os mesmos dados em .js.
  function carregarScript(src) {
    return new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
  }
  const porRede = /^https?:$/.test(location.protocol);
  async function dado(base, nome, arquivo) {
    if (porRede && arquivo) {
      try { const r = await fetch(base + arquivo); if (r.ok) return await r.blob(); } catch (e) { /* cai no .js */ }
    }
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
    const [rBlob, mBlob] = await Promise.all([
      dado(base, celular ? "relevo-256" : "relevo-512", celular ? "assets/mundo/relevo-256.png" : "assets/mundo/relevo-512.png"),
      dado(base, celular ? "mapa-1024" : "mapa-1800", celular ? "assets/mundo/mapa-1024.jpg" : "assets/img/mapa-ceara-1800.jpg"),
      carregarScript(base + "assets/mundo/caminhos.js").catch(() => {}),
    ]);
    const R = await lerRelevo(rBlob);
    const bmpMapa = await createImageBitmap(mBlob, { imageOrientation: "flipY" });

    // altitude (em unidades da cena) num ponto do papel
    const altM = (u, v) => {
      const x = lim(u * R.w - 0.5, 0, R.w - 1), y = lim(v * R.h - 0.5, 0, R.h - 1);
      const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(R.w - 1, x0 + 1), y1 = Math.min(R.h - 1, y0 + 1), fx = x - x0, fy = y - y0, m = R.m, w = R.w;
      return (m[y0 * w + x0] * (1 - fx) + m[y0 * w + x1] * fx) * (1 - fy) + (m[y1 * w + x0] * (1 - fx) + m[y1 * w + x1] * fx) * fy;
    };
    const alturaReal = (x, z) => altM(x / LARG + 0.5, z / PROF + 0.5) * ESC;
    const noPapel = (u, v) => new T3.Vector3((u - 0.5) * LARG, 0, (v - 0.5) * PROF);
    // os patamares das vilas: no raio da vila, o chão fica na altura média do lugar; em volta, volta ao relevo real
    const patamares = [];
    {
      const pinosCss = [...document.querySelectorAll(".mapa-nav .pino")];
      LUGARES.forEach((L, i) => {
        if (!L.vila || !L.raio || !pinosCss[i]) return;
        const cs = getComputedStyle(pinosCss[i]);
        const p = noPapel(parseFloat(cs.getPropertyValue("--x")) / 100, parseFloat(cs.getPropertyValue("--y")) / 100);
        const x = p.x + L.sitio[0], z = p.z + L.sitio[1];
        let soma = 0, n = 0;
        for (let a = -L.raio; a <= L.raio; a += 0.25) for (let b = -L.raio; b <= L.raio; b += 0.25) if (a * a + b * b <= L.raio * L.raio) { soma += alturaReal(x + a, z + b); n++; }
        patamares.push({ x, z, r: L.raio, R: L.raio + 1.6, h: soma / n });
      });
    }
    const altura = (x, z) => {
      let y = alturaReal(x, z);
      for (const p of patamares) {
        const d = Math.hypot(x - p.x, z - p.z); if (d >= p.R) continue;
        y = mix(p.h, y, suave(p.r, p.R, d));
      }
      return y;
    };

    // ---------- palco ----------
    const palco = document.createElement("div"); palco.className = "mundo"; palco.setAttribute("aria-hidden", "true");
    let renderer;
    try {
      renderer = new T3.WebGLRenderer({ antialias: !celular, powerPreference: "high-performance" });
    } catch (e) { aoFalhar && aoFalhar(e); return null; }
    let dpr = Math.min(devicePixelRatio || 1, celular ? 1.5 : 2);
    let semDesfoque = false;
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = T3.SRGBColorSpace;
    renderer.shadowMap.enabled = !celular; renderer.shadowMap.type = T3.PCFShadowMap;
    palco.appendChild(renderer.domElement);
    document.body.prepend(palco);
    renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); parar(); aoFalhar && aoFalhar(new Error("contexto perdido")); });

    const cena = new T3.Scene(); cena.background = new T3.Color(NOITE);
    cena.fog = new T3.FogExp2(NOITE, 0.004);
    const cam = new T3.PerspectiveCamera(40, 1, 0.2, 600);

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
    const LUA_DIR = new T3.Vector3(-55, 38, -42);
    // de perto, a lua vem mais da frente e da esquerda: o relevo ainda ganha sombra, e as fachadas das vilas recebem luz
    const LUA_PERTO = new T3.Vector3(-48, 44, 34), luaDir = new T3.Vector3();
    lua.position.copy(LUA_DIR);
    if (!celular) { lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048); lua.shadow.camera.near = 1; lua.shadow.camera.far = 220; }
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

    // ---------- rios e caminhos do mapa de 1800 (assets/mundo/caminhos.js), em fitas sobre o relevo ----------
    // Os pontos estão em pixels do mapa de 1800 x 1810, traçados sobre o desenho de Mariano Gregório do Amaral.
    const fitas = [];
    function fita(pts, largura, material, elev, cortes) {
      // reamostra a cada ~0.12 unidade e assenta cada ponto no relevo
      const P = pts.map(([px, py]) => noPapel(px / 1800, py / 1810));
      const todas = [];
      for (let k = 0; k < P.length - 1; k++) {
        const a = P[k], b = P[k + 1], n = Math.max(1, Math.ceil(a.distanceTo(b) / 0.12));
        for (let j = 0; j < n; j++) todas.push(a.clone().lerp(b, j / n));
      }
      todas.push(P[P.length - 1].clone());
      // a estrada some no chão das vilas (as ruas da maquete continuam o caminho) e volta do outro lado
      if (cortes) {
        let run = [];
        for (const p of todas) {
          if (cortes.some((c) => Math.hypot(p.x - c.x, p.z - c.z) < c.r * 0.92)) { if (run.length) fitaParte(run, largura, material, elev); run = []; }
          else run.push(p);
        }
        if (run.length) fitaParte(run, largura, material, elev);
      } else fitaParte(todas, largura, material, elev);
    }
    function fitaParte(amostras, largura, material, elev) {
      const L = amostras.length; if (L < 2) return;
      const vs = new Float32Array(L * 2 * 3), uv = new Float32Array(L * 2 * 2), idx = [];
      let s = 0;
      for (let k = 0; k < L; k++) {
        const p = amostras[k], q = amostras[Math.min(L - 1, k + 1)], o = amostras[Math.max(0, k - 1)];
        let tx = q.x - o.x, tz = q.z - o.z; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
        // a largura afina nas pontas (nascente e foz)
        const w = (typeof largura === "function" ? largura(k / (L - 1)) : largura) / 2;
        for (let lado = 0; lado < 2; lado++) {
          const sgn = lado ? 1 : -1, x = p.x - tz * w * sgn, z = p.z + tx * w * sgn;
          vs.set([x, altura(x, z) + elev, z], (k * 2 + lado) * 3); uv.set([lado, s], (k * 2 + lado) * 2);
        }
        if (k) s += amostras[k].distanceTo(amostras[k - 1]);
        if (k < L - 1) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      }
      const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.BufferAttribute(vs, 3)); g.setAttribute("uv", new T3.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new T3.Mesh(g, material); m.receiveShadow = !celular; m.renderOrder = 1; cena.add(m); fitas.push(m);
    }
    const mRio = new T3.MeshStandardMaterial({ color: 0x3b565c, roughness: 0.28, metalness: 0.05, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mLeito = new T3.MeshStandardMaterial({ color: 0xcdb487, roughness: 1, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const mEstrada = new T3.MeshStandardMaterial({ color: 0xd2b98c, roughness: 1, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const C = window.ARRIBACAO_CAMINHOS;
    if (C) {
      for (const r of C.rios || []) {
        const w0 = r.largura || 0.26;
        // o leito de areia, que afina rio acima; a água só onde o mapa diz que ela corre no verão
        if (!r.soAgua) fita(r.pontos, (t) => w0 * (0.55 + 0.45 * t), mLeito, 0.02);
        if (r.agua) fita(r.pontos, (t) => w0 * (r.soAgua ? 0.55 - 0.35 * t : 0.22 + 0.33 * t), mRio, 0.03);
      }
      for (const e of C.estradas || []) fita(e.pontos, e.largura || 0.085, mEstrada, 0.035, patamares);
    }

    // ---------- os lugares: os mesmos pontos dos pinos do HTML ----------
    const pinos = [...document.querySelectorAll(".mapa-nav .pino")];
    const marcos = pinos.map((li) => {
      const cs = getComputedStyle(li);
      const u = parseFloat(cs.getPropertyValue("--x")) / 100, v = parseFloat(cs.getPropertyValue("--y")) / 100;
      const p = noPapel(u, v); p.y = altura(p.x, p.z);
      return p;
    });
    // onde cada povoação assenta (e para onde a câmera olha)
    const sitios = marcos.map((p, i) => {
      const L = LUGARES[i] || { sitio: [0, 0] }; const s = p.clone(); s.x += L.sitio[0]; s.z += L.sitio[1]; s.y = altura(s.x, s.z); return s;
    });
    const centro = (i) => sitios[i] ? sitios[i].clone() : new T3.Vector3();

    // ---------- as vilas em miniatura, carregadas sob demanda ----------
    // Cada vila tem um "crescer" (0 = rente ao papel, invisível; 1 = de pé). Ele depende de quão perto a câmera está.
    const vilas = LUGARES.map((L) => ({ arquivo: L.vila, estado: L.vila ? "nada" : "sem", obra: null, g: 0, altura: 0 }));
    let pKit = null;
    // Com o mapa na tela, as vilas que faltam são montadas uma a uma nos intervalos livres do navegador, para a
    // montagem não travar um voo depois. Cada vila sai em passos de poucos milésimos (um prédio, um pedaço de chão):
    // inteira, ela custa uns 0,1 s no computador e até meio segundo num celular lento.
    let ociosoPedido = false;
    const ocioso = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 300 }) : (f) => setTimeout(f, 20);
    function adiantarVilas() {
      if (ociosoPedido || vilas.some((v) => v.estado === "carregando")) return;
      const i = vilas.findIndex((v) => v.estado === "nada"); if (i < 0) return;
      ociosoPedido = true;
      (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(() => { ociosoPedido = false; pedirVila(i); }, { timeout: 2000 });
    }
    function pedirVila(i) {
      const v = vilas[i]; if (!v || v.estado !== "nada") return;
      v.estado = "carregando";
      pKit ||= window.ARRIBACAO_KIT ? Promise.resolve() : carregarScript(base + "assets/js/vilas.js");
      pKit.then(() => carregarScript(base + "assets/mundo/" + v.arquivo + ".js"))
        .then(() => new Promise((pronta, falhou) => {
          const def = (window.ARRIBACAO_VILAS || {})[LUGARES[i].id];
          if (!def) throw new Error("vila sem dados");
          const passos = window.ARRIBACAO_KIT(T3).montarPassos(def, { centro: sitios[i], altura, sombras: !celular, giro: LUGARES[i].az || 0 });
          const passo = (prazo) => {
            try {
              const livre = prazo && !prazo.didTimeout ? prazo.timeRemaining() - 1 : 6, fim = performance.now() + lim(livre, 3, 10);
              let r; do r = passos.next(); while (!r.done && performance.now() < fim);
              if (r.done) pronta(r.value); else ocioso(passo);
            } catch (e) { falhou(e); }
          };
          ocioso(passo);
        }))
        .then((obra) => {
          v.obra = obra; v.altura = obra.altura;
          cena.add(v.obra.grupo); v.estado = "pronta";
          // os shaders da vila compilam agora, fora do caminho (senão o primeiro quadro em que ela aparece trava, no
          // meio da chegada); depois, dois quadros com ela "visível" e rente ao chão aquecem a sombra e os buffers
          const gr = v.obra.grupo; gr.visible = true;
          const compilado = renderer.compileAsync ? renderer.compileAsync(cena, cam) : Promise.resolve(renderer.compile(cena, cam));
          gr.visible = false;
          compilado.catch(() => {}).then(() => { v.aquecer = 2; if (i === foco) recalcular(); acordar(); });
          acordar();
        })
        .catch(() => { v.estado = "erro"; });
    }

    // ---------- poses: para onde a câmera olha (alvo), de que distância, altura e lado ----------
    // A câmera não tem caminho de rolagem: ela fica na pose de saída (os sete lugares enquadrados na parte livre do
    // palco) até alguém escolher um lugar, e volta a ela quando o lugar é fechado. As poses dependem só do desenho do
    // palco (onde ficam a folha do título, o pé e o card, com o palco alinhado no alto da tela), nunca da rolagem.
    const pose = (o) => ({ alvo: o.alvo, dist: o.dist, alt: o.alt, az: o.az || 0, luz: o.luz ?? 1, cinza: o.cinza ?? 0.3, nevoa: o.nevoa ?? 0.004, lamp: o.lamp ?? 1, raio: o.raio ?? 1, atrai: o.atrai || 0, dx: o.dx || 0, dy: o.dy || 0 });
    const P = (i, o = {}) => pose({ alvo: centro(i).add(new T3.Vector3(0, 0.25, 0)), dist: 16, alt: 34, az: (LUGARES[i] && LUGARES[i].az != null) ? LUGARES[i].az : 0, ...o });
    const lado = matchMedia("(min-width: 1180px)");
    // uma câmera de rascunho, para saber onde cada ponto cai na tela numa pose antes de a câmera ir para lá
    const cam2 = new T3.PerspectiveCamera(40, 1, 0.2, 600);
    function colocar(c, p) {
      const al = T3.MathUtils.degToRad(p.alt), az = T3.MathUtils.degToRad(p.az);
      c.position.set(p.alvo.x + p.dist * Math.cos(al) * Math.sin(az), p.alvo.y + p.dist * Math.sin(al), p.alvo.z + p.dist * Math.cos(al) * Math.cos(az));
      c.lookAt(p.alvo);
      if (Math.abs(p.dx) > 1e-4 || Math.abs(p.dy) > 1e-4) c.setViewOffset(w, h, -p.dx * w, p.dy * h, w, h); else c.clearViewOffset();
      c.updateMatrixWorld();
    }
    const naTela = (v, c, alvo) => { proj.copy(v).project(c); alvo.x = (proj.x * 0.5 + 0.5) * w; alvo.y = (-proj.y * 0.5 + 0.5) * h; return alvo; };
    // a parte livre do palco, em px da tela com o palco alinhado no alto dela: sem o cabeçalho e a folha do título (no
    // computador), o título do mapa (na tela estreita), o pé com o roteiro e, se pedido, o card
    const elCab = document.querySelector(".site-header"), elTitulo = document.querySelector(".capa-texto");
    const elCard = () => document.querySelector(".mapa-card");
    function areaLivre(comCard) {
      const Pr = palcoMapa.getBoundingClientRect();
      const rel = (q) => ({ l: q.left - Pr.left, t: q.top - Pr.top, r: q.right - Pr.left, b: q.bottom - Pr.top });
      const R = { x0: 0, y0: 0, x1: w, y1: Math.min(h, Pr.height) };
      if (lado.matches) {
        if (elCab) R.y0 = Math.max(R.y0, rel(elCab.getBoundingClientRect()).b);
        if (elTitulo) R.x0 = Math.max(R.x0, rel(elTitulo.getBoundingClientRect()).r);
        if (cabMapa) R.y1 = Math.min(R.y1, rel(cabMapa.getBoundingClientRect()).t);
      } else if (cabMapa) {
        for (const e of cabMapa.children) { faixa.selectNodeContents(e); R.y0 = Math.max(R.y0, rel(faixa.getBoundingClientRect()).b); }
      }
      if (navMapa) R.y1 = Math.min(R.y1, rel(navMapa.getBoundingClientRect()).t);
      const k = comCard && elCard();
      if (k && !k.hidden && k.getClientRects().length) { const q = rel(k.getBoundingClientRect()); if (lado.matches) R.x1 = Math.min(R.x1, q.l); else R.y1 = Math.min(R.y1, q.t); }
      return R;
    }
    // a pose de saída: os sete lugares, com folga e com lugar para os nomes acima deles, no meio da parte livre
    const pA = new T3.Vector3(), pB = new T3.Vector3(), q1 = { x: 0, y: 0 };
    function INICIO() {
      const R = areaLivre(false);
      const xs = sitios.map((s) => s.x), zs = sitios.map((s) => s.z);
      const p = pose({ alvo: new T3.Vector3((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2), dist: 80, alt: celular ? 58 : 50, az: 0, luz: 1, cinza: 0.15, nevoa: 0.0018 });
      const M = Math.max(celular ? 26 : 44, 0.06 * (R.x1 - R.x0)), NOME = celular ? 58 : 66;
      const caixa = () => {
        colocar(cam2, p); let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
        for (const s of sitios) { naTela(s, cam2, q1); a = Math.min(a, q1.x); b = Math.max(b, q1.x); c = Math.min(c, q1.y); d = Math.max(d, q1.y); }
        return { a, b, c: c - NOME, d };
      };
      for (let it = 0; it < 5; it++) {
        const k = caixa(), fw = R.x1 - R.x0 - 2 * M, fh = R.y1 - R.y0 - 2 * M;
        const s = Math.max((k.b - k.a) / Math.max(40, fw), (k.d - k.c) / Math.max(40, fh));
        p.dist = lim(p.dist * s, 40, 320);
      }
      const k = caixa();
      p.dx = ((R.x0 + R.x1) / 2 - (k.a + k.b) / 2) / w;
      p.dy = -((R.y0 + R.y1) / 2 - (k.c + k.d) / 2) / h;
      return p;
    }
    // um lugar aberto: perto, para ver a vila, no meio da parte livre ao lado do card (computador) ou acima dele
    function FOCO(i) {
      const comVila = !!LUGARES[i].vila;
      const o = P(i, { dist: comVila ? (celular ? 13 : 7.4) : (celular ? 14 : 10.5), alt: comVila ? (celular ? 34 : 27) : (celular ? 38 : 31), luz: comVila ? 1.15 : 1, lamp: comVila ? 0.5 : 1 });
      const R = areaLivre(true);
      colocar(cam2, o); naTela(o.alvo, cam2, q1);
      o.dx = ((R.x0 + R.x1) / 2 - q1.x) / w;
      if (lado.matches) { o.dy = -((R.y0 + 0.62 * (R.y1 - R.y0)) - q1.y) / h; return o; }
      return focoEstreito(i, o, R);
    }
    // Na tela estreita, o card é uma folha embaixo e o título do mapa fica em cima. A vila aberta vai para a faixa
    // livre entre os dois, baixa o bastante para o alto da igreja e o nome pendurado nele caberem sob o título; numa
    // faixa curta, a câmera recua um pouco, para tudo caber.
    function focoEstreito(i, o, R) {
      const v = vilas[i], topo = R.y0, base = R.y1, folga = 0.03 * h;
      if (!v || !v.obra || h < 2) { o.dy = -((topo + 0.6 * (base - topo)) - h / 2) / h; return o; }
      const nome = ((rotulos[i] && rotulos[i].h) || 28) + (celular ? 18 : 20) + 16;
      const o0 = { ...o, dx: 0, dy: 0 }; colocar(cam2, o0);
      pA.copy(v.obra.pontoAlto).project(cam2); pB.copy(o.alvo).project(cam2);
      const acima = Math.max(0.06 * h, ((pA.y - pB.y) * h) / 2);
      const k = lim(acima / Math.max(1, base - folga - topo - nome), 1, 1.6);
      o.dist *= k;
      o.dy = 0.5 - lim(topo + nome + acima / k, topo + nome, base - folga) / h;
      return o;
    }

    // ---------- estado e voo ----------
    const atual = { alvo: new T3.Vector3(), dist: 100, alt: 50, az: 0, luz: 1, cinza: 0, nevoa: 0.004, lamp: 1, raio: 1, atrai: 0, dx: 0, dy: 0 };
    const CAMPOS = ["dist", "alt", "luz", "cinza", "nevoa", "lamp", "raio", "atrai", "dx", "dy"];
    const copiaAtual = () => ({ ...atual, alvo: atual.alvo.clone() });
    const semVoo = matchMedia("(prefers-reduced-motion: reduce)");
    let foco = -1; // lugar escolhido no mapa
    let voo = null; // { de: pose de partida, ini, dur }: um voo direto, da câmera onde está até o destino
    let destino = null; // a pose para onde a câmera vai (ou onde está): muda com um clique, nunca com a rolagem
    function recalcular() { if (w > 1 && h > 1) destino = foco >= 0 ? FOCO(foco) : INICIO(); }
    // O caminho entre duas poses é direto: o alvo anda em linha reta sobre o mapa, e distância e altura mudam aos poucos,
    // sem recuar no meio. No voo entre dois lugares, a câmera vira um pouco para o lado para onde vai, e volta; num voo
    // longo (de Jardim à Serra de Uruburetama são uns 240 km no mapa), ela sobe um pouco no meio do caminho, o
    // bastante para o chão não passar correndo, e nunca a ponto de virar o mapa inteiro.
    function entre(a, b, t) {
      const dAlvo = Math.hypot(b.alvo.x - a.alvo.x, b.alvo.z - a.alvo.z);
      let az = a.az + giro(b.az - a.az) * t, sobe = 0;
      if (dAlvo > 6 && Math.abs(a.dist - b.dist) < 12) {
        const rumo = (Math.atan2(-(b.alvo.x - a.alvo.x), -(b.alvo.z - a.alvo.z)) * 180) / Math.PI;
        az += Math.sin(Math.PI * t) * lim(giro(rumo - az) * 0.3, -18, 18);
        sobe = Math.sin(Math.PI * t) * 0.9 * suave(8, 44, dAlvo);
      }
      const r = { alvo: a.alvo.clone().lerp(b.alvo, t), az };
      for (const c of CAMPOS) r[c] = mix(a[c], b[c], t);
      r.dist *= 1 + sobe;
      return r;
    }
    function voar() { voo = { de: copiaAtual(), ini: performance.now(), dur: 0 }; }
    function durVoo(de, para) {
      const d = Math.hypot(para.alvo.x - de.alvo.x, para.alvo.z - de.alvo.z), z = Math.abs(Math.log((para.dist + 1) / (de.dist + 1)));
      return 1000 * lim(0.9 + d * 0.05 + z * 0.55, 1.2, 3.6);
    }

    // ---------- a lamparina segue o cursor sobre o mapa (computador) ----------
    const ray = new T3.Raycaster(), ptr = new T3.Vector2(), plano = new T3.Plane(new T3.Vector3(0, 1, 0), -1.2), hit = new T3.Vector3();
    const lampAlvo = new T3.Vector3(), lampPos = new T3.Vector3(0, 6, 0);
    let ponteiro = null; // {x, y} em px quando o cursor está sobre a página
    const fino = matchMedia("(pointer: fine)").matches;
    if (fino) {
      addEventListener("pointermove", (e) => { ponteiro = { x: e.clientX, y: e.clientY }; acordar(); }, { passive: true });
      document.addEventListener("pointerleave", () => { ponteiro = null; });
    }

    // ---------- o crédito do relevo, junto do crédito do mapa ----------
    const legMapa = document.querySelector("#mapa .legenda-mapa");
    if (legMapa && T.relevo && !legMapa.querySelector(".legenda-relevo")) { const sp = document.createElement("span"); sp.className = "legenda-relevo"; sp.textContent = " " + T.relevo; legMapa.appendChild(sp); }

    // ---------- os nomes sobre a cena ----------
    // Cada lugar ganha um nome escrito sobre o mapa, preso ao chão por uma haste, como as bandeirolas de uma maquete.
    // Os nomes são cópias decorativas: o link de verdade de cada lugar é o do roteiro (a lista do HTML), que o teclado
    // e o leitor de tela usam. Um lugar fora da vista, ou atrás de uma folha, não aparece; ele continua no roteiro.
    const palcoMapa = document.querySelector("#mapa .mapa-palco");
    const camada = document.createElement("div"); camada.className = "rotulos"; camada.setAttribute("aria-hidden", "true");
    const fio = document.createElementNS("http://www.w3.org/2000/svg", "svg"); fio.setAttribute("class", "fio"); fio.innerHTML = '<path d=""/>';
    camada.appendChild(fio);
    const rotulos = pinos.map((li, i) => {
      const el = document.createElement("span"); el.className = "rotulo";
      el.innerHTML = `<i class="rotulo-haste"></i><i class="rotulo-marco"></i><span class="rotulo-texto"><span class="rotulo-nome">${li.querySelector(".pino-lugar")?.textContent || li.dataset.lugar}</span></span>`;
      const a = li.querySelector("a");
      el.querySelector(".rotulo-texto").addEventListener("click", (e) => { e.preventDefault(); a && a.click(); });
      el.addEventListener("pointerenter", () => pedirVila(i));
      camada.appendChild(el);
      return { el, li, a, w: 0, h: 0, vis: false, x: 0, y: 0, tent: -1 };
    });
    palcoMapa && palcoMapa.appendChild(camada);
    const proj = new T3.Vector3();
    const cabMapa = document.querySelector("#mapa .mapa-cab"), navMapa = document.querySelector("#mapa .mapa-nav");
    let caixasMedidas = false;
    function medirRotulos() { for (const r of rotulos) { const t = r.el.querySelector(".rotulo-texto"); r.w = t.offsetWidth; r.h = t.offsetHeight; } caixasMedidas = rotulos.every((r) => r.w > 0); if (caixasMedidas && foco >= 0) recalcular(); }
    function ancora(i, alvo) {
      const v = vilas[i]; proj.copy(sitios[i]); proj.y += 0.12;
      if (v && v.g > 0 && v.obra) { proj.lerp(v.obra.pontoAlto, v.g); proj.y += 0.06 * v.g; }
      proj.project(cam); alvo.x = (proj.x * 0.5 + 0.5) * w; alvo.y = (-proj.y * 0.5 + 0.5) * h; alvo.atras = proj.z > 1; return alvo;
    }
    const pt = { x: 0, y: 0, atras: false };
    const faixa = document.createRange();
    const visivel = (el) => (el && !el.hidden && el.getClientRects().length > 0 ? el.getBoundingClientRect() : null);
    function posicionarRotulos() {
      if (!palcoMapa) return;
      if (!naMapa) { if (camada.classList.contains("viva")) camada.classList.remove("viva"); return; }
      camada.classList.add("viva");
      if (!caixasMedidas) medirRotulos();
      const r = palcoMapa.getBoundingClientRect();
      const m = celular ? 10 : 18;
      // a parte do palco que está na tela, menos a margem
      const x0 = m, y0 = Math.max(0, -r.top), x1 = r.width - m, y1 = Math.min(r.height, innerHeight - r.top) - 6;
      // o que cobre a cena: o cabeçalho, a folha do título, as linhas do título do mapa, o roteiro, a legenda e o card
      const obst = [];
      const add = (q, pad = 0) => { if (q && q.width && q.height) obst.push([q.left - r.left - pad, q.top - r.top - pad, q.right - r.left + pad, q.bottom - r.top + pad]); };
      add(visivel(elCab)); add(visivel(elTitulo), 8);
      if (cabMapa) for (const e of cabMapa.children) { faixa.selectNodeContents(e); add(faixa.getBoundingClientRect(), 6); }
      add(visivel(navMapa), 6); add(visivel(legMapa));
      const k = visivel(elCard()); add(k, 12);
      const sob = (x, y) => obst.some((o) => x > o[0] && x < o[2] && y > o[1] && y < o[3]);
      const cruza = (b) => obst.some((o) => b[0] < o[2] && o[0] < b[0] + b[2] && b[1] < o[3] && o[1] < b[1] + b[3]);
      // quem vai primeiro: o lugar aberto, depois os mais perto da câmera
      const ordem = rotulos.map((ro, i) => { ancora(i, pt); ro.x = pt.x - r.left; ro.y = pt.y - r.top; ro.atras = pt.atras; ro.d = cam.position.distanceTo(sitios[i]); return i; })
        .sort((a, b) => (b === foco) - (a === foco) || rotulos[a].d - rotulos[b].d);
      const postos = [];
      const HASTE = celular ? 26 : 34;
      for (const i of ordem) {
        const ro = rotulos[i];
        // pendurado no alto da igreja de uma vila de pé, o nome fica mais perto dela (haste curta)
        const h0 = vilas[i] && vilas[i].g > 0.4 ? (celular ? 18 : 20) : HASTE;
        let ok = false, haste = h0, dx = 0;
        if (!ro.atras && ro.x > x0 && ro.x < x1 && ro.y > y0 + 20 && ro.y < y1 && !sob(ro.x, ro.y)) {
          // tenta a haste curta com o nome centrado, depois o nome de lado (à direita ou à esquerda da haste),
          // e só então hastes mais altas: os nomes não se cobrem, não se empilham e não entram debaixo de uma folha
          const lado = ro.w / 2 - 14;
          // (a posição do quadro anterior vem primeiro, para o nome não pular de um lado para o outro)
          const tents = ro.tent >= 0 ? [ro.tent, 0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
          for (const tent of tents) {
            if (ok) break;
            haste = h0 + Math.floor(tent / 3) * (ro.h + 8); dx = [0, lado, -lado][tent % 3]; ro.tentAgora = tent;
            const bx = [ro.x + dx - ro.w / 2, ro.y - haste - ro.h, ro.w, ro.h];
            if (bx[1] < y0 || bx[0] < x0 - m || bx[0] + bx[2] > x1 + m) continue;
            if (cruza(bx)) continue;
            if (postos.some((p) => bx[0] < p[0] + p[2] + 10 && p[0] < bx[0] + bx[2] + 10 && bx[1] < p[1] + p[3] + 4 && p[1] < bx[1] + bx[3] + 4)) continue;
            postos.push(bx); ok = true;
          }
        }
        ro.tent = ok ? ro.tentAgora : -1;
        const sv = !!(vilas[i] && vilas[i].g > 0.4); if (sv !== ro.sv) { ro.sv = sv; ro.el.classList.toggle("sobre-vila", sv); }
        if (ok) { ro.el.style.transform = `translate3d(${ro.x.toFixed(1)}px,${ro.y.toFixed(1)}px,0)`; ro.el.style.setProperty("--haste", haste + "px"); ro.el.style.setProperty("--dx", dx.toFixed(0) + "px"); }
        if (ok !== ro.vis) { ro.vis = ok; ro.el.classList.toggle("visivel", ok); }
        ro.el.classList.toggle("aberto", i === foco);
      }
      // o fio pontilhado que liga o lugar aberto ao card (computador)
      const ro = foco >= 0 && rotulos[foco];
      let d = "";
      if (ro && ro.vis && k && k.width && lado.matches) {
        const ax = ro.x, ay = ro.y - 4, bx = k.left - r.left - 2, by = Math.max(k.top - r.top + 44, Math.min(k.bottom - r.top - 40, ay - 40));
        const mx = (ax + bx) / 2;
        d = `M${ax.toFixed(1)} ${ay.toFixed(1)} C${mx.toFixed(1)} ${(ay - 60).toFixed(1)} ${mx.toFixed(1)} ${by.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
      }
      fio.firstChild.setAttribute("d", d);
    }

    // ---------- medida, e se o palco está na tela ----------
    let w = 1, h = 1;
    function medir() {
      w = palco.clientWidth || innerWidth; h = palco.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = cam2.aspect = w / h; cam.fov = cam2.fov = w < h ? 52 : 40; cam.updateProjectionMatrix(); cam2.updateProjectionMatrix();
      caixasMedidas = false; recalcular(); acordar();
    }
    new ResizeObserver(medir).observe(palco);
    // o desenho do palco muda (a folha do título, o card que abre ou cresce, o pé): a pose acompanha, sem voo
    const ro2 = new ResizeObserver(() => { recalcular(); acordar(); });
    for (const el of [palcoMapa, elTitulo, navMapa, cabMapa]) if (el) ro2.observe(el);
    new MutationObserver(() => { const k = elCard(); if (k && k !== cardObservado) { cardObservado = k; ro2.observe(k); } }).observe(document.getElementById("mapa") || document.body, { childList: true, subtree: true });
    let cardObservado = null;
    let naMapa = false;
    function olharPalco() {
      const r = palcoMapa ? palcoMapa.getBoundingClientRect() : null;
      const agora = !!r && r.bottom > 40 && r.top < innerHeight - 40;
      if (agora !== naMapa) { naMapa = agora; raiz.classList.toggle("no-mapa", naMapa); acordar(); }
    }

    // ---------- o laço: desenha enquanto o palco está na tela, ou enquanto a câmera ainda anda ----------
    let rodando = false, ultimo = 0, relogio = 0, primeiro = true, somaDt = 0, aquecido = false, desistiu = false;
    const tempos = [];
    const sc = lua.shadow.camera;
    let raioSombra = 0;
    function quadro(agora) {
      if (!rodando) return;
      if (document.hidden) { rodando = false; ultimo = 0; return; }
      const dtReal = Math.min(0.25, (agora - (ultimo || agora)) / 1000), dt = Math.min(0.05, dtReal); ultimo = agora; relogio += dt;
      if (!destino) recalcular();
      let P0 = destino;
      if (voo) {
        if (!voo.dur) voo.dur = durVoo(voo.de, destino);
        const tv = lim((agora - voo.ini) / voo.dur, 0, 1);
        P0 = entre(voo.de, destino, liso(tv));
        if (tv >= 1) voo = null;
      }
      // suavização: a câmera persegue a pose com amortecimento (num voo, o próprio caminho já é suave)
      const a = primeiro ? 1 : 1 - Math.exp(-dtReal * (voo ? 9 : 4.2));
      atual.alvo.lerp(P0.alvo, a);
      for (const c of CAMPOS) atual[c] += (P0[c] - atual[c]) * a;
      atual.az += giro(P0.az - atual.az) * a;
      const resto = atual.alvo.distanceTo(P0.alvo) + Math.abs(atual.dist - P0.dist) * 0.2 + Math.abs(atual.alt - P0.alt) * 0.05 + Math.abs(giro(P0.az - atual.az)) * 0.05 + (Math.abs(atual.dx - P0.dx) + Math.abs(atual.dy - P0.dy)) * 20;
      colocar(cam, atual);
      // rente ao relevo, nunca dentro dele: a câmera passa por cima de serra e chapada com folga
      const chao = altura(cam.position.x, cam.position.z) + 1.2 + atual.dist * 0.03;
      if (cam.position.y < chao + 1.5) { const dd = cam.position.y - chao; cam.position.y = chao + (dd + Math.sqrt(dd * dd + 1.2)) / 2; cam.lookAt(atual.alvo); cam.updateMatrixWorld(); }

      // luzes; a sombra da lua cobre só o que se vê, para as casas terem sombra nítida de perto
      lua.intensity = LUA * atual.luz; ceu.intensity = CEU * (0.3 + 0.7 * atual.luz);
      luaDir.copy(LUA_DIR).lerp(LUA_PERTO, 1 - suave(12, 30, atual.dist));
      lua.target.position.copy(atual.alvo); lua.position.copy(atual.alvo).add(luaDir);
      if (lua.castShadow) {
        const rs = lim(atual.dist * 0.8, 7, 78);
        if (Math.abs(rs - raioSombra) > raioSombra * 0.04) {
          raioSombra = rs; sc.left = sc.bottom = -rs; sc.right = sc.top = rs; sc.updateProjectionMatrix();
          lua.shadow.bias = -0.0006 * Math.min(1, rs / 40); lua.shadow.normalBias = 0.0005 * rs + 0.002;
        }
      }
      cena.fog.density = atual.nevoa;
      // lamparina: no cursor, também sobre a folha do título e o card; fora do papel, na beira do papel mais perto dele
      let noCursor = false;
      if (ponteiro && naMapa) {
        ptr.set((ponteiro.x / w) * 2 - 1, -(ponteiro.y / h) * 2 + 1); ray.setFromCamera(ptr, cam);
        if (ray.ray.intersectPlane(plano, hit)) { hit.x = lim(hit.x, -LARG / 2 + 1, LARG / 2 - 1); hit.z = lim(hit.z, -PROF / 2 + 1, PROF / 2 - 1); lampAlvo.set(hit.x, altura(hit.x, hit.z) + 2.6 + atual.dist * 0.012, hit.z); noCursor = true; }
      }
      if (!noCursor) lampAlvo.set(atual.alvo.x, atual.alvo.y + 3.2 + atual.dist * 0.03, atual.alvo.z + 1.5);
      lampPos.lerp(lampAlvo, primeiro ? 1 : 1 - Math.exp(-dtReal * 6));
      lamp.position.copy(lampPos);
      lamp.distance = (22 + atual.dist * 0.18) * atual.raio;
      const chama = 1 + Math.sin(relogio * 5.9) * 0.05 + Math.sin(relogio * 18.7) * 0.03;
      lamp.intensity = (26 + atual.dist * 0.55) * atual.lamp * chama * (0.5 + 0.5 * suave(9, 30, atual.dist));

      // rios e caminhos: aparecem quando a câmera desce (de longe, o próprio desenho do mapa basta)
      const fitaOp = 1 - suave(34, 70, atual.dist);
      mRio.opacity = 0.8 * fitaOp; mLeito.opacity = 0.5 * fitaOp; mEstrada.opacity = 0.8 * fitaOp;
      for (const f of fitas) f.visible = fitaOp > 0.01;

      // as vilas crescem quando a câmera chega perto e olha para elas; recolhem quando ela se afasta
      const zoom = 1 - suave(20, 40, atual.dist);
      let crescendo = false;
      for (let i = 0; i < vilas.length; i++) {
        const v = vilas[i]; if (v.estado === "sem" || !sitios[i]) continue;
        const d = Math.hypot(atual.alvo.x - sitios[i].x, atual.alvo.z - sitios[i].z);
        // pede a maquete antes de precisar dela: quando a câmera vem vindo, ou quando o lugar é o destino
        if (v.estado === "nada" && ((d < 26 && atual.dist < 80) || foco === i)) pedirVila(i);
        // o quanto a vila deveria estar de pé; ela chega lá em pouco mais de um segundo, para o crescer se ver
        const gAlvo = zoom * (1 - suave(2.5, 9, d));
        v.g = primeiro ? gAlvo : v.g + (gAlvo - v.g) * (1 - Math.exp(-dtReal * 1.8));
        if (Math.abs(v.g - gAlvo) < 0.002) v.g = gAlvo; else crescendo = true;
        if (v.obra) v.obra.crescer(v.g, relogio);
        if (v.aquecer && v.obra) { v.obra.grupo.visible = true; v.aquecer--; crescendo = true; }
      }

      // cinza: cai devagar, com vento; na noite, procura a lamparina (os Ofuscados)
      const esc = lim(atual.dist / 30, 0.6, 3.2);
      cinza.position.set(atual.alvo.x, atual.alvo.y - 1, atual.alvo.z); cinza.scale.setScalar(esc);
      mCinza.opacity = 0.62 * atual.cinza;
      if (atual.cinza > 0.02 && naMapa) {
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

      renderer.render(cena, cam);
      posicionarRotulos();
      if (naMapa && !voo) adiantarVilas();

      if (primeiro) { primeiro = false; raiz.classList.add("mundo-pronto"); try { op.aoFicarPronto && op.aoFicarPronto(); } catch (e) {} } // um erro de fora não para a cena
      // se o aparelho não dá conta: olha o quadro mediano a cada segundo e meio (a mediana ignora um tranco isolado;
      // o primeiro intervalo, com as texturas subindo, não conta). Primeiro tira o desfoque das folhas de tinta, que
      // é o mais caro (elas ficam quase opacas); depois desenha com menos pixels. Se nem com metade dos pixels passa
      // de 15 quadros por segundo, desiste: a página volta a ser a versão sem 3D.
      tempos.push(dtReal); somaDt += dtReal;
      if (somaDt > 1.5 && tempos.length >= 6) {
        tempos.sort((p, q) => p - q);
        const mediano = tempos[tempos.length >> 1];
        tempos.length = 0; somaDt = 0;
        if (aquecido && mediano > 1 / 26 && !semDesfoque) { semDesfoque = true; raiz.classList.add("sem-desfoque"); }
        else if (aquecido && mediano > 1 / 26 && dpr > 0.55) { dpr = mediano > 1 / 12 ? 0.5 : Math.max(0.5, dpr * 0.75); renderer.setPixelRatio(dpr); medir(); }
        else if (aquecido && mediano > 1 / 15) { desistiu = true; rodando = false; renderer.dispose(); aoFalhar && aoFalhar(new Error("lento demais")); return; }
        aquecido = true;
      }
      // fora do palco, a cena fica parada atrás das folhas: o laço só continua enquanto a câmera ainda assenta
      if (!naMapa && !voo && !crescendo && resto < 0.004) { rodando = false; ultimo = 0; tempos.length = 0; somaDt = 0; return; }
      requestAnimationFrame(quadro);
    }
    function acordar() { if (!rodando && !desistiu && !document.hidden) { rodando = true; requestAnimationFrame(quadro); } }
    function parar() { rodando = false; }
    addEventListener("scroll", olharPalco, { passive: true });
    addEventListener("resize", olharPalco);
    document.addEventListener("visibilitychange", acordar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { caixasMedidas = false; recalcular(); acordar(); });
    lado.addEventListener("change", () => { recalcular(); acordar(); });

    medir(); olharPalco();
    // compila os shaders antes do primeiro quadro visível
    try { renderer.compile(cena, cam); } catch (e) {}
    acordar();

    const api = {
      // escolher um lugar no mapa: a câmera voa direto, de onde está, até ele (i < 0: volta aos sete lugares)
      focar(i) {
        if (i === foco) return;
        foco = i >= 0 ? i : -1;
        if (foco >= 0) pedirVila(foco);
        recalcular();
        if (!semVoo.matches) voar(); else voo = null;
        acordar();
      },
      prever(i) { if (i >= 0) pedirVila(i); },
      remedir() { caixasMedidas = false; recalcular(); acordar(); },
      estado: () => ({ naMapa, rodando, dpr, desfoque: !semDesfoque, foco, voando: !!voo, cam: cam.position.toArray().map((v) => +v.toFixed(2)), alvo: atual.alvo.toArray().map((v) => +v.toFixed(2)), dist: +atual.dist.toFixed(2), alt: +atual.alt.toFixed(1), az: +atual.az.toFixed(1), luz: +atual.luz.toFixed(2), vilas: vilas.map((v) => v.estado + ":" + v.g.toFixed(2)), rotulos: rotulos.map((r) => r.vis), ancoras: rotulos.map((r) => [Math.round(r.x), Math.round(r.y), Math.round(r.w || 0), Math.round(r.h || 0), r.atras ? 1 : 0]) }),
      chao: (x, z) => altura(x, z),
    };
    window.ARRIBACAO_MUNDO.ativo = api; // para os testes automáticos
    return api;
  }
  window.ARRIBACAO_MUNDO = { iniciar };
})();
