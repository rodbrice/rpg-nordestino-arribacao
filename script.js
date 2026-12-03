// Arribação · a página. Funciona sem este arquivo: sem ele, tudo vira lista e links comuns.
// 1) a lamparina (capa, mapa, noite); 2) o mundo em 3D: o mapa de 1800 sobre o relevo real, com a câmera que
// viaja de lugar em lugar (assets/js/mundo.js, three.js MIT, local, carregados sob demanda); 3) a esteira de
// folhetos em 3D; 4) o roadmap como trilha; 5) os quatro caminhos para a protagonista; 6) os cards do mapa.
// Com movimento reduzido, sem WebGL ou com o 3D desligado, nada de 3D: a página mostra tudo como lista e foto.
const BASE = new URL(".", document.currentScript ? document.currentScript.src : location.href).href;
const LINGUA = (document.documentElement.lang || "pt").slice(0, 2);
const T = {
  pt: { escolhaLugar: "Escolha um nome no mapa para ler aqui o lugar real e a parte da página que ele abre.", nestaParte: "Nesta parte da página", aq: ["“", "”"], dicaCapaF: "Mova o cursor: a lamparina vai junto. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.", dicaCapaT: "Toque ou role a tela: a lamparina vai junto. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.",
        esteiraF: "A esteira do folheteiro, à noite. Mova a lamparina com o cursor; clique num folheto para ler.", esteiraT: "A esteira do folheteiro, à noite. Toque num folheto para ler.",
        painel: "Folheto aberto", fecharFolheto: "Fechar o folheto", fases: "Fases do roadmap", caminhos: "Os quatro caminhos para a protagonista", aDefinir: "a definir",
        real: "Lugar real", noMapa: "No mapa:", irPara: "Ir para", fecharCard: "Fechar", capa: "Arribação · folheto n.º ",
        dica3dF: "Role a página: a câmera viaja pelo mapa de 1800, sobre o relevo real. Mova o cursor: a lamparina vai junto.", dica3dT: "Role a página: a câmera viaja pelo mapa de 1800, sobre o relevo real.",
        creditoCena: "Mapa de Mariano Gregório do Amaral, 1800 (domínio público), sobre o relevo do Copernicus GLO-90, com a altura exagerada 20 vezes", sem3d: "Ver sem 3D", com3d: "Ver em 3D" },
  en: { escolhaLugar: "Choose a name on the map to read here about the real place and the part of the page it opens.", nestaParte: "In this part of the page", aq: ["“", "”"], dicaCapaF: "Move the cursor: the oil lamp goes with it. Photo: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.", dicaCapaT: "Touch or scroll: the oil lamp goes with you. Photo: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.",
        esteiraF: "The pamphlet seller’s mat, at night. Move the lamp with the cursor; click a folheto to read it.", esteiraT: "The pamphlet seller’s mat, at night. Tap a folheto to read it.",
        painel: "Open folheto", fecharFolheto: "Close the folheto", fases: "Roadmap phases", caminhos: "The four paths for the protagonist", aDefinir: "to be decided",
        real: "Real place", noMapa: "On the map:", irPara: "Go to", fecharCard: "Close", capa: "Arribação · folheto no. ",
        dica3dF: "Scroll down: the camera travels across the 1800 map, over the real terrain. Move the cursor: the oil lamp goes with it.", dica3dT: "Scroll down: the camera travels across the 1800 map, over the real terrain.",
        creditoCena: "Map by Mariano Gregório do Amaral, 1800 (public domain), over Copernicus GLO-90 terrain, with height exaggerated 20 times", sem3d: "View without 3D", com3d: "View in 3D" },
  es: { escolhaLugar: "Elige un nombre en el mapa para leer aquí el lugar real y la parte de la página que abre.", nestaParte: "En esta parte de la página", aq: ["«", "»"], dicaCapaF: "Mueve el cursor: el candil va contigo. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.", dicaCapaT: "Toca o desplázate: el candil va contigo. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.",
        esteiraF: "La estera del vendedor de folhetos, de noche. Mueve el candil con el cursor; haz clic en un folheto para leerlo.", esteiraT: "La estera del vendedor de folhetos, de noche. Toca un folheto para leerlo.",
        painel: "Folheto abierto", fecharFolheto: "Cerrar el folheto", fases: "Fases de la hoja de ruta", caminhos: "Los cuatro caminos para el protagonista", aDefinir: "por definir",
        real: "Lugar real", noMapa: "En el mapa:", irPara: "Ir a", fecharCard: "Cerrar", capa: "Arribação · folheto n.º ",
        dica3dF: "Desplázate: la cámara viaja por el mapa de 1800, sobre el relieve real. Mueve el cursor: el candil va contigo.", dica3dT: "Desplázate: la cámara viaja por el mapa de 1800, sobre el relieve real.",
        creditoCena: "Mapa de Mariano Gregório do Amaral, 1800 (dominio público), sobre el relieve del Copernicus GLO-90, con la altura exagerada 20 veces", sem3d: "Ver sin 3D", com3d: "Ver en 3D" },
}[LINGUA] || null;
// O texto de cada parte ligada a um pino do mapa, guardado antes que os módulos abaixo transformem a página.
const PARTES = {};
for (const a of document.querySelectorAll(".mapa-nav .pino a")) {
  const id = (a.getAttribute("href") || "").slice(1), el = id && document.getElementById(id);
  if (el && !PARTES[id]) PARTES[id] = el.cloneNode(true);
}
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fino = matchMedia("(pointer: fine)").matches;
document.documentElement.classList.add("js");

