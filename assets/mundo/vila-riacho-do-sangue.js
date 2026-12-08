// Sertão de Cinzas · Riacho do Sangue em miniatura (a vila que é hoje Jaguaretama), como seria entre 1890 e 1930: uma vila
// pequena de gado, em volta da matriz da freguesia de 1784. Medidas em metros; x para a direita e z para a frente, de
// quem olha a Matriz. Fontes (créditos no rodapé e em referencias/fontes.md):
// - a Matriz de Nossa Senhora da Conceição, da freguesia criada "por Provisão de 6 de abril" de 1784 (IBGE,
//   Enciclopédia dos Municípios Brasileiros, v. XVI, 1959, pp. 309–313): torre única no eixo da fachada, com sineira e
//   remate pontudo, e nave comprida, pela foto dos anos 1950 na Enciclopédia (a única que achei); a data da
//   construção e a forma antes de 1930 não são conhecidas;
// - a praça, de lado, a leste-sudeste da Matriz (OpenStreetMap), e o casario térreo de uma vila pequena (623 habitantes
//   em 1950, p. 311);
// - o riacho, uns 540 m ao sul da Matriz (OpenStreetMap): leito seco de areia com a mata da beira;
// - fazendas de gado em volta, de casa com alpendre e curral de estacas (tipologias do sertão: fazenda Não Me Deixes,
//   em Quixadá; curral em Ibaretama).
(window.ARRIBACAO_VILAS = window.ARRIBACAO_VILAS || {})["riacho-do-sangue"] = {
  escala: 0.032, vertical: 1.3, origem: [0, -34],
  chao: [
    { cor: "terra", opacidade: 0.5, esmaece: 18, pontos: [[96, -104], [30, -112], [-40, -108], [-96, -84], [-102, 0], [-92, 70], [-24, 84], [44, 78], [98, 50], [104, -30]] },
    // a praça, de lado (a leste, à esquerda de quem olha para o sul), e a rua da Matriz
    { cor: "lajedo", camada: 1, opacidade: 0.75, esmaece: 4, pontos: [[-18, -14], [-54, -14], [-54, 22], [-18, 22]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[14, -16], [-14, -16], [-14, 70], [14, 70]] },
    // o riacho atrás da vila: leito seco de areia
    { cor: "areia", camada: 1, opacidade: 0.8, esmaece: 5, pontos: [[104, -84], [50, -92], [0, -84], [-50, -96], [-104, -92], [-104, -76], [-52, -80], [0, -70], [52, -78], [104, -70]] },
    // o terreiro da fazenda
    { cor: "areia", camada: 1, opacidade: 0.5, esmaece: 8, pontos: [[98, 8], [58, 4], [54, 56], [94, 60]] },
  ],
  predios: [
    // a Matriz de Nossa Senhora da Conceição
    { tipo: "igreja", x: 0, z: -34, larg: 12, fundo: 30, alt: 8.5, torres: 1, torreLado: "centro", torreLarg: 4, torreAlt: 19, torreVaos: "P", torreVaosY: 0,
      coruchéu: "piramide", frontao: "triangular", frontaoAlt: 2.6, portas: "p.p", coro: "j.j", vaosLarg: 9, cor: "cal", cor2: "cal2", porta: "portaAzul" },
    { tipo: "cruzeiro", x: 0, z: -6, alt: 5.5 },
    // o casario da rua e da praça
    { tipo: "fileira", x: 22, z: 26, giro: -90, fundo: 11, casas: [
      { larg: 8, cor: "cal", vaos: "jp", porta: "portaAzul" }, { larg: 9, cor: "creme", vaos: "jpj" }, { larg: 8, cor: "cal", vaos: "pj", porta: "portaVerde" },
      { larg: 9, cor: "rosa", vaos: "jpj" } ] },
    { tipo: "fileira", x: -22, z: 48, giro: 90, fundo: 11, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "porta" }, { larg: 8, cor: "amarelo", vaos: "pj", porta: "portaAzul" }, { larg: 9, cor: "cal", vaos: "jpj" } ] },
    { tipo: "fileira", x: -62, z: 4, giro: 90, fundo: 11, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde", telhado: "quatro" }, { larg: 9, cor: "rosa", vaos: "jpj" }, { larg: 8, cor: "cal", vaos: "pj" } ] },
    { tipo: "fileira", x: -36, z: -26, giro: -180, fundo: 11, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaAzul" }, { larg: 9, cor: "creme", vaos: "jpj" } ] },
    { tipo: "fileira", x: 22, z: -20, giro: -90, fundo: 11, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde" }, { larg: 8, cor: "creme", vaos: "pj" } ] },
    { tipo: "fileira", x: -64, z: 46, giro: 90, fundo: 11, casas: [
      { larg: 8, cor: "cal", vaos: "jp" }, { larg: 9, cor: "rosa", vaos: "jpj", porta: "portaAzul" } ] },
    { tipo: "casa", x: 44, z: -34, giro: -20, larg: 6, fundo: 5.5, alt: 2.9, cor: "taipa", vaos: "pj", porta: "madeira" },
    { tipo: "casa", x: -30, z: 74, giro: 10, larg: 6, fundo: 5.5, alt: 2.9, cor: "taipa2", vaos: "jp", porta: "madeira", telha: "palha" },
    // a fazenda de gado, à direita
    { tipo: "casa", x: 76, z: 10, giro: -12, larg: 16, fundo: 10, alt: 4.2, cor: "cal", telhado: "quatro", vaos: "jpjj", porta: "portaVerde", alpendre: { fundo: 3 } },
    { tipo: "curral", x: 76, z: 42, giro: -12, larg: 20, fundo: 14, corPorteira: "madeira" },
    { tipo: "gado", x: 80, z: 40, giro: -20, cor: "boi2" },
    { tipo: "gado", x: 70, z: 44, giro: 80, cor: "boi" },
    { tipo: "gado", x: 74, z: 36, giro: -140, cor: "boi3" },
    { tipo: "gado", x: 56, z: 66, giro: -60, cor: "boi" },
    // a mata da beira do riacho e as carnaúbas
    { tipo: "arvore", x: 70, z: -66, alt: 6.5, raio: 3.2, cor: "copa" },
    { tipo: "arvore", x: 24, z: -64, alt: 6, raio: 3, cor: "copa2" },
    { tipo: "arvore", x: -30, z: -70, alt: 6.5, raio: 3.2, cor: "copa" },
    { tipo: "arvore", x: -80, z: -70, alt: 6, raio: 3, cor: "copa2" },
    { tipo: "carnaubal", x: 0, z: -98, larg: 150, fundo: 12, n: 16, alt: 9 },
    { tipo: "arvore", x: -70, z: 50, alt: 5.5, raio: 2.8, cor: "caatinga" },
    { tipo: "mandacaru", x: -84, z: 30, alt: 4.4 },
  ],
};
