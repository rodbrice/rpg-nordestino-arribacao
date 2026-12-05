// Arribação · a página. Funciona sem este arquivo: sem ele, tudo vira lista e links comuns.
// 1) a lamparina (capa, mapa, noite); 2) o mundo em 3D: o mapa de 1800 sobre o relevo real, com a câmera que só
// viaja quando se escolhe um lugar (assets/js/mundo.js, three.js MIT, local, carregados sob demanda); 3) a esteira de
// folhetos em 3D; 4) o roadmap como trilha; 5) os quatro caminhos, como ferros de marcar; 6) os cards do mapa, com a
// história curta de cada lugar (escrita no HTML, em .lugares).
// Com movimento reduzido, sem WebGL ou com o 3D desligado, nada de 3D: a página mostra tudo como lista e foto.
const BASE = new URL(".", document.currentScript ? document.currentScript.src : location.href).href;
const LINGUA = (document.documentElement.lang || "pt").slice(0, 2);
const T = {
  pt: { escolhaLugar: "Escolha um nome no mapa para ler aqui a história do lugar.", aq: ["“", "”"], dicaCapaF: "Mova o cursor: a lamparina vai junto. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.", dicaCapaT: "Toque ou role a tela: a lamparina vai junto. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.",
        esteiraF: "A esteira do folheteiro, à noite. Mova a lamparina com o cursor; clique num folheto para ler.", esteiraT: "A esteira do folheteiro, à noite. Toque num folheto para ler.",
        painel: "Folheto aberto", fecharFolheto: "Fechar o folheto", fases: "Fases do roadmap", caminhos: "Os quatro caminhos para a protagonista", aDefinir: "a definir",
        noMapa: "No mapa", irPara: "Ir para", fecharCard: "Fechar", capa: "Arribação · folheto n.º ",
        dica3dF: "Clique num nome do mapa e a câmera viaja até ele; role a página para ler. Mova o cursor: a lamparina vai junto.", dica3dT: "Toque num nome do mapa e a câmera viaja até ele; role a página para ler.",
        relevo: "Relevo: Copernicus GLO-90, com a altura exagerada 20 vezes.", sem3d: "Ver sem 3D", com3d: "Ver em 3D",
        dicaFerrosF: "Passe a lamparina pelos ferros e escolha um para ler o caminho.", dicaFerrosT: "Toque num ferro para ler o caminho.", notaFerros: "Ferros desenhados para esta página na forma das marcas de ferrar gado do sertão; não são marcas de famílias reais.", caminho: "Caminho", de: "de",
        outros: "Outros lugares", antes: "Voltar a", depois: "Seguir para" },
  en: { escolhaLugar: "Choose a name on the map to read the story of the place here.", aq: ["“", "”"], dicaCapaF: "Move the cursor: the oil lamp goes with it. Photo: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.", dicaCapaT: "Touch or scroll: the oil lamp goes with you. Photo: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.",
        esteiraF: "The pamphlet seller’s mat, at night. Move the lamp with the cursor; click a folheto to read it.", esteiraT: "The pamphlet seller’s mat, at night. Tap a folheto to read it.",
        painel: "Open folheto", fecharFolheto: "Close the folheto", fases: "Roadmap phases", caminhos: "The four paths for the protagonist", aDefinir: "to be decided",
        noMapa: "On the map", irPara: "Go to", fecharCard: "Close", capa: "Arribação · folheto no. ",
        dica3dF: "Click a name on the map and the camera travels there; scroll to read. Move the cursor: the oil lamp goes with it.", dica3dT: "Tap a name on the map and the camera travels there; scroll to read.",
        relevo: "Terrain: Copernicus GLO-90, with height exaggerated 20 times.", sem3d: "View without 3D", com3d: "View in 3D",
        dicaFerrosF: "Pass the lamp over the irons and choose one to read the path.", dicaFerrosT: "Tap an iron to read the path.", notaFerros: "Irons drawn for this page in the shape of the cattle brands of the backlands; they are not real family brands.", caminho: "Path", de: "of",
        outros: "Other places", antes: "Back to", depois: "On to" },
  es: { escolhaLugar: "Elige un nombre en el mapa para leer aquí la historia del lugar.", aq: ["«", "»"], dicaCapaF: "Mueve el cursor: el candil va contigo. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.", dicaCapaT: "Toca o desplázate: el candil va contigo. Foto: Fabio Tavora, Noite do Sertão, 2016, CC BY-SA 4.0.",
        esteiraF: "La estera del vendedor de folhetos, de noche. Mueve el candil con el cursor; haz clic en un folheto para leerlo.", esteiraT: "La estera del vendedor de folhetos, de noche. Toca un folheto para leerlo.",
        painel: "Folheto abierto", fecharFolheto: "Cerrar el folheto", fases: "Fases de la hoja de ruta", caminhos: "Los cuatro caminos para el protagonista", aDefinir: "por definir",
        noMapa: "En el mapa", irPara: "Ir a", fecharCard: "Cerrar", capa: "Arribação · folheto n.º ",
        dica3dF: "Haz clic en un nombre del mapa y la cámara viaja hasta allí; desplázate para leer. Mueve el candil con el cursor.", dica3dT: "Toca un nombre del mapa y la cámara viaja hasta allí; desplázate para leer.",
        relevo: "Relieve: Copernicus GLO-90, con la altura exagerada 20 veces.", sem3d: "Ver sin 3D", com3d: "Ver en 3D",
        dicaFerrosF: "Pasa el candil por los hierros y elige uno para leer el camino.", dicaFerrosT: "Toca un hierro para leer el camino.", notaFerros: "Hierros dibujados para esta página con la forma de las marcas de herrar ganado del sertón; no son marcas de familias reales.", caminho: "Camino", de: "de",
        outros: "Otros lugares", antes: "Volver a", depois: "Seguir a" },
}[LINGUA] || null;
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fino = matchMedia("(pointer: fine)").matches;
document.documentElement.classList.add("js");