function lamparina(alvo, camada, varX = "--lx", varY = "--ly", ini = [62, 70]) {
  if (!alvo || !camada) return;
  let raf = 0, x = ini[0], y = ini[1];
  const aplicar = () => { raf = 0; camada.style.setProperty(varX, `${x.toFixed(1)}%`); camada.style.setProperty(varY, `${y.toFixed(1)}%`); };
  const pedir = () => { if (!raf) raf = requestAnimationFrame(aplicar); };
  aplicar();
  if (reduzir) return;
  if (fino) {
    alvo.addEventListener("pointermove", (e) => {
      const r = camada.getBoundingClientRect();
      x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
      y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
      pedir();
    });
  } else {
    alvo.addEventListener("pointermove", (e) => {
      const r = camada.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width) * 100; y = ((e.clientY - r.top) / r.height) * 100; pedir();
    });
    const rolar = () => {
      const r = camada.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      x = ini[0] - 30 + p * 60; y = ini[1] - Math.sin(p * Math.PI) * 25; pedir();
    };
    addEventListener("scroll", rolar, { passive: true }); rolar();
  }
}

// a capa à noite
const capa = document.querySelector(".capa");
const capaNoite = (getComputedStyle(document.documentElement).getPropertyValue("--capa-noite").trim() || "sim") !== "nao";
if (capa && capaNoite) {
  const noite = document.createElement("div");
  noite.className = "capa-noite"; noite.setAttribute("aria-hidden", "true");
  noite.innerHTML = `<img class="escuro" src="${BASE}assets/img/noite-do-sertao.jpg" alt="" width="1800" height="1200"><img class="lume" src="${BASE}assets/img/noite-do-sertao.jpg" alt="" width="1800" height="1200">`;
  capa.prepend(noite);
  lamparina(capa, noite.querySelector(".lume"), "--lx", "--ly", [70, 78]);
  const dica = document.createElement("p"); dica.className = "dica-lamparina";
  dica.textContent = fino ? T.dicaCapaF : T.dicaCapaT;
  document.querySelector(".capa-acoes")?.after(dica);
}
// a cena da noite
for (const palco of document.querySelectorAll("[data-lamparina]")) lamparina(palco, palco.querySelector(".noite-luz"), "--lx", "--ly", [74, 78]);
// o mapa à luz da lamparina
const palcoMapa = document.querySelector(".mapa-palco");
if (palcoMapa) {
  const img = palcoMapa.querySelector("img");
  const lume = img.cloneNode(); lume.alt = ""; lume.className = "mapa-lume"; lume.setAttribute("aria-hidden", "true"); lume.removeAttribute("loading");
  img.after(lume);
  lamparina(palcoMapa, lume, "--mx", "--my", [42, 28]);
}
// a luz fraca que acompanha o ponteiro pela página
if (!reduzir && fino && !document.documentElement.classList.contains("tem-3d")) {
  const g = document.createElement("div"); g.className = "luz-global"; g.setAttribute("aria-hidden", "true"); document.body.appendChild(g);
  let raf = 0, gx = 0, gy = 0;
  addEventListener("pointermove", (e) => { gx = e.clientX; gy = e.clientY; if (!raf) raf = requestAnimationFrame(() => { raf = 0; g.style.setProperty("--gx", gx + "px"); g.style.setProperty("--gy", gy + "px"); }); });
}

