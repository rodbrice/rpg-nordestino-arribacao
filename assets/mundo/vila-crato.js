// Sertão de Cinzas · o Crato em miniatura, como seria entre 1890 e 1930, ao pé da Chapada do Araripe. Medidas em metros;
// x para a direita e z para a frente, de quem olha a Sé (a Chapada fica atrás dela). Fontes (créditos no rodapé e
// em referencias/fontes.md):
// - a Matriz, hoje Sé, de Nossa Senhora da Penha (matriz de 1768 a 1914, catedral desde 1914): duas torres com
//   relógio (o de 1863) e agulha, frontão triangular com cruz, três portas e três janelas em arco pleno, nave e
//   laterais. É assim que ela aparece numa foto de 1935 (DHDPG) publicada por Leandro Neto, Rodrigues e Silva
//   (ANAP Brasil, 2019, p. 10) e nas fotos de hoje; as cores são as de hoje;
// - a Praça da Sé, aberta diante dela, e o casario térreo de fachada contínua em volta;
// - o Seminário São José (1875), num alto à beira da cidade: bloco comprido de dois pavimentos, caiado, com a capela
//   no eixo e o frontão dela acima do telhado, como nas fotos de hoje (não se sabe se em 1890 a ala já era toda
//   desse tamanho; aqui ela é mais curta);
// - um engenho de rapadura na saída da cidade: telheiro aberto de pilares, a fornalha com os tachos, e o canavial
//   do brejo em volta (o Cariri vivia da cana; foto de engenho em Barbalha, dissertação de A. J. de Oliveira, UFC).
(window.ARRIBACAO_VILAS = window.ARRIBACAO_VILAS || {}).crato = {
  escala: 0.032, vertical: 1.3, origem: [0, -52],
  chao: [
    { cor: "terra", opacidade: 0.5, esmaece: 18, pontos: [[-96, -104], [-30, -112], [40, -104], [96, -84], [104, 0], [92, 70], [30, 84], [-40, 80], [-96, 56], [-106, -30]] },
    // a praça diante da Sé, as ruas dos lados e a subida para o Seminário
    { cor: "lajedo", camada: 1, opacidade: 0.8, esmaece: 3, pontos: [[-24, -32], [24, -32], [24, 22], [-24, 22]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[-62, -30], [-54, -30], [-54, 60], [-62, 60]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[54, -40], [62, -40], [62, 60], [54, 60]] },
    { cor: "areia", camada: 1, opacidade: 0.5, esmaece: 5, pontos: [[-54, -40], [-24, -36], [-24, -30], [-56, -32], [-74, -60], [-66, -66]] },
    // o canavial do brejo, à direita, e a estrada que sai para o Icó
    { cor: "cana", camada: 1, opacidade: 0.75, esmaece: 6, pontos: [[66, 10], [100, 4], [108, 58], [70, 66]] },
    { cor: "areia", camada: 1, opacidade: 0.5, esmaece: 8, pontos: [[-12, 22], [12, 22], [22, 84], [-20, 84]] },
  ],
  predios: [
    // a Sé, na cabeça da praça
    { tipo: "igreja", x: 0, z: -52, larg: 20, fundo: 36, alt: 11, torres: 2, torreLarg: 5, torreAlt: 22, coruchéu: "agulha", agulha: 2.2,
      relogio: true, torrePinaculos: true, frontao: "triangular", frontaoAlt: 5.5, portas: "QQQ", coro: "BBB", vaosLarg: 11,
      corredores: true, corredorLarg: 4, cor: "amarelo", cor2: "cal2", porta: "portaVerde" },
    // o casario dos dois lados da praça
    { tipo: "fileira", x: -31, z: -6, giro: 90, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde" },
      { larg: 10, cor: "rosa", vaos: "jpjj", porta: "porta", telhado: "platibanda", cornija: "cal2" },
      { larg: 9, cor: "creme", vaos: "jpj", porta: "portaAzul" },
      { larg: 9, cor: "cal", vaos: "pjj", porta: "porta", telhado: "quatro" } ] },
    { tipo: "fileira", x: 31, z: -6, giro: -90, fundo: 12, casas: [
      { larg: 9, cor: "amarelo", vaos: "jpj", porta: "porta", telhado: "quatro" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde" },
      { larg: 10, cor: "anil", vaos: "jpjj", porta: "porta" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaAzul", telhado: "platibanda", cornija: "cal2" } ] },
    { tipo: "sobrado", x: -32, z: -28, giro: 90, larg: 13, fundo: 13, alt: 8.4, telhado: "quatro", cor: "cal", terreo: "pjp", andar: "aaa",
      cunhais: "ocre", cornija: "cal2", porta: "portaVerde", moldura: "cal2" },
    // as ruas de trás
    { tipo: "fileira", x: -68, z: 22, giro: 90, fundo: 11, casas: [
      { larg: 8, cor: "cal", vaos: "jp" }, { larg: 9, cor: "rosa", vaos: "jpj" }, { larg: 8, cor: "creme", vaos: "pj", porta: "portaAzul" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde" } ] },
    { tipo: "fileira", x: 48, z: 34, giro: -90, fundo: 11, casas: [
      { larg: 9, cor: "cal", vaos: "jpj" }, { larg: 8, cor: "amarelo", vaos: "pj" }, { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde" } ] },
    { tipo: "fileira", x: 48, z: -30, giro: -90, fundo: 11, casas: [
      { larg: 9, cor: "rosa", vaos: "jpj" }, { larg: 9, cor: "cal", vaos: "jpj", porta: "portaAzul" } ] },
    // o Seminário São José, no alto, à esquerda da Sé
    { tipo: "sobrado", x: -62, z: -86, giro: 18, larg: 40, fundo: 13, alt: 8.6, telhado: "quatro", cor: "cal", terreo: "jjjjjjjjjjjj", andar: "JJJJJJJJJJJJ",
      sacada: false, cunhais: "amarelo", cornija: "amarelo", barra: "amarelo", porta: "portaVerde", moldura: "amarelo", ordem: 0.3 },
    { tipo: "igreja", x: -60, z: -77, giro: 18, larg: 9, fundo: 14, alt: 10, torres: 0, frontao: "volutas", frontaoAlt: 6, portas: ".P.", coro: ".J.",
      vaosLarg: 6, capelaMor: false, cor: "cal", cor2: "amarelo", porta: "portaVerde", ordem: 0.32 },
    // o engenho de rapadura e o canavial
    { tipo: "telheiro", x: 80, z: -4, giro: -8, larg: 14, fundo: 9, cor: "amarelo", dentro: "engenho" },
    { tipo: "casa", x: 92, z: -24, giro: -8, larg: 9, fundo: 7, alt: 3.6, cor: "cal", vaos: "jp", alpendre: { fundo: 2.6 } },
    // árvores: o Cariri é verde (mangueiras e oitis em volta da praça e nos quintais), e palmeiras no brejo
    { tipo: "arvore", x: -20, z: 14, alt: 6, raio: 2.8, cor: "copa" },
    { tipo: "arvore", x: 20, z: 12, alt: 6.5, raio: 3, cor: "copa" },
    { tipo: "arvore", x: -40, z: -60, alt: 7, raio: 3.4, cor: "copa2" },
    { tipo: "arvore", x: 40, z: -66, alt: 7.5, raio: 3.6, cor: "copa" },
    { tipo: "arvore", x: -84, z: -40, alt: 6, raio: 3, cor: "copa2" },
    { tipo: "arvore", x: 70, z: 70, alt: 6, raio: 3, cor: "copa" },
    { tipo: "carnauba", x: 64, z: 4, alt: 9 },
    { tipo: "carnauba", x: 100, z: 66, alt: 8, giro: 30 },
    { tipo: "carnauba", x: -82, z: 40, alt: 8.5, giro: 60 },
  ],
};
