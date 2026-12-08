// Sertão de Cinzas · as vilas em miniatura, como maquetes de barro, cal e madeira postas sobre o mapa de 1800.
// Carregado por mundo.js só quando a câmera chega perto de uma vila. Os prédios não são sorteados: cada casa, igreja,
// cruzeiro e árvore foi posto à mão no arquivo da vila (assets/mundo/vila-*.js), com medidas e cores tiradas de fotos
// e documentos reais (ver os créditos no rodapé da página). Aqui ficam só as peças: paredes, telhados de duas e de
// quatro águas, platibandas, frontões, torres, portas e janelas.
// A vila inteira vira uma malha só. Cada prédio guarda o ponto do chão de onde nasce e a sua vez de subir; o
// sombreador estica cada um do papel para cima conforme a câmera chega perto (a vila cresce a partir da igreja,
// como as povoações do sertão cresceram em volta da capela) e o achata de volta quando ela se afasta.
window.ARRIBACAO_KIT = (T3) => {
  "use strict";
  const COR = {
    cal: "#ebe3d2", cal2: "#f3eee2", ocre: "#d9b56f", ocre2: "#c99a52", rosa: "#d8a796", anil: "#9fb2c4", verde: "#a9b98f", amarelo: "#e3c77a", creme: "#e6d3a8", cinza: "#bdb4a4",
    telha: "#9b5636", telha2: "#8a4a2f", telha3: "#a8623d", cumeeira: "#b97a55",
    madeira: "#4b3020", porta: "#5a3a24", portaAzul: "#3f5566", portaVerde: "#3f5a45", ferro: "#2a2522",
    portaAnil: "#2e3f5f", amareloClaro: "#ecd89c", portaVermelha: "#94402c", cantaria: "#cdb48a",
    pedra: "#9c9282", terra: "#a3875c", areia: "#c8b088", lajedo: "#cdbb98", copa: "#5d6b45", copa2: "#6f7a4c", tronco: "#4a3a2a", palha: "#b49a62", agua: "#2a3d42",
    taipa: "#a98a60", taipa2: "#b99c72", estaca: "#7a6852", estaca2: "#66574a", granito: "#8e877b", granito2: "#a39b8c", barro: "#9a7650",
    boi: "#e4ddcd", boi2: "#8a5a3a", boi3: "#3d322a", cana: "#7f9150", mandacaru: "#5d7350", caatinga: "#8a8b62", aco: "#8c9194", arenito: "#9a6a52", arenito2: "#8f5440",
  };
  // um número entre 0 e 1 fixo para cada índice (variação de altura das estacas, das pedras): não é sorteio, repete igual
  const fixo = (k) => { const s = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
  const cor = (c) => new T3.Color(COR[c] || c || COR.cal);
  const S = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  // ---------- o montador: junta as peças de todos os prédios numa malha só ----------
  function Montador() {
    const P = [], Nn = [], Cc = [], B = [], O = [];
    const v = new T3.Vector3(), n = new T3.Vector3(), nm = new T3.Matrix3();
    return {
      // geo em metros, no espaço do prédio (y = 0 no chão); m leva ao mundo; base é o ponto de onde o prédio nasce
      add(geo, m, c, base, ordem, ao) {
        const g = geo.index ? geo.toNonIndexed() : geo;
        const p = g.attributes.position, no = g.attributes.normal;
        nm.getNormalMatrix(m);
        const k = cor(c);
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          // sombra de contato: a parede escurece perto do chão, como numa maquete fotografada à luz baixa
          const f = ao ? 0.68 + 0.32 * S(0, ao, v.y) : 1;
          v.applyMatrix4(m); P.push(v.x, v.y, v.z);
          n.fromBufferAttribute(no, i).applyMatrix3(nm).normalize(); Nn.push(n.x, n.y, n.z);
          Cc.push(k.r * f, k.g * f, k.b * f); B.push(base.x, base.y, base.z); O.push(ordem);
        }
        if (g !== geo) g.dispose();
      },
      vazio: () => P.length === 0,
      geometria() {
        const g = new T3.BufferGeometry();
        g.setAttribute("position", new T3.Float32BufferAttribute(P, 3));
        g.setAttribute("normal", new T3.Float32BufferAttribute(Nn, 3));
        g.setAttribute("color", new T3.Float32BufferAttribute(Cc, 3));
        g.setAttribute("aBase", new T3.Float32BufferAttribute(B, 3));
        g.setAttribute("aOrdem", new T3.Float32BufferAttribute(O, 1));
        g.computeBoundingSphere();
        return g;
      },
    };
  }

  // o crescimento, no sombreador: cada prédio sobe do chão na sua vez
  function crescente(mat, u) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uCresce = u;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 aBase;\nattribute float aOrdem;\nuniform float uCresce;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          float gb = clamp(uCresce * 1.8 - aOrdem * 0.8, 0.0, 1.0);
          gb = 1.0 - (1.0 - gb) * (1.0 - gb) * (1.0 - gb);
          vec3 rel = transformed - aBase;
          transformed = aBase + rel * vec3(mix(0.55, 1.0, gb), max(gb, 0.0005), mix(0.55, 1.0, gb));`);
    };
    mat.customProgramCacheKey = () => "arribacao-cresce";
    return mat;
  }

  // ---------- peças, em metros (x para a direita, y para cima, z para a frente do prédio) ----------
  const caixa = (w, h, d, x = 0, y = 0, z = 0) => { const g = new T3.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return g; };
  function faces(tris) { // triângulos soltos [[x,y,z]x3], com a normal de cada face
    const p = new Float32Array(tris.length * 9);
    tris.forEach((t, i) => t.forEach((q, j) => p.set(q, i * 9 + j * 3)));
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
  }
  const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
  // telhado de duas águas, cumeeira ao longo de x; beiral ov na frente e atrás, ovx nos oitões
  function duasAguas(w, d, h, inc = 0.3, ov = 0.5, ovx = 0.35) {
    const hr = (d / 2) * inc * 2, X = w / 2 + ovx, Z = d / 2 + ov, yb = h - ov * inc * 2;
    const telhado = faces([
      ...quad([-X, yb, Z], [X, yb, Z], [X, h + hr, 0], [-X, h + hr, 0]),
      ...quad([X, yb, -Z], [-X, yb, -Z], [-X, h + hr, 0], [X, h + hr, 0]),
    ]);
    const oitao = faces([[[-w / 2, h, -d / 2], [-w / 2, h, d / 2], [-w / 2, h + hr, 0]], [[w / 2, h, d / 2], [w / 2, h, -d / 2], [w / 2, h + hr, 0]]]);
    const cume = caixa(2 * X, 0.22, 0.4, 0, h + hr - 0.08, 0);
    return { telhado, oitao, cume, topo: h + hr };
  }
  // telhado de quatro águas (casa solta, casa de câmara, casa-grande)
  function quatroAguas(w, d, h, inc = 0.32, ov = 0.55) {
    const W = w / 2 + ov, Z = d / 2 + ov, hr = Math.min(W, Z) * inc * 2, yb = h - ov * inc * 2;
    const r = Math.max(0, W - Z), rz = Math.max(0, Z - W);
    const t = faces([
      ...quad([-W, yb, Z], [W, yb, Z], [r, h + hr, rz], [-r, h + hr, rz]),
      ...quad([W, yb, -Z], [-W, yb, -Z], [-r, h + hr, -rz], [r, h + hr, -rz]),
      ...quad([W, yb, Z], [W, yb, -Z], [r, h + hr, -rz], [r, h + hr, rz]),
      ...quad([-W, yb, -Z], [-W, yb, Z], [-r, h + hr, rz], [-r, h + hr, -rz]),
    ]);
    const cume = r > 0.05 ? caixa(2 * r + 0.3, 0.2, 0.35, 0, h + hr - 0.08, 0) : rz > 0.05 ? caixa(0.35, 0.2, 2 * rz + 0.3, 0, h + hr - 0.08, 0) : null;
    return { telhado: t, cume, topo: h + hr };
  }
  // meia-água: uma só caída, para trás (corredores das igrejas, puxados)
  function meiaAgua(w, d, h, inc = 0.28, ov = 0.4) {
    const X = w / 2 + 0.1, Z = d / 2 + ov, hr = d * inc;
    const t = faces(quad([-X, h + hr, Z - ov], [X, h + hr, Z - ov], [X, h - ov * inc, -Z], [-X, h - ov * inc, -Z]));
    const lados = faces([[[-w / 2, h, d / 2], [-w / 2, h, -d / 2], [-w / 2, h + hr, d / 2]], [[w / 2, h, -d / 2], [w / 2, h, d / 2], [w / 2, h + hr, d / 2]]]);
    return { telhado: t, oitao: lados, topo: h + hr };
  }
  // frontão de igreja, no plano da fachada: volutas (curvas que sobem até a cruz), triangular ou curvo
  function frontao(tipo, w, fh, esp = 0.5) {
    const s = new T3.Shape(), a = w / 2;
    s.moveTo(-a, 0);
    if (tipo === "triangular") { s.lineTo(0, fh); s.lineTo(a, 0); }
    else if (tipo === "recortado") { // contracurvas nas pontas e um triângulo até o alto (a Casa de Câmara e Cadeia de Icó)
      s.lineTo(-a, fh * 0.16); s.quadraticCurveTo(-a * 0.86, fh * 0.16, -a * 0.8, fh * 0.34); s.quadraticCurveTo(-a * 0.74, fh * 0.48, -a * 0.6, fh * 0.48);
      s.lineTo(0, fh); s.lineTo(a * 0.6, fh * 0.48); s.quadraticCurveTo(a * 0.74, fh * 0.48, a * 0.8, fh * 0.34); s.quadraticCurveTo(a * 0.86, fh * 0.16, a, fh * 0.16);
      s.lineTo(a, 0);
    }
    else if (tipo === "escalonado") { // degraus com dentes, subindo até a cruz (a Matriz de Jardim)
      const D = [[1, 0.3], [0.72, 0.3], [0.72, 0.58], [0.44, 0.58], [0.44, 0.82], [0.18, 0.82], [0.18, 1]];
      for (const [k, y] of D) s.lineTo(-a * k, fh * y);
      for (const [k, y] of D.slice().reverse()) s.lineTo(a * k, fh * y);
      s.lineTo(a, 0);
    }
    else if (tipo === "curvo") { s.lineTo(-a, fh * 0.35); s.quadraticCurveTo(-a * 0.55, fh * 1.05, 0, fh); s.quadraticCurveTo(a * 0.55, fh * 1.05, a, fh * 0.35); s.lineTo(a, 0); }
    else { // volutas: sobe em S de cada lado, com um pequeno patamar no alto
      s.lineTo(-a, fh * 0.18); s.bezierCurveTo(-a * 0.62, fh * 0.12, -a * 0.72, fh * 0.62, -a * 0.34, fh * 0.7);
      s.lineTo(-a * 0.2, fh * 0.98); s.lineTo(a * 0.2, fh * 0.98); s.lineTo(a * 0.34, fh * 0.7);
      s.bezierCurveTo(a * 0.72, fh * 0.62, a * 0.62, fh * 0.12, a, fh * 0.18); s.lineTo(a, 0);
    }
    s.lineTo(-a, 0);
    const g = new T3.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 10 });
    return g;
  }
  function cruz(alt, x = 0, y = 0, z = 0, e = 0.22) {
    return [caixa(e, alt, e, x, y, z), caixa(alt * 0.55, e, e, x, y + alt * 0.68, z)];
  }
  // meia-lua de um arco, de frente (para portas e janelas em arco)
  function arco(r, x, y, z, esp = 0.12) { const g = new T3.CylinderGeometry(r, r, esp, 10, 1, false, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); g.translate(x, y, z); return g; }
  // pináculo: dado e agulha, nos cantos dos frontões e das platibandas
  function pinaculo(por, x, y, z, h = 1.6, c = "cal2", ordem = 0.1) {
    por(caixa(0.55, 0.5, 0.55, x, y, z), c, { ordem });
    const g = new T3.ConeGeometry(0.26, h, 4, 1); g.rotateY(Math.PI / 4); g.translate(x, y + 0.5 + h / 2, z); por(g, c, { ordem: ordem + 0.02 });
  }
  function piramide(r, h, y) { const g = new T3.ConeGeometry(r, h, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, y + h / 2, 0); return g; }
  function cupula(r, h, y) {
    const pts = [[0, 0], [r, 0], [r, h * 0.12], [r * 0.92, h * 0.42], [r * 0.62, h * 0.78], [r * 0.2, h * 0.95], [r * 0.12, h], [0, h]].map(([a, b]) => new T3.Vector2(a, b));
    const g = new T3.LatheGeometry(pts, 12); g.translate(0, y, 0); return g;
  }
  function bulbo(r, h, y) {
    const pts = [[0, 0], [r, 0], [r * 1.08, h * 0.18], [r * 0.95, h * 0.42], [r * 0.45, h * 0.72], [r * 0.18, h * 0.86], [r * 0.14, h], [0, h]].map(([a, b]) => new T3.Vector2(a, b));
    const g = new T3.LatheGeometry(pts, 8); g.translate(0, y, 0); return g;
  }

  // ---------- prédios ----------
  // Cada função recebe a especificação (em metros) e um "pôr(geo, cor, opções)" que já sabe onde fica o prédio.
  const VAO = { p: [1.15, 2.6, 0], P: [1.9, 3.2, 0], Q: [1.9, 2.9, 0], j: [1.05, 1.45, 1.05], J: [1.05, 2.3, 0.35], a: [1.1, 2.0, 0.9], A: [1.5, 2.5, 0], B: [1.0, 1.9, 0.8] };
  const EM_ARCO = { A: 1, B: 1, Q: 1 };
  // portas e janelas numa fachada: "jpj" = janela, porta, janela; "a" = janela de sobrado com sacada
  function vaos(por, seq, w, frente, y0, corV, acesas, moldura) {
    if (!seq) return;
    const n = seq.length, passo = w / n;
    for (let i = 0; i < n; i++) {
      const tipo = seq[i]; if (tipo === "." || !VAO[tipo]) continue;
      const [vw, vh, peit] = VAO[tipo], x = -w / 2 + passo * (i + 0.5), y = y0 + peit;
      if (moldura) {
        por(caixa(vw + 0.36, vh + 0.32, 0.08, x, y - 0.16, frente + 0.03), moldura, { ordem: 0.02 });
        if (EM_ARCO[tipo]) por(arco(vw / 2 + 0.18, x, y + vh, frente + 0.03, 0.08), moldura, { ordem: 0.02 });
      }
      const acesa = acesas && acesas.includes(i), cv = acesa ? "#ffc06a" : corV;
      por(caixa(vw, vh, 0.12, x, y, frente + 0.07), cv, { luz: acesa, ordem: 0.03 });
      if (EM_ARCO[tipo]) por(arco(vw / 2, x, y + vh, frente + 0.07), cv, { luz: acesa, ordem: 0.03 });
    }
  }
  function casa(s, por) {
    const w = s.larg, d = s.fundo || 11, h = s.alt || 4.6, corP = s.cor || "cal", tel = s.telha || "telha";
    por(caixa(w, h + 0.6, d, 0, -0.6, 0), corP, { ao: 2.2 });
    if (s.barra) por(caixa(w + 0.06, 0.9, d + 0.06, 0, -0.3, 0), s.barra, { ao: 1.2 });
    if (s.cunhais) for (const sx of [-1, 1]) por(caixa(0.5, h, 0.5, sx * (w / 2 - 0.2), 0, d / 2 - 0.2), s.cunhais, { ordem: 0.02 });
    vaos(por, s.vaos ?? "jpj", w, d / 2, 0, s.porta || "porta", s.acesas, s.moldura);
    // alpendre: telhado de uma água encostado na fachada, sobre pilares quadrados caiados, e o piso alteado
    if (s.alpendre) {
      const a = s.alpendre === true ? {} : s.alpendre, af = a.fundo || 3.2, aw = a.larg || w, inc = 0.2, hb = a.alt || h - 0.45, hr = af * inc, hp = hb - hr;
      const t = meiaAgua(aw, af, hp, inc, 0.35);
      por(t.telhado, tel, { m: new T3.Matrix4().makeRotationY(Math.PI).setPosition(0, 0, d / 2 + af / 2) });
      const np = a.pilares || Math.max(2, Math.round(aw / 3.2) + 1);
      for (let i = 0; i < np; i++) por(caixa(0.45, hp - 0.08, 0.45, -aw / 2 + 0.3 + (i * (aw - 0.6)) / (np - 1), 0, d / 2 + af - 0.3), a.cor || corP, { ordem: 0.03, ao: 1 });
      por(caixa(aw + 0.2, 0.3, af, 0, -0.15, d / 2 + af / 2), a.piso || "cal2", { ao: 0.3 });
    }
    if (s.telhado === "platibanda") {
      const t = duasAguas(w - 0.1, d, h - 0.2, 0.24, 0.05, 0.02);
      por(t.telhado, tel, {}); por(t.oitao, corP, {});
      por(caixa(w, 1.05, 0.3, 0, h, d / 2 - 0.15), corP, {});
      por(caixa(w + 0.24, 0.22, 0.5, 0, h + 1.05, d / 2 - 0.1), s.cornija || "cal2", {});
      por(caixa(w + 0.16, 0.18, 0.42, 0, h - 0.1, d / 2 - 0.05), s.cornija || "cal2", {});
      if (s.frontinho) por(frontao("curvo", Math.min(3.4, w * 0.45), 1.0, 0.3), corP, { em: [0, h + 1.2, d / 2 - 0.3] });
      return h + 1.3;
    }
    if (s.telhado === "quatro") { const t = quatroAguas(w, d, h, 0.32, s.beiral ?? 0.55); por(t.telhado, tel, {}); if (t.cume) por(t.cume, "cumeeira", {}); return t.topo; }
    const t = duasAguas(w, d, h, s.inclinacao || 0.3, s.beiral ?? 0.55, s.oitao ?? 0.06);
    por(t.telhado, tel, {}); por(t.oitao, corP, {}); por(t.cume, "cumeeira", {});
    return t.topo;
  }
  function sobrado(s, por) {
    const w = s.larg, d = s.fundo || 12, h1 = 4.4, h = s.alt || 8.4, corP = s.cor || "cal", tel = s.telha || "telha";
    por(caixa(w, h + 0.6, d, 0, -0.6, 0), corP, { ao: 2.4 });
    if (s.barra) por(caixa(w + 0.06, 0.9, d + 0.06, 0, -0.3, 0), s.barra, { ao: 1.2 });
    if (s.cunhais) for (const sx of [-1, 1]) por(caixa(0.55, h, 0.55, sx * (w / 2 - 0.22), 0, d / 2 - 0.22), s.cunhais, { ordem: 0.02 });
    vaos(por, s.terreo ?? "pjpj", w, d / 2, 0, s.portaTerreo || s.porta || "porta", s.acesas, s.moldura);
    if (s.escada) {
      const lx = (s.escada.lado || 1) * (w / 2 + 0.8), n = 12, run = 0.42, z0 = d / 2 - 1.2;
      for (let i = 0; i < n; i++) por(caixa(1.5, ((i + 1) * h1) / n, run, lx, 0, z0 - i * run), corP, { ao: 0.6, ordem: 0.03 });
      const zp = z0 - n * run - 0.6;
      por(caixa(1.6, h1, 1.6, lx, 0, zp), corP, { ao: 1, ordem: 0.03 });
      for (const dz of [-0.6, 0.6]) por(caixa(0.2, 2.3, 0.2, lx + (s.escada.lado || 1) * 0.6, h1, zp + dz), "madeira", { ordem: 0.05 });
      const t = quatroAguas(1.8, 1.8, h1 + 2.3, 0.4, 0.3); por(t.telhado, tel, { em: [lx, 0, zp], ordem: 0.06 });
    }
    vaos(por, s.andar ?? "aaaa", w, d / 2, h1, s.porta || "porta", s.acesas2, s.moldura);
    por(caixa(w + 0.12, 0.25, d + 0.12, 0, h1 - 0.2, 0), s.cornija || "cal2", {}); // a cinta entre os andares
    if (s.sacada !== false) {
      const n = (s.andar ?? "aaaa").length, passo = w / n;
      if (s.sacada === "corrida") { por(caixa(w - 0.4, 0.16, 0.9, 0, h1 + 0.05, d / 2 + 0.45), "ferro", { ordem: 0.05 }); por(caixa(w - 0.4, 0.9, 0.06, 0, h1 + 0.2, d / 2 + 0.88), "ferro", { ordem: 0.05 }); }
      else for (let i = 0; i < n; i++) if (Array.isArray(s.sacada) ? s.sacada.includes(i) : (s.andar ?? "aaaa")[i] === "a") {
        const x = -w / 2 + passo * (i + 0.5);
        por(caixa(1.6, 0.14, 0.7, x, h1 + 0.05, d / 2 + 0.35), "ferro", { ordem: 0.05 });
        por(caixa(1.6, 0.85, 0.05, x, h1 + 0.19, d / 2 + 0.68), "ferro", { ordem: 0.05 });
      }
    }
    if (s.telhado === "platibanda") {
      const t = duasAguas(w - 0.1, d, h - 0.2, 0.24, 0.05, 0.02); por(t.telhado, tel, {}); por(t.oitao, corP, {});
      por(caixa(w, 1.1, 0.3, 0, h, d / 2 - 0.15), corP, {});
      por(caixa(w + 0.28, 0.24, 0.55, 0, h + 1.1, d / 2 - 0.1), s.cornija || "cal2", {});
      let topo = h + 1.35;
      if (s.frontinho) { const fw = s.frontinhoLarg || Math.min(8, w * 0.4), fh = s.frontinhoAlt || 2.4; por(frontao(s.frontinho, fw, fh, 0.35), corP, { em: [0, h + 1.3, d / 2 - 0.35], ordem: 0.06 }); topo = h + 1.3 + fh; if (s.pinaculos) pinaculo(por, 0, h + 1.2 + fh, d / 2 - 0.2, 1.2, s.cornija || "cal2"); }
      if (s.pinaculos) for (const sx of [-1, 1]) { pinaculo(por, sx * (w / 2 - 0.2), h + 1.3, d / 2 - 0.2, 1.4, s.cornija || "cal2"); if (s.frontinho && !s.frontinhoLarg) pinaculo(por, sx * Math.min(4, w * 0.2), h + 1.3, d / 2 - 0.2, 1.4, s.cornija || "cal2"); }
      return topo;
    }
    const t = s.telhado === "duas" ? duasAguas(w, d, h, 0.3, 0.6, 0.06) : quatroAguas(w, d, h, 0.32, 0.6);
    por(t.telhado, tel, {}); if (t.oitao) por(t.oitao, corP, {}); if (t.cume) por(t.cume, "cumeeira", {});
    return t.topo;
  }
  // igreja: corpo central com frontão, torres (0, 1 ou 2) dos lados, nave, capela-mor e, se houver, corredores laterais
  function igreja(s, por) {
    const L = s.larg || 15, F = s.fundo || 30, H = s.alt || 10, nt = s.torres ?? 2, tl = nt ? (s.torreLarg || 3.6) : 0;
    // torre central (Itapajé, Riacho do Sangue): a nave tem a largura toda e a torre sai da fachada, no eixo
    const centro = nt === 1 && s.torreLado === "centro";
    const cb = centro ? L : nt === 2 ? L - 2 * tl : nt === 1 ? L - tl : L, xc = nt === 1 && !centro ? (s.torreLado === "esquerda" ? tl / 2 : -tl / 2) : 0;
    const corP = s.cor || "cal", cor2 = s.cor2 || "cal2", tel = s.telha || "telha", fr = F / 2;
    // nave, telhado com cumeeira da frente para os fundos
    por(caixa(cb, H + 0.8, F, xc, -0.8, 0), corP, { ao: 3 });
    const tn = duasAguas(F, cb, H, 0.36, 0.5, 0.2); const rot = new T3.Matrix4().makeRotationY(Math.PI / 2).setPosition(xc, 0, 0);
    por(tn.telhado, tel, { m: rot }); por(tn.cume, "cumeeira", { m: rot });
    // capela-mor, atrás
    if (s.capelaMor !== false) {
      const cw = cb * 0.72, cd = s.capelaFundo || 9, ch = H * 0.86, z = -fr - cd / 2 + 0.2;
      por(caixa(cw, ch + 0.8, cd, xc, -0.8, z), corP, { ao: 3 });
      const tc = duasAguas(cd, cw, ch, 0.36, 0.4, 0.2); const rc = new T3.Matrix4().makeRotationY(Math.PI / 2).setPosition(xc, 0, z);
      por(tc.telhado, tel, { m: rc }); por(tc.oitao, corP, { m: rc }); por(tc.cume, "cumeeira", { m: rc });
    }
    // corredores laterais, mais baixos, de meia-água
    if (s.corredores) {
      const cl = s.corredorLarg || 3.4, ch = H * 0.58, cd = F - tl - 0.5;
      for (const sg of [-1, 1]) {
        const x = xc + sg * (cb / 2 + cl / 2), z = -tl / 2 - 0.25;
        por(caixa(cl, ch + 0.8, cd, x, -0.8, z), corP, { ao: 2.5 });
        const tm = meiaAgua(cd, cl, ch, 0.32, 0.4); const rm = new T3.Matrix4().makeRotationY(sg * Math.PI / 2).setPosition(x, 0, z);
        por(tm.telhado, tel, { m: rm }); por(tm.oitao, corP, { m: rm });
      }
    }
    // ala lateral mais baixa, rente à fachada, do lado contrário ao da torre (a da Matriz de Icó)
    if (s.ala) {
      const al = s.ala.larg || 4, ah = s.ala.alt || H * 0.62, ad = s.ala.fundo || F * 0.8, sgA = s.torreLado === "esquerda" ? 1 : -1;
      const ax = sgA * (L / 2 + al / 2), az = fr - ad / 2;
      por(caixa(al, ah + 0.8, ad, ax, -0.8, az), corP, { ao: 2.5 });
      vaos((g, c, o) => por(g, c, { ...o, em: [ax, 0, 0] }), s.ala.vaos || "j", al, fr, ah * 0.45, s.porta || "porta", null, cor2);
      por(caixa(al + 0.3, 0.3, ad + 0.3, ax, ah - 0.05, az), cor2, {});
      const tm = meiaAgua(ad, al, ah + 0.25, 0.3, 0.3); const rm = new T3.Matrix4().makeRotationY(sgA * Math.PI / 2).setPosition(ax, 0, az);
      por(tm.telhado, tel, { m: rm }); por(tm.oitao, corP, { m: rm });
    }
    // alas de empena virada para a frente, mais baixas, dos dois lados do corpo, e a sineira embutida numa delas
    // (a Matriz do Rosário de Tauá: fachada tripartida, sem torre)
    if (s.alas) {
      const a = s.alas, al = a.larg || 5, ah = a.alt || H * 0.8, ad = a.fundo || F * 0.7, inc = a.inc || 0.42;
      for (const sg of [-1, 1]) {
        const x = xc + sg * (cb / 2 + al / 2), z = fr - ad / 2, noAla = (g, c, o) => por(g, c, { ...o, em: [x, 0, 0] });
        por(caixa(al, ah + 0.8, ad, x, -0.8, z), corP, { ao: 2.5 });
        const t = duasAguas(ad, al, ah, inc, 0.4, 0.3); const r = new T3.Matrix4().makeRotationY(Math.PI / 2).setPosition(x, 0, z);
        por(t.telhado, tel, { m: r }); por(t.oitao, corP, { m: r }); por(t.cume, "cumeeira", { m: r });
        por(caixa(al + 0.4, 0.3, 0.5, x, ah - 0.1, fr - 0.1), cor2, { ordem: 0.04 });
        por(frontao("triangular", al + 0.4, al * inc + 0.25, 0.35), corP, { em: [x, ah + 0.15, fr - 0.15], ordem: 0.05 });
        for (const sx of [-1, 1]) por(caixa(0.45, ah, 0.25, x + sx * (al / 2 - 0.22), 0, fr + 0.08), cor2, { ordem: 0.03 });
        vaos(noAla, a.vaos || "Q", al - 1, fr, 0, s.porta || "porta", null, cor2);
        if (a.sineira === sg) vaos(noAla, "BB", al - 1.2, fr, ah * 0.5, "ferro", null, cor2);
        else if (a.janela) vaos(noAla, a.janela, al - 1.2, fr, ah * 0.5, s.porta || "porta", null, cor2);
      }
    }
    // fachada: cornija, frontão com cruz, pilastras, portas e janelas do coro
    por(caixa(cb + 0.6, 0.45, 0.9, xc, H - 0.05, fr - 0.2), cor2, { ordem: 0.04 });
    const fh = s.frontaoAlt || cb * 0.42;
    por(frontao(s.frontao || "volutas", cb, fh, 0.6), corP, { em: [xc, H + 0.4, fr - 0.6], ordem: 0.06 });
    por(caixa(cb * 0.42, 0.3, 0.75, xc, H + 0.4 + fh * 0.98, fr - 0.3), cor2, { ordem: 0.08 });
    for (const c of cruz(2.6, xc, H + 0.6 + fh, fr - 0.3)) por(c, s.corCruz || "ferro", { ordem: 0.12 });
    for (const sg of [-1, 1]) por(caixa(0.55, H, 0.3, xc + sg * (cb / 2 - 0.28), 0, fr + 0.1), cor2, { ordem: 0.03 });
    if (s.oculo) por(new T3.CylinderGeometry(0.75, 0.75, 0.15, 14).rotateX(Math.PI / 2).translate(xc, H + 0.4 + fh * 0.45, fr + 0.02), "ferro", { ordem: 0.08 });
    const noCorpo = (g, c, o) => por(g, c, { ...o, em: [xc, 0, 0] });
    const lv = Math.min(cb - 1.2, s.vaosLarg || 9);
    vaos(noCorpo, s.portas || ".P.", lv, fr, 0, s.porta || "porta", s.acesas, cor2);
    // (as janelas do coro, no alto da fachada; com sacada de ferro, se a igreja tiver)
    const jc = s.coro ?? "j.j"; vaos(noCorpo, jc.replace(/j/g, "J"), lv, fr, H * 0.52, s.porta || "porta", s.acesasCoro, cor2);
    if (s.coroSacadas) { const n = jc.length, passo = lv / n; for (let i = 0; i < n; i++) if (jc[i] !== ".") { const x = xc - lv / 2 + passo * (i + 0.5); por(caixa(1.7, 0.14, 0.6, x, H * 0.52 + 0.3, fr + 0.3), "ferro", { ordem: 0.05 }); por(caixa(1.7, 0.8, 0.05, x, H * 0.52 + 0.44, fr + 0.58), "ferro", { ordem: 0.05 }); } }
    if (s.pinaculos !== false && s.frontao !== "triangular") for (const sg of [-1, 1]) pinaculo(por, xc + sg * (cb / 2 - 0.3), H + 0.4, fr - 0.2, 1.8, cor2, 0.08);
    // torres
    const torres = nt === 2 ? [-1, 1] : centro ? [0] : nt === 1 ? [s.torreLado === "esquerda" ? -1 : 1] : [];
    const tH = s.torreAlt || H + fh * 0.9 + 3;
    let topo = H + fh + 3.2, alto = null; // alto: onde fica o topo (a cruz da torre), para o nome da vila se pendurar ali
    for (const sg of torres) {
      const x = centro ? 0 : nt === 1 ? (sg * (L / 2 - tl / 2)) : sg * (cb / 2 + tl / 2), z = centro ? fr - tl / 2 + (s.torreAvanco ?? tl * 0.45) : fr - tl / 2 - (s.torreRecuo || 0);
      por(caixa(tl, tH + 0.8, tl, x, -0.8, z), corP, { ao: 3, ordem: 0.04 });
      for (const sx of [-1, 1]) por(caixa(0.45, tH, 0.3, x + sx * (tl / 2 - 0.22), 0, z + tl / 2 + 0.08), cor2, { ordem: 0.05 });
      por(caixa(tl + 0.5, 0.45, tl + 0.5, x, tH - 0.4, z), cor2, { ordem: 0.08 });
      // a sineira: o vão dos sinos, na frente e nos lados
      por(caixa(tl * 0.42, 2.0, 0.14, x, tH - 3.0, z + tl / 2 + 0.05), "ferro", { ordem: 0.08 });
      for (const sx of centro ? [-1, 1] : [sg]) por(caixa(0.14, 2.0, tl * 0.42, x + sx * (tl / 2 + 0.05), tH - 3.0, z), "ferro", { ordem: 0.08 });
      // ameias: o parapeito dentado no alto da torre (as de Jardim)
      if (s.ameias) for (const [ax, az, w, d] of [[0, tl / 2, tl, 0.3], [0, -tl / 2, tl, 0.3], [tl / 2, 0, 0.3, tl], [-tl / 2, 0, 0.3, tl]]) {
        const n = 3; for (let i = 0; i < n; i++) { const f = (i - (n - 1) / 2) / n; por(caixa(w > 1 ? tl / (n * 1.7) : 0.32, 0.75, d > 1 ? tl / (n * 1.7) : 0.32, x + ax + (w > 1 ? f * tl : 0), tH + 0.05, z + az + (d > 1 ? f * tl : 0)), cor2, { ordem: 0.11 }); }
      }
      const zf = z + tl / 2;
      if (s.torreVaos !== "") vaos((g, c, o) => por(g, c, { ...o, em: [x, 0, 0] }), s.torreVaos || (nt === 2 ? "p" : "j"), tl, zf, s.torreVaosY ?? (nt === 2 ? 0 : H * 0.5), s.porta || "porta", null, cor2);
      if (s.relogio) { por(new T3.CylinderGeometry(0.95, 0.95, 0.16, 16).rotateX(Math.PI / 2).translate(x, tH - 5.2, zf + 0.06), "cal2", { ordem: 0.09 }); por(new T3.CylinderGeometry(0.75, 0.75, 0.1, 16).rotateX(Math.PI / 2).translate(x, tH - 5.2, zf + 0.15), "ferro", { ordem: 0.1 }); }
      const ch = s.coruchéu || "piramide", ry = tH + 0.05;
      const cg = ch === "bulbo" ? bulbo(tl * 0.42, tl * 1.0, ry) : ch === "cupula" ? cupula(tl * 0.4, tl * 0.62, ry + 0.4) : ch === "agulha" ? piramide(tl * 0.5, tl * (s.agulha || 1.7), ry) : piramide(tl * 0.68, tl * 0.75, ry);
      if (ch === "cupula") por(caixa(tl * 0.86, 0.45, tl * 0.86, 0, ry, 0), s.corCoruchéu || cor2, { em: [x, 0, z], ordem: 0.1 });
      por(cg, ch === "bulbo" ? cor2 : (s.corCoruchéu || tel), { em: [x, 0, z], ordem: 0.1 });
      // (o cupulim da Matriz de Icó tem um pináculo em cada canto da torre)
      if (s.torrePinaculos) for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pinaculo(por, x + px * (tl / 2 - 0.1), ry, z + pz * (tl / 2 - 0.1), 1.3, cor2, 0.12);
      const ct = ry + (ch === "bulbo" ? tl : ch === "cupula" ? tl * 0.62 + 0.4 : ch === "agulha" ? tl * (s.agulha || 1.7) : tl * 0.75);
      for (const c of cruz(1.6, x, ct - 0.05, z, 0.16)) por(c, "ferro", { ordem: 0.14 });
      if (ct + 1.6 > topo) { topo = ct + 1.6; alto = [x, z]; }
    }
    return alto ? { topo, x: alto[0], z: alto[1] } : topo;
  }
  // teatro de fachada neoclássica (o Teatro da Ribeira dos Icós, de 1860, na foto de c. 1900 e nas de hoje): térreo com
  // cinco portas em arco pleno entre colunas duplas, terraço com balaustrada na largura toda, andar recuado com três
  // vãos entre pilastras e frontão triangular com três acrotérios
  function teatro(s, por) {
    const W = s.larg || 22, D = s.fundo || 20, h1 = 5.2, h2 = 10.4, w2 = s.largAndar || W * 0.56, rec = 2.8, corP = s.cor || "amarelo", c2 = s.cor2 || "cal2";
    por(caixa(W, h1 + 0.6, D, 0, -0.6, 0), corP, { ao: 2.4 });
    const nv = (s.terreo || "AAAAA").length, Wv = W - 1.6, passo = Wv / nv;
    vaos(por, s.terreo || "AAAAA", Wv, D / 2, 0, s.porta || "portaVerde", s.acesas, c2);
    for (let i = 0; i <= nv; i++) {
      const xb = -Wv / 2 + i * passo;
      for (const dx of [-0.42, 0.42]) {
        por(caixa(0.8, 0.9, 0.8, xb + dx, 0, D / 2 + 0.35), corP, { ordem: 0.03 });
        por(new T3.CylinderGeometry(0.25, 0.29, h1 - 1.3, 8).translate(xb + dx, 0.9 + (h1 - 1.3) / 2, D / 2 + 0.35), c2, { ordem: 0.04 });
      }
    }
    por(caixa(W + 0.4, 0.5, D + 0.4, 0, h1 - 0.4, 0.2), c2, { ordem: 0.04 }); // a cornija sobre a arcada
    por(caixa(W - 0.2, 0.08, D - 0.2, 0, h1 + 0.1, 0), "pedra", { ordem: 0.04 }); // o piso do terraço
    for (const [x, w] of [[0, W - 0.2]]) { por(caixa(w, 1.0, 0.25, x, h1 + 0.1, D / 2 - 0.05), c2, { ordem: 0.05 }); }
    for (const sx of [-1, 1]) por(caixa(0.25, 1.0, D - rec - 0.4, sx * (W / 2 - 0.2), h1 + 0.1, (rec - 0.4) / -2 + 0.2), c2, { ordem: 0.05 });
    // o andar, recuado
    const zf = D / 2 - rec, dd = D - rec;
    por(caixa(w2, h2 - h1, dd, 0, h1, zf - dd / 2), corP, { ordem: 0.05 });
    vaos(por, s.andar || "JJJ", w2 - 1.6, zf, h1, s.porta || "portaVerde", s.acesas2, c2);
    for (let i = 0; i < 4; i++) por(caixa(0.55, h2 - h1, 0.3, -w2 / 2 + 0.28 + (i * (w2 - 0.56)) / 3, h1, zf + 0.1), c2, { ordem: 0.06 });
    por(caixa(w2 + 0.5, 0.5, dd + 0.4, 0, h2, zf - dd / 2 + 0.2), c2, { ordem: 0.06 });
    const fh = w2 * 0.2;
    por(frontao("triangular", w2 + 0.4, fh, 0.5), corP, { em: [0, h2 + 0.5, zf - 0.1], ordem: 0.07 });
    for (const [ax, ay] of [[-(w2 / 2), h2 + 0.5], [w2 / 2, h2 + 0.5], [0, h2 + 0.5 + fh - 0.2]]) pinaculo(por, ax, ay, zf + 0.1, 0.9, c2, 0.09);
    const tn = duasAguas(dd, w2, h2 + 0.5, fh / w2, 0.3, 0.05); const rot = new T3.Matrix4().makeRotationY(Math.PI / 2).setPosition(0, 0, zf - dd / 2);
    por(tn.telhado, s.telha || "telha", { m: rot, ordem: 0.07 }); por(tn.cume, "cumeeira", { m: rot, ordem: 0.07 });
    return h2 + 0.5 + fh + 1;
  }
  function capela(s, por) { return igreja({ larg: 7.5, fundo: 13, alt: 6.4, torres: 0, frontao: "curvo", capelaFundo: 4.5, coro: "j", portas: "p", ...s }, por); }
  function cruzeiro(s, por) {
    const a = s.alt || 6;
    if (s.pedestal === "redondo") { // o de Icó: base oitavada, tambor e cúpula caiados, cruz de ferro com resplendor
      por(new T3.CylinderGeometry(2.1, 2.3, 0.6, 8).translate(0, 0.3, 0), "cal", { ao: 0.5 });
      por(new T3.CylinderGeometry(1.6, 1.7, 1.3, 16).translate(0, 1.25, 0), "cal", {});
      const cup = new T3.LatheGeometry([[0, 0], [1.7, 0], [1.5, 0.6], [1.0, 1.15], [0.45, 1.4], [0.3, 1.55], [0, 1.6]].map(([u, v]) => new T3.Vector2(u, v)), 16); cup.translate(0, 1.9, 0); por(cup, "cal", { ordem: 0.03 });
      for (const c of cruz(a, 0, 3.4, 0, 0.3)) por(c, s.corCruz || "madeira", { ordem: 0.06 });
      for (let i = 0; i < 8; i++) { const g = caixa(0.08, 1.4, 0.08, 0, 0, 0); g.translate(0, 0.25, 0); g.rotateZ((i * Math.PI) / 4); g.translate(0, 3.4 + a * 0.68 + 0.1, 0.1); por(g, "ferro", { ordem: 0.07 }); }
      return a + 3.4;
    }
    if (s.pedestal === "piramide") { // o de Tauá: pedestal caiado em tronco de pirâmide, cruz escura com resplendor
      por(new T3.CylinderGeometry(1.0, 1.7, 2.0, 4, 1).rotateY(Math.PI / 4).translate(0, 1.0, 0), s.cor || "cal", { ao: 0.6 });
      for (const c of cruz(a, 0, 2.0, 0, 0.3)) por(c, s.corCruz || "madeira", { ordem: 0.06 });
      for (let i = 0; i < 12; i++) { const g = caixa(0.07, 1.2, 0.07, 0, 0, 0); g.translate(0, 0.2, 0); g.rotateZ((i * Math.PI) / 6); g.translate(0, 2.0 + a * 0.68 + 0.1, 0.12); por(g, "ferro", { ordem: 0.07 }); }
      return a + 2.0;
    }
    por(caixa(2.6, 0.5, 2.6), "pedra", { ao: 0.5 }); por(caixa(1.7, 0.5, 1.7, 0, 0.5, 0), "pedra", {}); por(caixa(1.0, 0.6, 1.0, 0, 1.0, 0), s.cor || "cal", {});
    for (const c of cruz(a, 0, 1.5, 0, 0.32)) por(c, s.corCruz || "madeira", { ordem: 0.05 });
    return a + 1.5;
  }
  // árvores de maquete: copa e tronco, sem folha desenhada (juazeiro, que fica verde na seca; oiti; mangueira)
  function arvore(s, por) {
    const h = s.alt || 6, r = s.raio || 2.6;
    por(new T3.CylinderGeometry(0.22, 0.34, h * 0.55, 6).translate(0, h * 0.275, 0), "tronco", { ordem: 0.1 });
    const copa = new T3.IcosahedronGeometry(r, 1); copa.scale(1, s.achatada ?? 0.72, 1); copa.translate(0, h - r * 0.55, 0);
    por(copa, s.cor || "copa", { ordem: 0.15 });
    return h + r * 0.2;
  }
  // carnaúba: estipe fina e alta, leque de folhas no alto (as margens dos rios do Jaguaribe e do Salgado)
  function carnauba(s, por) {
    const h = s.alt || 10;
    por(new T3.CylinderGeometry(0.22, 0.32, h, 6).translate(0, h / 2, 0), "tronco", { ordem: 0.1 });
    const n = 9, tris = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (s.giro || 0) * 0.017, ca = Math.cos(a), sa = Math.sin(a), L = 3.1, b = 1.05;
      const p0 = [0, h, 0], p1 = [ca * L - sa * b, h + 0.6, sa * L + ca * b], p2 = [ca * L * 1.1, h - 0.4, sa * L * 1.1], p3 = [ca * L + sa * b, h + 0.6, sa * L - ca * b];
      tris.push([p0, p1, p2], [p0, p2, p3]);
    }
    por(faces(tris), s.cor || "copa2", { ordem: 0.2 });
    return h + 1;
  }
  // muro baixo de taipa (quintais, adro)
  function muro(s, por) { por(caixa(s.larg || 10, s.alt || 1.6, 0.4), s.cor || "cal", { ao: 1.2 }); return s.alt || 1.6; }
  // barraca de feira: quatro paus e uma coberta de lona
  function barraca(s, por) {
    const w = s.larg || 3, d = s.fundo || 2.4, h = 2.3;
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) por(caixa(0.12, h, 0.12, x * (w / 2 - 0.1), 0, z * (d / 2 - 0.1)), "madeira", {});
    por(faces(quad([-w / 2 - 0.2, h - 0.2, d / 2 + 0.3], [w / 2 + 0.2, h - 0.2, d / 2 + 0.3], [w / 2 + 0.2, h + 0.5, -d / 2], [-w / 2 - 0.2, h + 0.5, -d / 2])), s.cor || "palha", { ordem: 0.1 });
    por(caixa(w * 0.8, 0.8, d * 0.6, 0, 0, 0), "madeira", {});
    return h + 0.5;
  }
  // ---------- o campo: fazenda, curral, açude, roça ----------
  // curral de estacas: mourões cravados lado a lado, de alturas desiguais, com a porteira de tábuas na frente
  function curral(s, por) {
    const w = s.larg || 18, d = s.fundo || 14, h = s.alt || 2.1, e = 0.55, vao = s.porteira ?? 3.2;
    const lados = [[[-w / 2, d / 2], [w / 2, d / 2]], [[w / 2, d / 2], [w / 2, -d / 2]], [[w / 2, -d / 2], [-w / 2, -d / 2]], [[-w / 2, -d / 2], [-w / 2, d / 2]]];
    let k = (s.x || 0) * 7 + (s.z || 0) * 3;
    lados.forEach(([a, b], li) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / e)), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) * L) / n, x = a[0] + ux * t, z = a[1] + uz * t; k++;
        if (li === 0 && Math.abs(x) < vao / 2) continue;
        const hh = h * (0.78 + 0.3 * fixo(k)), lw = (L / n) * 0.9;
        por(Math.abs(ux) > 0.5 ? caixa(lw, hh, 0.3, x, 0, z) : caixa(0.3, hh, lw, x, 0, z), k % 3 ? "estaca" : "estaca2", { ao: 0.8 });
      }
    });
    if (vao > 0) {
      for (const sx of [-1, 1]) por(caixa(0.4, h + 0.3, 0.4, sx * (vao / 2 + 0.1), 0, d / 2), "estaca2", { ordem: 0.02 });
      for (let i = 0; i < 4; i++) por(caixa(vao, 0.2, 0.12, 0, 0.35 + i * 0.4, d / 2 + 0.1), s.corPorteira || "madeira", { ordem: 0.04 });
    }
    return h * 1.08;
  }
  // telheiro aberto de pilares (o engenho de rapadura): pilares quadrados, telhado de telha e, dentro, a fornalha
  // comprida com os tachos e a moenda
  function telheiro(s, por) {
    const w = s.larg || 12, d = s.fundo || 8, h = s.alt || 3.3, nx = Math.max(2, Math.round(w / 3.6) + 1);
    for (const sz of [-1, 1]) for (let i = 0; i < nx; i++) por(caixa(0.5, h - 0.12, 0.5, -w / 2 + 0.25 + (i * (w - 0.5)) / (nx - 1), 0, sz * (d / 2 - 0.25)), s.cor || "cal", { ao: 1 });
    const t = s.telhado === "duas" ? duasAguas(w, d, h, 0.3, 0.6, 0.4) : quatroAguas(w, d, h, 0.3, 0.6);
    por(t.telhado, s.telha || "telha", { ordem: 0.05 }); if (t.cume) por(t.cume, "cumeeira", { ordem: 0.05 });
    if (s.dentro === "engenho") {
      por(caixa(w * 0.6, 1.1, 1.6, 0, 0, -d * 0.15), "barro", { ao: 0.6 });
      for (let i = 0; i < 4; i++) por(new T3.CylinderGeometry(0.55, 0.45, 0.25, 10).translate(-w * 0.24 + (i * w * 0.48) / 3, 1.12, -d * 0.15), "ferro", { ordem: 0.03 });
      por(new T3.CylinderGeometry(0.35, 0.35, 1.6, 8).translate(w * 0.32, 0.8, d * 0.18), "madeira", { ordem: 0.03 });
    }
    return t.topo;
  }
  // aterro da estrada de ferro: barro de seção trapezoidal, com o lastro e os dois trilhos no alto
  function aterro(s, por) {
    const L = s.larg || 60, h = s.alt || 4, b = s.base || 16, c = s.coroa || 4;
    const sh = new T3.Shape([new T3.Vector2(-b / 2, -0.6), new T3.Vector2(b / 2, -0.6), new T3.Vector2(c / 2, h), new T3.Vector2(-c / 2, h)]);
    const g = new T3.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-L / 2, 0, 0);
    por(g, s.cor || "barro", { ao: 1.5 });
    por(caixa(L, 0.2, c * 0.7, 0, h, 0), "pedra", { ordem: 0.03 });
    for (const sz of [-0.55, 0.55]) por(caixa(L, 0.16, 0.18, 0, h + 0.2, sz), "ferro", { ordem: 0.04 });
    return h;
  }
  // pedra solta, lajedo ou serrote: um sólido de faces, deformado sempre do mesmo jeito
  function pedra(s, por) {
    const r = s.raio || 3, g = new T3.IcosahedronGeometry(r, s.detalhe ?? 1), p = g.attributes.position, v = new T3.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = Math.round(v.x * 7) * 31 + Math.round(v.y * 7) * 17 + Math.round(v.z * 7) * 7 + (s.semente || 0); v.multiplyScalar(0.82 + 0.32 * fixo(k)); p.setXYZ(i, v.x, v.y, v.z); }
    g.scale(s.sx || 1, s.sy || 0.7, s.sz || 1); g.rotateY(((s.giro2 || 0) * Math.PI) / 180); g.computeVertexNormals();
    g.translate(0, r * (s.sy || 0.7) * 0.55, 0);
    por(g, s.cor || "granito", { ao: r * 0.5 });
    return r * (s.sy || 0.7) * 1.5;
  }
  // gado pé-duro: corpo, cabeça e pernas (do tamanho de um boi, que na maquete é um grão)
  function gado(s, por) {
    const c = s.cor || "boi";
    por(caixa(1.7, 0.72, 0.62, 0, 0.62, 0), c, {});
    por(caixa(0.46, 0.42, 0.34, 1.02, 0.95, 0), c, { ordem: 0.02 });
    for (const [x, z] of [[-0.65, -0.2], [-0.65, 0.2], [0.65, -0.2], [0.65, 0.2]]) por(caixa(0.14, 0.64, 0.14, x, 0, z), c, {});
    for (const sz of [-1, 1]) por(caixa(0.08, 0.08, 0.36, 1.1, 1.36, sz * 0.2), "cal2", { ordem: 0.03 });
    return 1.5;
  }
  // mandacaru: o tronco e os braços que sobem
  function mandacaru(s, por) {
    const h = s.alt || 4.5, c = s.cor || "mandacaru";
    por(new T3.CylinderGeometry(0.24, 0.3, h, 7).translate(0, h / 2, 0), c, {});
    const bracos = s.bracos || [[1, 0.42, 0.55], [-1, 0.55, 0.45], [0.3, 0.62, 0.35]];
    bracos.forEach(([dir, y0, alt], i) => {
      const a = dir * 1.2 + i, cx = Math.cos(a), cz = Math.sin(a), sai = 0.85;
      por(new T3.CylinderGeometry(0.17, 0.17, sai, 6).rotateZ(Math.PI / 2).rotateY(-a).translate(cx * sai / 2, h * y0, cz * sai / 2), c, { ordem: 0.05 });
      por(new T3.CylinderGeometry(0.18, 0.2, h * alt, 7).translate(cx * sai, h * y0 + (h * alt) / 2, cz * sai), c, { ordem: 0.05 });
    });
    return h;
  }
  // ponte de ferro de treliça sobre pilares de alvenaria (a ponte ferroviária de Iguatu, de 1916, de dois vãos):
  // banzo de baixo reto, banzo de cima em arco poligonal, montantes e diagonais, o tabuleiro com os trilhos
  function ponte(s, por) {
    const nv = s.vaos || 2, V = s.vao || 40, hp = s.alt || 6, ht = s.trelica || 7, lw = s.largura || 5, e = s.perfil || 0.6, cor = s.cor || "aco";
    const W = nv * V, barra = (x1, y1, x2, y2, z) => { const L = Math.hypot(x2 - x1, y2 - y1), g = caixa(L + e * 0.6, e, e, 0, -e / 2, 0); g.rotateZ(Math.atan2(y2 - y1, x2 - x1)); g.translate((x1 + x2) / 2, (y1 + y2) / 2, z); return g; };
    for (let i = 0; i <= nv; i++) { const x = -W / 2 + i * V, fim = i === 0 || i === nv; por(caixa(fim ? 3 : 2.4, hp, lw + 2, x, 0, 0), s.corPilar || "cantaria", { ao: 1.5 }); }
    for (let v = 0; v < nv; v++) {
      const x0 = -W / 2 + v * V, np = s.paineis || 8, P = [];
      for (let k = 0; k <= np; k++) { const u = k / np, x = x0 + u * V, y = hp + 0.4 + (k === 0 || k === np ? 0 : ht * (0.62 + 0.38 * (1 - (2 * u - 1) ** 2))); P.push([x, y]); }
      for (const z of [-lw / 2, lw / 2]) {
        por(barra(x0, hp + 0.4, x0 + V, hp + 0.4, z), cor, { ordem: 0.1 });
        for (let k = 0; k < np; k++) {
          por(barra(P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], z), cor, { ordem: 0.12 });
          if (k > 0) por(barra(P[k][0], hp + 0.4, P[k][0], P[k][1], z), cor, { ordem: 0.12 });
          const m = k < np / 2; por(barra(m ? P[k][0] : P[k + 1][0], m ? P[k][1] : P[k + 1][1], m ? P[k + 1][0] : P[k][0], hp + 0.4, z), cor, { ordem: 0.13 });
        }
      }
      for (let k = 1; k < np; k++) por(caixa(e * 0.7, e * 0.7, lw, P[k][0], P[k][1] - e, 0), cor, { ordem: 0.14 });
      por(caixa(V, 0.5, lw, x0 + V / 2, hp, 0), "madeira", { ordem: 0.1 });
      for (const sz of [-0.55, 0.55]) por(caixa(V, 0.16, 0.18, x0 + V / 2, hp + 0.5, sz), "ferro", { ordem: 0.11 });
    }
    return hp + ht + 0.6;
  }
  // carnaubal: as palmeiras em faixa na várzea, de alturas desiguais (posição e altura fixas, não sorteadas a cada vez)
  function carnaubal(s, por) {
    const w = s.larg || 40, d = s.fundo || 14, n = s.n || Math.round((w * d) / 60);
    let topo = 0;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + w * fixo(i * 3 + 1), z = -d / 2 + d * fixo(i * 7 + 2), h = (s.alt || 9) * (0.7 + 0.5 * fixo(i * 5 + 3));
      topo = Math.max(topo, carnauba({ alt: h, giro: fixo(i) * 360 }, (g, c, o = {}) => por(g.translate(x, 0, z), c, o)));
    }
    return topo;
  }
  // serrote de paredões: a planta (pontos x, z) levantada em paredes quase a prumo, com o topo irregular (o Serrote
  // Quinamuiú, junto de Tauá)
  function serrote(s, por) {
    const base = s.pontos || [[-30, -8], [-6, -13], [26, -8], [34, 4], [8, 11], [-28, 8]], h = s.alt || 14, pts = [];
    // cada lado em pedaços de uns 4 m, para o topo e as paredes quebrarem em muitas faces
    base.forEach((a, i) => { const b = base[(i + 1) % base.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < n; k++) pts.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
    const sh = new T3.Shape(pts.map(([x, z]) => new T3.Vector2(x, -z)));
    const g = new T3.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    let cx = 0, cz = 0; for (const [x, z] of pts) { cx += x / pts.length; cz += z / pts.length; }
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < h * 0.5) { p.setY(i, y - 0.8); continue; }
      const k = Math.round(x * 3) * 31 + Math.round(z * 3) * 17 + (s.semente || 0);
      const f = 0.84 + 0.1 * fixo(k + 5); p.setXYZ(i, cx + (x - cx) * f, h * (0.74 + 0.32 * fixo(k)), cz + (z - cz) * f);
    }
    g.computeVertexNormals();
    por(g, s.cor || "arenito", { ao: h * 0.4 });
    return h * 1.1;
  }
  const PECAS = { serrote, ponte, carnaubal, casa, sobrado, igreja, capela, teatro, cruzeiro, arvore, carnauba, muro, barraca, curral, telheiro, aterro, pedra, gado, mandacaru };
  // uma fileira de casas geminadas, da esquerda para a direita, coladas parede com parede (o casario das ruas)
  function desdobrar(predios) {
    const out = [];
    for (const p of predios) {
      if (p.tipo !== "fileira") { out.push(p); continue; }
      const g = ((p.giro || 0) * Math.PI) / 180, cg = Math.cos(g), sg = Math.sin(g);
      const total = p.casas.reduce((s, c) => s + c.larg, 0);
      let x0 = -total / 2;
      for (const c of p.casas) {
        const cx = x0 + c.larg / 2; x0 += c.larg;
        out.push({ tipo: "casa", fundo: p.fundo, ...c, x: p.x + cx * cg, z: p.z - cx * sg, giro: (p.giro || 0) + (c.giro || 0) });
      }
    }
    return out;
  }

  // ---------- chão: largos e ruas de terra batida, recortados à mão e assentados no relevo ----------
  // (em passos, como a vila: o chão grande de uma vila tem uns 4 mil triângulos)
  function* chao(pontos, paraMundo, altura, elev, esmaece = 6) {
    const shape = new T3.Shape(pontos.map(([x, z]) => new T3.Vector2(x, z)));
    let g = new T3.ShapeGeometry(shape); g = g.toNonIndexed();
    let tri = []; const p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) tri.push([0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k)]));
    // divide os triângulos grandes, para o chão acompanhar o relevo
    for (let rodada = 0; rodada < 6; rodada++) {
      const novo = []; let dividiu = false;
      for (const [a, b, c] of tri) {
        const L = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(c[0] - a[0], c[1] - a[1]));
        if (L < 4.5) { novo.push([a, b, c]); continue; }
        dividiu = true; const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], ab = m(a, b), bc = m(b, c), ca = m(c, a);
        novo.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      }
      tri = novo; if (!dividiu) break;
      yield;
    }
    const pos = new Float32Array(tri.length * 9), col = new Float32Array(tri.length * 12); let k = 0, q = 0; const v = new T3.Vector3();
    const borda = (x, z) => { let d = Infinity; for (let i = 0; i < pontos.length; i++) { const a = pontos[i], b = pontos[(i + 1) % pontos.length], ab = [b[0] - a[0], b[1] - a[1]], L2 = ab[0] * ab[0] + ab[1] * ab[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * ab[0] + (z - a[1]) * ab[1]) / L2)); d = Math.min(d, Math.hypot(x - a[0] - ab[0] * t, z - a[1] - ab[1] * t)); } return d; };
    for (let j = 0; j < tri.length; j++) {
      const t = tri[j];
      for (const [x, z] of [t[0], t[2], t[1]]) {
        paraMundo(x, z, v); pos[k++] = v.x; pos[k++] = altura(v.x, v.z) + elev; pos[k++] = v.z;
        col[q++] = 1; col[q++] = 1; col[q++] = 1; col[q++] = S(0, esmaece, borda(x, z));
      }
      if (j % 300 === 299) yield;
    }
    const out = new T3.BufferGeometry(); out.setAttribute("position", new T3.BufferAttribute(pos, 3)); out.setAttribute("color", new T3.BufferAttribute(col, 4)); out.computeVertexNormals();
    return out;
  }

  // ---------- montar uma vila a partir do arquivo dela ----------
  // Em passos: um prédio, um pedaço de chão de cada vez. Quem chama pode parar entre um passo e outro e devolver a
  // vez ao navegador (a página monta as vilas assim, nos intervalos livres, sem travar a rolagem nem o voo); montar()
  // faz tudo de uma vez.
  function montar(def, opcoes) { const g = montarPassos(def, opcoes); let r; do r = g.next(); while (!r.done); return r.value; }
  function* montarPassos(def, { centro, altura, sombras, giro = 0 }) {
    const E = def.escala || 0.025, V = def.vertical || 1.3, rotV = (((def.giro ?? 0) + giro) * Math.PI) / 180;
    const cR = Math.cos(rotV), sR = Math.sin(rotV);
    const paraMundo = (x, z, out) => out.set(centro.x + (x * cR + z * sR) * E, 0, centro.z + (-x * sR + z * cR) * E);
    const corpo = Montador(), luzes = Montador();
    const origem = def.origem || [0, 0];
    const predios = desdobrar(def.predios);
    let maxD = 1; for (const p of predios) maxD = Math.max(maxD, Math.hypot(p.x - origem[0], p.z - origem[1]));
    let alturaMax = 0; const pontoAlto = new T3.Vector3().copy(centro);
    const tmp = new T3.Vector3(), base = new T3.Vector3();
    for (const p of predios) {
      const fn = PECAS[p.tipo]; if (!fn) continue;
      // o chão do prédio: o ponto mais baixo do relevo sob ele, para nenhuma parede ficar no ar
      const r = Math.max(p.larg || 4, p.fundo || 4) * 0.5;
      let y = Infinity;
      for (const [dx, dz] of [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]]) { paraMundo(p.x + dx, p.z + dz, tmp); y = Math.min(y, altura(tmp.x, tmp.z)); }
      paraMundo(p.x, p.z, base); base.y = y - 0.004;
      const rot = rotV + ((p.giro || 0) * Math.PI) / 180;
      const M = new T3.Matrix4().compose(base, new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0, 1, 0), rot), new T3.Vector3(E, E * V, E));
      const ordemP = p.ordem ?? Math.min(1, (Math.hypot(p.x - origem[0], p.z - origem[1]) / maxD) * 0.92);
      const por = (geo, c, o = {}) => {
        let m = M;
        if (o.m) m = M.clone().multiply(o.m);
        if (o.em) m = M.clone().multiply(new T3.Matrix4().makeTranslation(o.em[0], o.em[1], o.em[2]));
        (o.luz ? luzes : corpo).add(geo, m, c, base, Math.min(1, ordemP + (o.ordem || 0)), o.ao || 0);
        geo.dispose && geo.dispose();
      };
      const res = fn(p, por) || 0, topo = typeof res === "object" ? res.topo : res;
      if (base.y - centro.y + topo * E * V > alturaMax) {
        alturaMax = base.y - centro.y + topo * E * V;
        // o ponto exato do topo (a cruz da torre, que fica num canto da igreja), ou o meio do prédio
        if (typeof res === "object") pontoAlto.set(res.x, topo, res.z).applyMatrix4(M); else pontoAlto.set(base.x, base.y + topo * E * V, base.z);
      }
      yield;
    }
    yield;
    const u = { value: 0 };
    const grupo = new T3.Group(); grupo.visible = false;
    const mCorpo = crescente(new T3.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, side: T3.DoubleSide }), u);
    const gCorpo = corpo.geometria(); yield;
    const corpoM = new T3.Mesh(gCorpo, mCorpo);
    corpoM.castShadow = corpoM.receiveShadow = !!sombras;
    if (sombras) corpoM.customDepthMaterial = crescente(new T3.MeshDepthMaterial(), u);
    corpoM.frustumCulled = false; grupo.add(corpoM);
    let mLuz = null;
    if (!luzes.vazio()) { mLuz = crescente(new T3.MeshBasicMaterial({ vertexColors: true }), u); const lm = new T3.Mesh(luzes.geometria(), mLuz); lm.frustumCulled = false; grupo.add(lm); }
    yield;
    // o chão dos largos e das ruas aparece antes dos prédios, como o risco da vila no papel
    const mChao = new T3.MeshStandardMaterial({ color: COR.terra, vertexColors: true, roughness: 1, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    for (const c of def.chao || []) {
      const m = new T3.Mesh(yield* chao(c.pontos, paraMundo, altura, 0.012 + (c.camada || 0) * 0.006, c.esmaece || 6), c.cor ? mChao.clone() : mChao);
      m.userData.chao = c.opacidade || 0.7;
      if (c.cor) m.material.color.set(COR[c.cor] || c.cor);
      m.receiveShadow = !!sombras; m.renderOrder = 2; grupo.add(m);
      yield;
    }
    return {
      grupo, altura: alturaMax, pontoAlto, // o alto do prédio mais alto: é ali que o nome da vila se pendura
      crescer(g) {
        u.value = g; grupo.visible = g > 0.002;
        const op = S(0, 0.3, g);
        grupo.children.forEach((m) => { if (m.userData.chao) m.material.opacity = op * m.userData.chao; });
      },
    };
  }
  return { montar, montarPassos, COR };
};