// 2) O 3D só existe com WebGL, sem movimento reduzido e com o 3D ligado: a classe tem-3d vem do <head>.
const raiz = document.documentElement;
const tem3d = raiz.classList.contains("tem-3d");
const celular = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
const carregar = (src) => new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
let pThree = null;
// antes de baixar o three.js, confere se o aparelho cria mesmo um contexto WebGL (o navegador pode ter o WebGL e recusá-lo)
// WebGL só conta se for desenhado pela placa de vídeo: com o desenho feito no processador (o navegador avisa), fica a versão sem 3D
const webglDeVerdade = () => { try { const c = document.createElement("canvas"), op = { failIfMajorPerformanceCaveat: true }; const gl = c.getContext("webgl2", op) || c.getContext("webgl", op); if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext(); return !!gl; } catch (e) { return false; } };
const carregarThree = () => (pThree ||= window.THREE ? Promise.resolve() : webglDeVerdade() ? carregar(BASE + "assets/js/three-arribacao.min.js") : Promise.reject(new Error("sem WebGL")));
// A esteira de folhetos monta logo depois do mundo em 3D, num momento de folga (como na versão publicada,
// os botões das encomendas já existem quando o teclado chega ao livro), ou quando o livro se aproxima,
// se isso vier antes. Até lá, as encomendas são texto comum.
const livro = document.querySelector("#livro");
const lista = livro?.querySelector(".encomendas");
let esteiraPedida = false;
const pedirEsteira = () => { if (esteiraPedida || !tem3d || !livro || !lista || !T) return; esteiraPedida = true; carregarThree().then(montarEsteira).catch(() => {}); };
if (tem3d && livro && lista && T) {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); pedirEsteira(); } }, { rootMargin: "300% 0px" });
  io.observe(livro);
}