// A lamparina segue o ponteiro por cima de tudo o que estiver sobre a foto ou o mapa (texto, folhas, cards): o movimento
// é ouvido na janela, e conta quando cai dentro da área. As caixas das áreas ficam guardadas em coordenadas da página e
// só são medidas de novo quando algo muda de tamanho; a cada quadro, só mudam variáveis do CSS, sem recalcular o layout.
// No celular, a luz segue o dedo e a rolagem.
const lamparinas = [];
let ponteiroX = null, ponteiroY = null, toque = false, rafLuz = 0;
const pedirLuz = () => { if (!rafLuz) rafLuz = requestAnimationFrame(() => { rafLuz = 0; for (const l of lamparinas) l.acender(); }); };
const caixaNaPagina = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width || 1, h: r.height || 1 }; };
function lamparina(area, camada, varX = "--lx", varY = "--ly", ini = [62, 70], aoAcender = null) {
  if (!area || !camada) return;
  let x = ini[0], y = ini[1], cA = null, cC = null;
  const l = {
    medir() { cA = caixaNaPagina(area); cC = caixaNaPagina(camada); if (aoAcender) aoAcender.medir(); },
    acender() {
      if (!cC) l.medir();
      let px = null, py = null; // o ponto da luz, na tela
      if (ponteiroX !== null && (toque || !fino || (ponteiroX + scrollX >= cA.x && ponteiroX + scrollX <= cA.x + cA.w && ponteiroY + scrollY >= cA.y && ponteiroY + scrollY <= cA.y + cA.h))) {
        px = ponteiroX; py = ponteiroY;
      } else if (!fino && !toque) {
        // no celular, rolando: a luz anda pela foto; com o texto, ela fica no meio da tela, onde se está lendo
        const top = cC.y - scrollY, p = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + cC.h)));
        const lx = ini[0] - 30 + p * 60;
        px = cC.x - scrollX + (lx / 100) * cC.w;
        py = aoAcender ? innerHeight / 2 : top + ((ini[1] - Math.sin(p * Math.PI) * 25) / 100) * cC.h;
      }
      if (px === null) { if (aoAcender && aoAcender.fora) aoAcender.fora(true); return; }
      if (aoAcender && aoAcender.fora) aoAcender.fora(false);
      x = ((px + scrollX - cC.x) / cC.w) * 100; y = ((py + scrollY - cC.y) / cC.h) * 100;
      if (fino) { x = Math.min(100, Math.max(0, x)); y = Math.min(100, Math.max(0, y)); }
      camada.style.setProperty(varX, `${x.toFixed(1)}%`); camada.style.setProperty(varY, `${y.toFixed(1)}%`);
      if (aoAcender) aoAcender.acender(px, py);
    },
  };
  camada.style.setProperty(varX, `${x}%`); camada.style.setProperty(varY, `${y}%`);
  if (reduzir) return;
  lamparinas.push(l);
  new ResizeObserver(() => { l.medir(); pedirLuz(); }).observe(area);
  pedirLuz();
}
if (!reduzir) {
  addEventListener("pointermove", (e) => { ponteiroX = e.clientX; ponteiroY = e.clientY; toque = e.pointerType === "touch"; pedirLuz(); }, { passive: true });
  // o dedo saiu da tela: no celular, a luz volta a seguir a rolagem
  addEventListener("pointerup", (e) => { if (e.pointerType === "touch") { ponteiroX = null; toque = false; } }, { passive: true });
  addEventListener("pointercancel", (e) => { if (e.pointerType === "touch") { ponteiroX = null; toque = false; } }, { passive: true });
  // rolar com o cursor parado muda o ponto da página que está sob ele
  addEventListener("scroll", pedirLuz, { passive: true });
  // o que muda a altura da página (fontes, imagens, o 3D) mexe nas áreas de baixo sem mudar o tamanho delas
  const remedir = () => { for (const l of lamparinas) l.medir(); pedirLuz(); };
  new ResizeObserver(remedir).observe(document.body);
  addEventListener("resize", remedir);
}
// Teclado: quem navega pelo teclado lê o texto da noite aceso (a classe sai quando o mouse volta a se mexer).
addEventListener("keydown", (e) => { if (/^(Tab|Arrow|Page|Home|End| $)/.test(e.key) && !document.documentElement.classList.contains("teclado")) document.documentElement.classList.add("teclado"); });
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY) && document.documentElement.classList.contains("teclado")) document.documentElement.classList.remove("teclado"); }, { passive: true });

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
// A noite: a luz vale na seção inteira, também sobre o texto. O texto fica na penumbra e acende onde a luz toca
// (styles.css, «O texto da noite»): aqui só se diz ao CSS onde está a luz, em px da folha do texto, e onde fica cada
// bloco dentro dela (medido só quando algo muda de tamanho).
for (const palco of document.querySelectorAll("[data-lamparina]")) {
  const secao = palco.closest("section") || palco, folha = secao.querySelector(".noite-cab");
  const texto = folha && {
    medir() { for (const el of folha.children) { el.style.setProperty("--ox", el.offsetLeft + "px"); el.style.setProperty("--oy", el.offsetTop + "px"); } texto.c = caixaNaPagina(folha); },
    fora(sim) { secao.classList.toggle("luz-fora", sim); },
    acender(px, py) { folha.style.setProperty("--tx", (px + scrollX - texto.c.x).toFixed(0) + "px"); folha.style.setProperty("--ty", (py + scrollY - texto.c.y).toFixed(0) + "px"); },
  };
  if (texto && fino) secao.classList.add("luz-fora"); // até o mouse entrar na seção, a luz está apagada
  if (texto) new ResizeObserver(() => { texto.medir(); pedirLuz(); }).observe(folha);
  // o botão «Acender a lamparina»: acende o texto todo, e apaga de novo
  const botao = folha && folha.querySelector(".acender");
  if (botao) botao.addEventListener("click", () => { secao.classList.toggle("acesa"); [botao.textContent, botao.dataset.outro] = [botao.dataset.outro, botao.textContent]; });
  lamparina(secao, palco.querySelector(".noite-luz"), "--lx", "--ly", [74, 78], texto);
}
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
    renderer.domElement.classList.toggle("sobre-folheto", !!hit); animar(); // o cursor de clique vem do CSS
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