const css = (n, d) => (getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d);
async function montarEsteira() {
  const T3 = window.THREE; if (!T3) return;
  const FONTE = css('--fonte-capa', '"Holtwood One SC", Georgia, serif');
  const COR = { fundo: css('--cena-fundo', '#0b0a09'), esteira: css('--cena-esteira', '#4a3021'), luz: css('--cena-luz', '#ffb060'), amb: css('--cena-ambiente', '#6b4a2a'), papel: css('--cena-papel', '#E5D3AE'), tinta: css('--cena-tinta', '#16130F'), destaque: css('--cena-destaque', '#A3422B') };
  const FORCA = Number(css('--cena-forca', '26')), AMB = Number(css('--cena-amb-forca', '0.35'));
  const encs = [...lista.querySelectorAll(".encomenda")].map((el) => ({ el, selo: el.querySelector(".selo").textContent, titulo: el.querySelector("h3").textContent, texto: el.querySelector("p:not(.selo)").textContent }));

  // palco, painel e lista acessível
  const palco = document.createElement("div"); palco.className = "esteira-palco";
  const dica = document.createElement("p"); dica.className = "esteira-dica";
  dica.textContent = fino ? T.esteiraF : T.esteiraT;
  const painel = document.createElement("div"); painel.className = "esteira-painel"; painel.setAttribute("role", "region"); painel.setAttribute("aria-live", "polite"); painel.setAttribute("aria-label", T.painel);
  palco.append(dica, painel); lista.before(palco);
  livro.classList.add("com-3d");
  // os botões existem antes da cena: o teclado pode chegar a eles enquanto a fonte das capas carrega;
  // um clique nesse meio-tempo é atendido quando a cena fica pronta
  let pronta = false, pedido = -1;
  const botoes = encs.map((e, i) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = e.titulo; b.setAttribute("aria-pressed", "false");
    const h3 = e.el.querySelector("h3"); h3.textContent = ""; h3.appendChild(b);
    b.addEventListener("click", () => (pronta ? escolher(i, true) : (pedido = i)));
    return b;
  });
  try { await Promise.all([document.fonts.load('60px ' + FONTE), document.fonts.load('600 24px "Gabarito"')]); } catch {}

  // cena
  const renderer = new T3.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = T3.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  palco.prepend(renderer.domElement);
  const cena = new T3.Scene(); cena.background = new T3.Color(COR.fundo);
  const cam = new T3.PerspectiveCamera(38, 1, 0.1, 100);
  const esteira = new T3.Mesh(new T3.PlaneGeometry(22, 14), new T3.MeshStandardMaterial({ color: new T3.Color(COR.esteira), roughness: 1 }));
  esteira.rotation.x = -Math.PI / 2; esteira.receiveShadow = true; cena.add(esteira);
  cena.add(new T3.AmbientLight(new T3.Color(COR.amb), AMB));
  const luz = new T3.PointLight(new T3.Color(COR.luz), FORCA, 14, 1.6); luz.position.set(0, 2.4, 1); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); cena.add(luz);

  const capaTextura = (e, i) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 732; const g = c.getContext("2d");
    g.fillStyle = COR.papel; g.fillRect(0, 0, 512, 732);
    g.strokeStyle = COR.tinta; g.lineWidth = 6; g.strokeRect(18, 18, 476, 696); g.lineWidth = 2; g.strokeRect(30, 30, 452, 672);
    g.fillStyle = COR.destaque; g.font = '600 22px "Gabarito", sans-serif'; g.fillText(e.selo.toUpperCase(), 56, 84);
    g.font = '400 150px ' + FONTE; g.fillText(String(i + 1), 50, 250);
    g.fillStyle = COR.tinta; g.font = '400 50px ' + FONTE;
    const palavras = e.titulo.toUpperCase().split(" "); let linha = "", y = 360;
    for (const p of palavras) { const t = linha ? linha + " " + p : p; if (g.measureText(t).width > 400 && linha) { g.fillText(linha, 56, y); y += 56; linha = p; } else linha = t; }
    g.fillText(linha, 56, y);
    g.font = '500 22px "Gabarito", sans-serif'; g.fillStyle = "#3d3226"; g.fillText(T.capa + (i + 1), 56, 668);
    const tx = new T3.CanvasTexture(c); tx.colorSpace = T3.SRGBColorSpace; tx.anisotropy = 4; return tx;
  };
  const lugares = [[-4.6, -2.2, .08], [-1.6, -2.5, -.06], [1.5, -2.1, .05], [4.5, -2.4, -.09], [-4.4, 1.7, -.05], [-1.5, 1.9, .07], [1.6, 1.6, -.04], [4.6, 1.9, .06]];
  const folhetos = encs.map((e, i) => {
    const m = new T3.Mesh(new T3.PlaneGeometry(2.3, 3.29), new T3.MeshStandardMaterial({ map: capaTextura(e, i), roughness: .9 }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = lugares[i][2];
    m.position.set(lugares[i][0], 0.02, lugares[i][1]);
    m.castShadow = true; m.receiveShadow = true; m.userData = { i, base: m.position.clone(), alvo: 0 };
    cena.add(m); return m;
  });

  let w = 1, h = 1;
  const medir = () => {
    w = palco.clientWidth; h = palco.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
    const longe = w < 700 ? 1.55 : 1;
    cam.position.set(0, 14 * longe, 8.6 * longe); cam.lookAt(0, 0, 0.1); cam.updateProjectionMatrix(); desenhar();
  };
  const ray = new T3.Raycaster(), ptr = new T3.Vector2(), chao = new T3.Plane(new T3.Vector3(0, 1, 0), 0), ponto = new T3.Vector3();
  const sob = (e) => { const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); };
  let escolhido = -1, quente = -1;
  function escolher(i, doTeclado) {
    escolhido = escolhido === i && !doTeclado ? -1 : i;
    folhetos.forEach((f, k) => { f.userData.alvo = k === escolhido ? 1 : 0; });
    botoes.forEach((b, k) => b.setAttribute("aria-pressed", String(k === escolhido)));
    if (escolhido < 0) { painel.classList.remove("aberto"); painel.innerHTML = ""; }
    else {
      const e = encs[escolhido];
      painel.innerHTML = `<button type="button" aria-label="${T.fecharFolheto}">×</button><p class="selo">${e.selo}</p><h3>${e.titulo}</h3><p>${e.texto}</p>`;
      painel.querySelector("button").addEventListener("click", () => { escolher(-1); botoes[i].focus(); });
      painel.classList.add("aberto");
      const f = folhetos[escolhido].userData.base; luz.position.set(f.x, 2.4, f.z + 1.2);
    }
    animar();
  }
  renderer.domElement.addEventListener("pointermove", (e) => {
    sob(e);
    if (!reduzir && ray.ray.intersectPlane(chao, ponto)) { luz.position.x = ponto.x; luz.position.z = ponto.z + 0.6; }
    const hit = ray.intersectObjects(folhetos)[0]; quente = hit ? hit.object.userData.i : -1;
    renderer.domElement.style.cursor = hit ? "pointer" : "default"; animar();
  });
  renderer.domElement.addEventListener("click", (e) => { sob(e); const hit = ray.intersectObjects(folhetos)[0]; if (hit) escolher(hit.object.userData.i); });

  let rodando = false, visivel = true, t0 = performance.now();
  function desenhar() { renderer.render(cena, cam); }
  function quadro(t) {
    let mexeu = false;
    folhetos.forEach((f, k) => {
      const alvoY = 0.02 + (f.userData.alvo ? 1.1 : (k === quente ? 0.18 : 0));
      const alvoRot = -Math.PI / 2 + (f.userData.alvo ? 0.55 : 0);
      if (reduzir) { f.position.y = alvoY; f.rotation.x = alvoRot; return; }
      const dy = alvoY - f.position.y, dr = alvoRot - f.rotation.x;
      if (Math.abs(dy) > 0.002 || Math.abs(dr) > 0.002) { f.position.y += dy * 0.14; f.rotation.x += dr * 0.14; mexeu = true; }
    });
    if (!reduzir) { luz.intensity = FORCA + Math.sin((t - t0) / 170) * 2 + Math.sin((t - t0) / 53) * 1; mexeu = true; }
    desenhar();
    if (mexeu && visivel) requestAnimationFrame(quadro); else rodando = false;
  }
  function animar() { if (!rodando && visivel) { rodando = true; requestAnimationFrame(quadro); } }
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) animar(); }).observe(palco);
  new ResizeObserver(medir).observe(palco);
  medir(); animar();
  pronta = true; if (pedido >= 0) escolher(pedido, true);
}


// 3) O roadmap como trilha: cada fase é um pouso; a lamparina anda até o pouso escolhido.
const fasesOl = document.querySelector("#roadmap .fases");
if (fasesOl) {
  const fases = [...fasesOl.children];
  const trilha = document.createElement("div"); trilha.className = "trilha";
  const abas = document.createElement("div"); abas.className = "trilha-pousos"; abas.setAttribute("role", "tablist"); abas.setAttribute("aria-label", T.fases);
  const marca = document.createElement("span"); marca.className = "trilha-lume"; marca.setAttribute("aria-hidden", "true");
  abas.appendChild(marca);
  const paineis = document.createElement("div"); paineis.className = "trilha-paineis";
  const botoes = fases.map((li, i) => {
    const num = li.querySelector(".fase-num")?.textContent || String(i + 1);
    const titulo = li.querySelector("h3").textContent;
    const estado = li.querySelector(".fase-cab .estado");
    const st = [...li.classList].find((c) => c.startsWith("st-")) || "";
    const b = document.createElement("button");
    b.type = "button"; b.className = "pouso " + st; b.setAttribute("role", "tab"); b.id = "pouso-" + i; b.setAttribute("aria-controls", "fase-" + i);
    b.innerHTML = `<span class="pouso-num">${num}</span><span class="pouso-titulo">${titulo}</span>`;
    if (estado) { const e = estado.cloneNode(true); e.classList.add("pouso-estado"); b.appendChild(e); }
    abas.appendChild(b);
    li.id = "fase-" + i; li.setAttribute("role", "tabpanel"); li.setAttribute("aria-labelledby", b.id); li.tabIndex = 0;
    paineis.appendChild(li);
    return b;
  });
  trilha.append(abas, paineis); fasesOl.replaceWith(trilha);
  const escolher = (i, foco) => {
    botoes.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    fases.forEach((f, k) => { f.hidden = k !== i; });
    const b = botoes[i]; marca.style.setProperty("--px", (b.offsetLeft + b.offsetWidth / 2) + "px");
    if (foco) b.focus();
  };
  botoes.forEach((b, i) => {
    b.addEventListener("click", () => escolher(i));
    b.addEventListener("keydown", (e) => {
      const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (n) { e.preventDefault(); escolher((i + n + botoes.length) % botoes.length, true); }
      if (e.key === "Home") { e.preventDefault(); escolher(0, true); }
      if (e.key === "End") { e.preventDefault(); escolher(botoes.length - 1, true); }
    });
  });
  const primeiraProposta = Math.max(0, fases.findIndex((f) => !f.classList.contains("st-feito")));
  escolher(primeiraProposta);
  addEventListener("resize", () => escolher(botoes.findIndex((b) => b.getAttribute("aria-selected") === "true")));
}