// 4) Quem aceita a encomenda: os quatro caminhos são quatro ferros de marcar gado, pendurados na parede, na forma das
//    marcas de ferrar do sertão (a «heráldica sertaneja»: letras, cruz, meia-lua, argola). São desenhos feitos para
//    esta página, não marcas de famílias reais. A lamparina do cursor acende o ferro por onde passa e joga a sombra dele
//    na parede. Escolher um ferro (clique, toque, ou as setas do teclado: é uma lista de abas) põe a cabeça dele em brasa
//    e queima o sinal na ficha ao lado, que mostra o caminho. O texto vem da lista do HTML (.ficha), que sem script
//    continua como está. Com movimento reduzido, a marca aparece já fria, sem balanço nem fumaça.
const ficha = document.querySelector("#protagonista .ficha");
if (ficha && T) {
  const secao = ficha.closest("section"), grade = secao.querySelector(".inacia-grade");
  // os sinais, numa caixa de 100 × 100; o primeiro ponto é onde a haste do ferro encontra a cabeça
  const SINAIS = [
    // I · rastejador: o rastro do boi, as duas metades do casco e as duas unhas de trás
    { d: "M46 10C30 15 16 38 18 64C19 78 28 87 38 85C44 84 47 77 47 69L47 14ZM54 10C70 15 84 38 82 64C81 78 72 87 62 85C56 84 53 77 53 69L53 14ZM46 10H54M27 97H35M65 97H73", y: 10 },
    // II · rezador errante: a cruz de pontas cortadas sobre o monte, como o cruzeiro das vilas
    { d: "M50 4V76M22 30H78M22 22V38M78 22V38M42 4H58M8 94C26 70 74 70 92 94", y: 4 },
    // III · vaqueiro: a cabeça do boi, de chifres abertos
    { d: "M36 30C36 52 43 70 50 82C57 70 64 52 64 30ZM36 34C22 34 10 26 8 8M64 34C79 34 90 26 92 8M8 8C8 4 12 2 15 4M92 8C92 4 88 2 85 4", y: 30 },
    // IV · criado por quem joga: a argola sem sinal dentro, à espera da marca de quem joga
    { d: "M50 8A42 42 0 1 1 49.9 8Z", y: 8 },
  ];
  const ROM = ["I", "II", "III", "IV"];
  const itens = [...ficha.querySelectorAll(":scope > div")];
  // Cada ferro tem três camadas: a sombra na parede, o ferro (com a cabeça em brasa quando escolhido) e o brilho da
  // lamparina, uma cópia clara recortada por uma máscara redonda em volta da luz. A luz e a sombra andam só por variáveis
  // do CSS (--mx, --my, --sx, --sy): a cada quadro, nada de layout, só pintura.
  const corpoD = (i) => `M60 70C44 62 40 34 48 18C52 10 68 10 72 18C80 34 76 62 60 70M60 70C58 120 62 175 60 ${236 + (SINAIS[i] || SINAIS[3]).y}M53 228H67M55 96L65 101M55 106L65 111M55 116L65 121M55 126L65 131`;
  const usar = (i) => `<use href="#ferro-corpo-${i}"/><use href="#ferro-sinal-${i}"/>`;
  const molde = (i) => `<path id="ferro-corpo-${i}" d="${corpoD(i)}"/><path id="ferro-sinal-${i}" d="${(SINAIS[i] || SINAIS[3]).d}" transform="translate(10 236)"/>`;
  const ferroSVG = (i) => `<span class="ferro-arte" aria-hidden="true">
      <svg class="ferro-sombra" viewBox="0 0 120 340" focusable="false"><g filter="url(#ferro-borra)">${usar(i)}</g></svg>
      <svg class="ferro-svg" viewBox="0 0 120 340" focusable="false"><circle class="ferro-prego" cx="60" cy="16" r="5"/><g class="ferro-ferro">${usar(i)}</g>
        <g class="ferro-brasa"><use class="ferro-brasa-halo" href="#ferro-sinal-${i}" filter="url(#ferro-borra)"/><use href="#ferro-sinal-${i}" stroke="url(#ferro-brasa)"/></g></svg>
      <svg class="ferro-lume" viewBox="0 0 120 340" focusable="false"><g transform="translate(-1.2 -1.4)">${usar(i)}</g></svg>
    </span>`;
  const marcaSVG = (i, d = (SINAIS[i] || SINAIS[3]).d) => `<svg class="marca-svg" viewBox="-8 -8 116 116" aria-hidden="true" focusable="false">
      <path class="marca-chamusco" d="${d}"/><path class="marca-fria" d="${d}"/><path class="marca-viva" d="${d}" pathLength="1"/>
    </svg><span class="fumaca" aria-hidden="true"><i></i><i></i><i></i></span>`;

  const bloco = document.createElement("div"); bloco.className = "ferros";
  bloco.innerHTML = `<p class="ferros-dica">${fino ? T.dicaFerrosF : T.dicaFerrosT}</p>
    <div class="ferros-parede"><div class="ferros-brilho" aria-hidden="true"></div><svg class="ferros-moldes" aria-hidden="true" focusable="false"><defs>${SINAIS.map((_, i) => molde(i)).join("")}
      <linearGradient id="ferro-brasa" x1="0" y1="232" x2="0" y2="336" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff5a1f"/><stop offset=".55" stop-color="#ffab3d"/><stop offset="1" stop-color="#ffe7a6"/></linearGradient>
      <filter id="ferro-borra" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs></svg><div class="ferros-trave" aria-hidden="true"></div><div class="ferros-abas" role="tablist" aria-label="${T.caminhos}"></div></div><p class="ferros-nota">${T.notaFerros}</p>`;
  const card = document.createElement("div"); card.className = "ferros-ficha";
  const parede = bloco.querySelector(".ferros-parede"), brilho = bloco.querySelector(".ferros-brilho"), lista = bloco.querySelector(".ferros-abas");
  const abas = [], paineis = [];
  itens.forEach((d, i) => {
    const dt = d.querySelector("dt"), dd = d.querySelector("dd");
    const b = document.createElement("button");
    b.type = "button"; b.className = "ferro"; b.id = "ferro-" + i; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "caminho-" + i);
    b.innerHTML = `${ferroSVG(i)}<span class="ferro-nome">${dt.innerHTML}</span>`;
    lista.appendChild(b); abas.push(b);
    const p = document.createElement("div");
    p.className = "caminho"; p.id = "caminho-" + i; p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id); p.tabIndex = 0; p.hidden = true;
    const texto = document.createElement("p"); texto.className = "caminho-texto";
    texto.append(...dd.childNodes); // o texto do HTML muda de lugar, sem cópia
    p.innerHTML = `<div class="caminho-marca">${marcaSVG(i)}</div><p class="caminho-num">${T.caminho} ${ROM[i] || i + 1} ${T.de} ${ROM[itens.length - 1] || itens.length} · ${T.aDefinir}</p><h3 class="caminho-titulo">${dt.innerHTML}</h3>`;
    p.appendChild(texto);
    card.appendChild(p); paineis.push(p);
  });
  ficha.replaceWith(bloco);
  (grade.querySelector(".inacia-figuras") || grade).prepend(card);
  secao.classList.add("com-ferros");

  let atual = -1;
  function escolher(i, foco, queimar) {
    if (i === atual) { if (foco) abas[i].focus(); return; }
    atual = i;
    abas.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    paineis.forEach((p, k) => { p.hidden = k !== i; });
    const p = paineis[i];
    p.classList.remove("queimando");
    if (queimar && !reduzir) { void p.offsetWidth; p.classList.add("queimando"); }
    if (foco) abas[i].focus();
    pousar();
  }
  abas.forEach((b, i) => {
    b.addEventListener("click", () => escolher(i, false, true));
    b.addEventListener("keydown", (e) => {
      const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (n) { e.preventDefault(); escolher((i + n + abas.length) % abas.length, true, true); }
      if (e.key === "Home") { e.preventDefault(); escolher(0, true, true); }
      if (e.key === "End") { e.preventDefault(); escolher(abas.length - 1, true, true); }
    });
  });

  // A luz: com mouse, segue o cursor dentro da seção; fora dela, ou no toque, pousa sobre o ferro escolhido.
  // Cada ferro guarda a caixa em coordenadas da página (medida só quando algo muda de tamanho); a cada quadro, só mudam o
  // centro do degradê da luz, o deslocamento da sombra e o lugar do brilho na parede.
  const svgs = abas.map((b) => b.querySelector(".ferro-arte"));
  let caixas = null, cParede = null, cSecao = null, cx = null, cy = null, raf = 0;
  const medir = () => { caixas = svgs.map((s) => { const c = caixaNaPagina(s); return { ...c, k: 120 / c.w }; }); cParede = caixaNaPagina(parede); cSecao = caixaNaPagina(secao); };
  const desenhar = () => {
    raf = 0; if (!caixas) medir();
    let x = null, y = null;
    if (cx !== null) {
      const px = cx + scrollX, py = cy + scrollY;
      if (px >= cSecao.x && px <= cSecao.x + cSecao.w && py >= cSecao.y && py <= cSecao.y + cSecao.h) { x = px; y = py; }
    }
    if (x === null) { const c = caixas[Math.max(0, atual)]; x = c.x + c.w * 0.72; y = c.y + c.h * 0.56; }
    caixas.forEach((c, i) => {
      const vx = (x - c.x) * c.k, vy = (y - c.y) * c.k;
      // o brilho no metal só muda nos ferros perto da luz (longe dela, a máscara já está no fio mínimo)
      const perto = Math.hypot(Math.max(0, Math.abs(x - (c.x + c.w / 2)) - c.w / 2), Math.max(0, Math.abs(y - (c.y + c.h / 2)) - c.h / 2)) < 200;
      const st = abas[i].style;
      if (perto || c.perto) { st.setProperty("--mx", (x - c.x).toFixed(0) + "px"); st.setProperty("--my", (y - c.y).toFixed(0) + "px"); }
      c.perto = perto;
      // a sombra cai do lado oposto da luz, mais longe quanto mais perto ela está
      const dx = Math.max(-16, Math.min(16, (60 - vx) * 0.06)), dy = Math.max(-4, Math.min(18, (190 - vy) * 0.05 + 6));
      st.setProperty("--sx", (dx / c.k).toFixed(1) + "px"); st.setProperty("--sy", (dy / c.k).toFixed(1) + "px");
    });
    brilho.style.setProperty("--px", (x - cParede.x + 14).toFixed(0) + "px"); brilho.style.setProperty("--py", (y - cParede.y + 8).toFixed(0) + "px");
  };
  const pedir = () => { if (!raf) raf = requestAnimationFrame(desenhar); };
  function pousar() { pedir(); }
  if (fino && !reduzir) {
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.pointerType === "pen") { cx = e.clientX; cy = e.clientY; pedir(); } }, { passive: true });
    addEventListener("scroll", () => { if (cx !== null) pedir(); }, { passive: true });
  }
  new ResizeObserver(() => { medir(); pedir(); }).observe(secao);
  new ResizeObserver(() => { medir(); pedir(); }).observe(document.body);
  escolher(0, false, false);
}