// 4) Quem joga: os quatro caminhos viram cartas; escolher uma mostra o caminho em destaque.
const ficha = document.querySelector("#protagonista .ficha");
if (ficha) {
  const itens = [...ficha.querySelectorAll(":scope > div")];
  const mesa = document.createElement("div"); mesa.className = "cartas"; mesa.setAttribute("role", "group"); mesa.setAttribute("aria-label", T.caminhos);
  const leitura = document.createElement("div"); leitura.className = "carta-leitura"; leitura.setAttribute("aria-live", "polite");
  const cartas = itens.map((d, i) => {
    const t = d.querySelector("dt").textContent, txt = d.querySelector("dd").innerHTML;
    const b = document.createElement("button"); b.type = "button"; b.className = "carta"; b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span class="carta-num" aria-hidden="true">${["I","II","III","IV"][i] || i + 1}</span><span class="carta-titulo">${t}</span><span class="carta-ainda">${T.aDefinir}</span>`;
    b.addEventListener("click", () => {
      cartas.forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      leitura.innerHTML = `<p class="carta-leitura-t">${t}</p><p>${txt}</p>`;
    });
    mesa.appendChild(b); return b;
  });
  ficha.after(mesa, leitura); ficha.classList.add("sr");
  cartas[0].click();
}


// 6) O mapa de 1800: cada pino abre ali mesmo um card com o lugar real e todo o texto da parte, com rolagem própria.
//    Trocar de pino troca o card sem sair do mapa. Sem script, o pino é um link comum para a parte.
function textoDaParte(id) {
  const orig = PARTES[id]; if (!orig) return "";
  const out = [];
  for (const el of orig.querySelectorAll("h2, h3, h4, p, li")) {
    if (el.closest("figure, .mapa-nav, .legenda, .ciclo, .sr")) continue;
    if (el.tagName === "LI" && el.querySelector("p, h3, h4")) continue;
    const t = el.innerHTML.replace(/\sid="[^"]*"/g, "").replace(/\sdata-contagem/g, "").trim(); if (!t) continue;
    if (/^H[234]$/.test(el.tagName)) out.push(`<p class="mapa-card-sub mapa-card-${el.tagName.toLowerCase()}">${t}</p>`);
    else if (el.classList.contains("selo") || el.classList.contains("estado")) out.push(`<p class="mapa-card-selo2">${el.textContent.trim()}</p>`);
    else out.push(`<p>${t}</p>`);
  }
  return out.join("");
}
const navMapa = document.querySelector(".mapa-nav");
if (navMapa && T) {
  // No computador, o card é um painel ao lado do mapa; no celular, uma folha que sobe do pé da tela.
  // Nos dois casos os pinos continuam livres para clicar, e a página não rola sozinha.
  const palcoM = navMapa.closest(".mapa-palco");
  const mesa = document.createElement("div"); mesa.className = "mapa-mesa wrap";
  palcoM.classList.remove("wrap"); palcoM.before(mesa); mesa.appendChild(palcoM);
  const card = document.createElement("div"); card.className = "mapa-card";
  card.setAttribute("role", "region"); card.setAttribute("aria-live", "polite");
  mesa.appendChild(card);
  const lado = matchMedia("(min-width: 1180px)");
  const vazio = () => { card.removeAttribute("aria-labelledby"); card.setAttribute("aria-label", T.noMapa.replace(":", ""));
    card.innerHTML = `<div class="mapa-card-rolo"><p class="mapa-card-selo">${T.real}</p><p class="mapa-card-vazio">${T.escolhaLugar}</p></div>`; card.hidden = !lado.matches; };
  let pinoAberto = null;
  const fechar = (devolver) => { if (pinoAberto) { pinoAberto.setAttribute("aria-expanded", "false"); if (devolver) pinoAberto.focus({ preventScroll: true }); } pinoAberto = null; vazio(); if (mundo) mundo.focar(-1); };
  vazio();
  lado.addEventListener("change", () => { if (!pinoAberto) vazio(); });
  [...navMapa.querySelectorAll(".pino")].forEach((li, indice) => {
    const a = li.querySelector("a"); if (!li.dataset.fato) return;
    a.setAttribute("aria-expanded", "false"); a.setAttribute("aria-controls", "mapa-card");
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (pinoAberto === a) { fechar(true); return; }
      if (pinoAberto) pinoAberto.setAttribute("aria-expanded", "false");
      const parte = li.querySelector(".pino-parte")?.textContent || "";
      const id = a.getAttribute("href").slice(1);
      card.removeAttribute("aria-label"); card.setAttribute("aria-labelledby", "mapa-card-t");
      card.innerHTML = `<button type="button" class="mapa-card-fechar" aria-label="${T.fecharCard}">×</button>`
        + `<div class="mapa-card-rolo" tabindex="0" aria-labelledby="mapa-card-t">`
        + `<p class="mapa-card-selo">${T.real}</p><h3 id="mapa-card-t">${li.dataset.lugar}</h3>`
        + `<p class="mapa-card-mapa">${T.noMapa} <i>${T.aq[0]}${li.dataset.noMapa}${T.aq[1]}</i></p><p>${li.dataset.fato}</p>`
        + `<div class="mapa-card-parte"><p class="mapa-card-rotulo">${T.nestaParte} · ${parte}</p>${textoDaParte(id)}</div></div>`;
      card.hidden = false;
      card.querySelector(".mapa-card-rolo").scrollTop = 0;
      a.setAttribute("aria-expanded", "true"); pinoAberto = a;
      card.querySelector(".mapa-card-fechar").addEventListener("click", () => fechar(true));
      if (mundo) mundo.focar(indice); // em 3D, a câmera voa até o lugar
    });
  });
  card.id = "mapa-card";
  addEventListener("keydown", (e) => { if (e.key === "Escape" && pinoAberto) fechar(true); });
  // em 3D, a câmera deixa o lugar quando se rola para fora do mapa; o card vai junto (salvo se o foco estiver nele)
  if (tem3d) new IntersectionObserver(([v]) => { if (!v.isIntersecting && pinoAberto && !card.contains(document.activeElement)) fechar(false); })
    .observe(document.getElementById("mapa"));
}


// 7) O mundo em 3D. No computador, carrega logo depois da página; no celular, só quando se começa a rolar
//    ou se pede o mapa. Até lá (e se algo falhar), a capa e o mapa são a foto e o mapa plano da versão sem 3D.
let mundo = null, pMundo = null;
function semMundo() {
  // se a página já estava em 3D (o aparelho não deu conta), guarda o texto que está no alto da tela,
  // para a leitura não pular quando a página volta a ser a versão sem 3D
  let ancora = null, antes = 0;
  for (const y of [12, innerHeight / 3, innerHeight / 2]) {
    ancora = document.elementFromPoint(innerWidth / 2, y)?.closest("h2, h3, p, li, figure, dt, dd, blockquote");
    if (ancora) { antes = ancora.getBoundingClientRect().top; break; }
  }
  raiz.classList.remove("tem-3d", "mundo-pronto", "no-mapa", "cena-canto");
  raiz.setAttribute("data-3d", "nao");
  document.querySelectorAll(".mundo, .placa, .cena-credito, .botao-3d").forEach((el) => el.remove());
  document.querySelectorAll(".mapa-nav .pino").forEach((li) => { li.style.left = li.style.top = ""; li.classList.remove("pino-fora"); });
  document.querySelectorAll(".opaco").forEach((el) => el.classList.remove("opaco"));
  mundo = null;
  const dica = document.querySelector(".dica-lamparina");
  if (dica && T) dica.textContent = fino ? T.dicaCapaF : T.dicaCapaT;
  if (ancora && ancora.isConnected) scrollTo({ top: scrollY + ancora.getBoundingClientRect().top - antes, behavior: "instant" });
}
function carregarMundo() {
  if (!tem3d || !T) return null;
  return (pMundo ||= carregarThree()
    .then(() => carregar(BASE + "assets/js/mundo.js"))
    .then(() => window.ARRIBACAO_MUNDO.iniciar({ base: BASE, celular, T, aoFalhar: semMundo, aoFicarPronto }))
    .then((m) => { if (!m) semMundo(); mundo = m; return m; })
    .catch(() => { semMundo(); return null; }));
}
function aoFicarPronto() {
  const dica = document.querySelector(".dica-lamparina");
  if (dica) dica.textContent = fino ? T.dica3dF : T.dica3dT;
  if ("requestIdleCallback" in window) requestIdleCallback(pedirEsteira, { timeout: 2000 }); else setTimeout(pedirEsteira, 1000);
}
if (tem3d && T) {
  // o que cobre a cena por inteiro: atrás disso a cena não precisa desenhar
  document.querySelectorAll(".papel > section, .papel > .artigo-meta, .noite-palco, .inacia, .pilares, .livro, .roadmap, .regra, .faq, .convite, .rodape, .situacao").forEach((el) => el.classList.add("opaco"));
  const ir = () => { carregarMundo(); };
  if (!celular) {
    const cedo = () => ("requestIdleCallback" in window ? requestIdleCallback(ir, { timeout: 1200 }) : setTimeout(ir, 300));
    if (document.readyState === "complete") cedo(); else addEventListener("load", cedo, { once: true });
  } else {
    const rolou = () => { if (scrollY > innerHeight * 0.2) { removeEventListener("scroll", rolou); ir(); } };
    addEventListener("scroll", rolou, { passive: true });
    document.querySelectorAll('a[href="#mapa"], .mapa-nav a').forEach((a) => { a.addEventListener("click", ir); a.addEventListener("focus", ir); });
  }
  // pelo teclado: ao chegar aos pinos antes do mapa, a página vai até o mapa, e a câmera mostra o mapa inteiro
  const navPinos = document.querySelector(".mapa-nav"), mesaMapa = document.querySelector(".mapa-mesa");
  navPinos?.addEventListener("focusin", () => {
    if (mesaMapa && raiz.classList.contains("mundo-pronto") && !raiz.classList.contains("no-mapa")) scrollTo({ top: mesaMapa.getBoundingClientRect().top + scrollY, behavior: "instant" });
  });
}
// Ligar e desligar o 3D (fica guardado neste navegador). Só aparece onde o 3D é possível.
const estado3d = raiz.getAttribute("data-3d");
if (T && (estado3d === "sim" || estado3d === "desligado")) {
  const b = document.createElement("button"); b.type = "button"; b.className = "botao-3d";
  b.textContent = estado3d === "sim" ? T.sem3d : T.com3d;
  b.addEventListener("click", () => {
    try { if (estado3d === "sim") localStorage.setItem("arribacao-3d", "nao"); else localStorage.removeItem("arribacao-3d"); } catch {}
    location.reload();
  });
  document.querySelector(".imprint .langs")?.after(b);
}