// 6) O mapa de 1800: cada nome abre ali mesmo um card com a história curta do lugar (o artigo dele em .lugares).
//    Trocar de nome troca o card sem sair do mapa. Sem script, o nome é um link comum para a história.
const navMapa = document.querySelector(".mapa-nav");
const abertura = document.querySelector(".abertura"), secaoMapa = document.getElementById("mapa");
// Em 3D, o mapa é um palco do tamanho da tela; escolher um lugar põe o palco inteiro na tela antes do voo
// (a câmera não segue a rolagem: é o clique que leva até o lugar).
function alinharPalco(instantaneo) {
  if (!raiz.classList.contains("tem-3d") || !secaoMapa) return;
  const t = secaoMapa.getBoundingClientRect().top;
  if (Math.abs(t) > 2) scrollTo({ top: scrollY + t, behavior: instantaneo || reduzir ? "instant" : "smooth" });
}
if (navMapa && T) {
  // O card do lugar: no computador, uma folha ao lado do mapa; no celular, uma folha que sobe do pé do mapa.
  // Nos dois casos os nomes continuam livres para clicar. Em 3D, a lista dos lugares vira o roteiro, no pé do mapa,
  // e o card só aparece com um lugar aberto.
  const historias = document.querySelector(".lugares");
  if (historias) historias.hidden = true;
  const palcoM = navMapa.closest(".mapa-palco");
  const mesa = document.createElement("div"); mesa.className = "mapa-mesa wrap";
  palcoM.classList.remove("wrap"); palcoM.before(mesa); mesa.appendChild(palcoM);
  const card = document.createElement("div"); card.className = "mapa-card";
  card.setAttribute("role", "region"); card.setAttribute("aria-live", "polite");
  mesa.appendChild(card);
  const lado = matchMedia("(min-width: 1180px)");
  const em3d = () => raiz.classList.contains("tem-3d");
  const vazio = () => { card.removeAttribute("aria-labelledby"); card.setAttribute("aria-label", T.noMapa);
    card.innerHTML = `<div class="mapa-card-rolo"><p class="mapa-card-vazio">${T.escolhaLugar}</p></div>`; card.hidden = em3d() || !lado.matches; };
  let pinoAberto = null;
  const fechar = (devolver) => { if (pinoAberto) { pinoAberto.setAttribute("aria-expanded", "false"); if (devolver) pinoAberto.focus({ preventScroll: true }); } pinoAberto = null; vazio(); if (mundo) mundo.focar(-1); };
  window.ARRIBACAO_CARD_VAZIO = () => { if (!pinoAberto) vazio(); };
  vazio();
  lado.addEventListener("change", () => { if (!pinoAberto) vazio(); });
  const itens = [...navMapa.querySelectorAll(".pino")];
  const ol = navMapa.querySelector("ol");
  // no roteiro do celular, o lugar aberto fica à vista (a lista rola de lado, a página não)
  const mostrarNoRoteiro = (li) => { if (!ol || ol.scrollWidth <= ol.clientWidth + 2) return; const x = li.offsetLeft + li.offsetWidth / 2 - ol.clientWidth / 2; ol.scrollTo({ left: x, behavior: reduzir ? "auto" : "smooth" }); };
  itens.forEach((li, indice) => {
    const a = li.querySelector("a");
    const historia = document.getElementById((a.getAttribute("href") || "").slice(1));
    if (!historia) return;
    a.setAttribute("aria-expanded", "false"); a.setAttribute("aria-controls", "mapa-card");
    const prever = () => { if (mundo) mundo.prever(indice); };
    a.addEventListener("pointerenter", prever); a.addEventListener("focus", prever);
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (pinoAberto === a) { fechar(true); return; }
      const focoNoCard = card.contains(document.activeElement);
      if (pinoAberto) pinoAberto.setAttribute("aria-expanded", "false");
      const ant = itens[indice - 1], prox = itens[indice + 1];
      const passo = (o, k, rot) => o ? `<button type="button" class="mapa-card-passo mapa-card-${k}" data-ir="${itens.indexOf(o)}"><span class="mapa-card-passo-rot">${rot}</span> <span class="mapa-card-passo-nome">${o.dataset.lugar}</span></button>` : "";
      const noMapa = historia.querySelector(".lugar-mapa");
      const texto = [...historia.querySelectorAll("p:not(.lugar-mapa)")].map((p) => `<p>${p.innerHTML}</p>`).join("");
      card.removeAttribute("aria-label"); card.setAttribute("aria-labelledby", "mapa-card-t");
      card.innerHTML = `<button type="button" class="mapa-card-fechar" aria-label="${T.fecharCard}"><span aria-hidden="true">×</span></button>`
        + `<div class="mapa-card-rolo" tabindex="0" aria-labelledby="mapa-card-t">`
        + `<div class="mapa-card-cab"><h3 id="mapa-card-t">${li.dataset.lugar}</h3>${noMapa ? `<p class="mapa-card-mapa">${noMapa.innerHTML}</p>` : ""}</div>`
        + `<div class="mapa-card-historia">${texto}</div></div>`
        + (ant || prox ? `<nav class="mapa-card-passos" aria-label="${T.outros}">${passo(ant, "antes", T.antes)}${passo(prox, "depois", T.depois)}</nav>` : "");
      card.hidden = false;
      card.querySelector(".mapa-card-rolo").scrollTop = 0;
      a.setAttribute("aria-expanded", "true"); pinoAberto = a;
      card.querySelector(".mapa-card-fechar").addEventListener("click", () => fechar(true));
      card.querySelectorAll("[data-ir]").forEach((b) => b.addEventListener("click", () => {
        const alvo = itens[+b.dataset.ir].querySelector("a"); alvo.click();
        // quem seguiu pelo card continua no card: o foco vai para o mesmo botão do card novo, ou para o texto
        (card.querySelector(".mapa-card-" + (b.classList.contains("mapa-card-antes") ? "antes" : "depois")) || card.querySelector(".mapa-card-rolo")).focus({ preventScroll: true });
      }));
      if (focoNoCard && !card.contains(document.activeElement)) card.querySelector(".mapa-card-rolo").focus({ preventScroll: true });
      mostrarNoRoteiro(li);
      alinharPalco();
      if (mundo) mundo.focar(indice); // em 3D, a câmera voa direto até o lugar
    });
  });
  card.id = "mapa-card";
  addEventListener("keydown", (e) => { if (e.key === "Escape" && pinoAberto) fechar(true); });
  // sem 3D, na tela estreita, o card é uma folha presa ao pé da tela: ela fecha quando o mapa sai da tela
  // (em 3D, o card mora no palco e sai junto com ele; o lugar continua aberto)
  new IntersectionObserver(([v]) => { if (!v.isIntersecting && pinoAberto && !em3d() && !card.contains(document.activeElement)) fechar(false); })
    .observe(document.getElementById("mapa"));
  // as medidas do palco, para o CSS: a altura do cabeçalho, do pé (título do mapa, roteiro e legenda) e do card
  if (abertura && secaoMapa) {
    const cabecalho = document.querySelector(".site-header"), leg = secaoMapa.querySelector(".legenda-mapa"), cabM = secaoMapa.querySelector(".mapa-cab");
    const medirPalco = () => {
      if (!em3d()) return;
      abertura.style.setProperty("--cab-h", (cabecalho ? cabecalho.offsetHeight : 0) + "px");
      abertura.style.setProperty("--legenda-h", (leg ? leg.offsetHeight : 0) + "px");
      abertura.style.setProperty("--nav-h", navMapa.offsetHeight + "px");
      const rm = secaoMapa.getBoundingClientRect();
      let topo = navMapa.getBoundingClientRect().top;
      if (lado.matches && cabM) topo = Math.min(topo, cabM.getBoundingClientRect().top);
      abertura.style.setProperty("--banda-h", Math.max(0, Math.round(rm.bottom - topo)) + "px");
      abertura.style.setProperty("--folha-h", (!card.hidden && !lado.matches ? card.offsetHeight : 0) + "px");
    };
    const ro = new ResizeObserver(() => requestAnimationFrame(medirPalco));
    for (const el of [cabecalho, leg, cabM, navMapa, card, secaoMapa]) if (el) ro.observe(el);
    medirPalco();
  }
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
  raiz.classList.remove("tem-3d", "mundo-pronto", "no-mapa", "cena-canto", "sem-desfoque");
  raiz.setAttribute("data-3d", "nao");
  document.querySelectorAll(".mundo, .legenda-relevo, .botao-3d, .rotulos").forEach((el) => el.remove());
  document.querySelectorAll(".mapa-nav .pino").forEach((li) => { li.style.left = li.style.top = ""; li.classList.remove("pino-fora"); });
  document.querySelectorAll(".opaco").forEach((el) => el.classList.remove("opaco"));
  mundo = null;
  if (window.ARRIBACAO_CARD_VAZIO) window.ARRIBACAO_CARD_VAZIO();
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
  const ir = () => { carregarMundo(); };
  if (!celular) {
    const cedo = () => ("requestIdleCallback" in window ? requestIdleCallback(ir, { timeout: 1200 }) : setTimeout(ir, 300));
    if (document.readyState === "complete") cedo(); else addEventListener("load", cedo, { once: true });
  } else {
    const rolou = () => { if (scrollY > innerHeight * 0.2) { removeEventListener("scroll", rolou); ir(); } };
    addEventListener("scroll", rolou, { passive: true });
    document.querySelectorAll('a[href="#mapa"], .mapa-nav a').forEach((a) => { a.addEventListener("click", ir); a.addEventListener("focus", ir); });
  }
  // pelo teclado: ao chegar ao roteiro, a página põe o palco inteiro na tela
  navMapa?.addEventListener("focusin", () => { if (raiz.classList.contains("mundo-pronto")) alinharPalco(true); });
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
