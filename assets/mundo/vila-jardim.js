// Sertão de Cinzas · Jardim em miniatura, como seria entre 1890 e 1930: a cidade no fundo do vale, com as encostas do Araripe
// subindo atrás (o relevo é o real; a maquete fica no ponto do vale a 620 m, a altitude que a Enciclopédia dos
// Municípios dá para a sede, uns 7 km do ponto que o ajuste do relevo dá para a cidade). Medidas em
// metros; x para a direita e z para a frente, de quem olha a Matriz. Fontes (créditos no rodapé e em
// referencias/fontes.md):
// - a Matriz de Santo Antônio, construída em 1875 e 1876 (IBGE, Enciclopédia dos Municípios Brasileiros, v. XVI,
//   1959, p. 325): duas torres com relógio, parapeito de ameias e agulha; frontão escalonado que chega à altura dos
//   parapeitos; três portas altas e três janelas de coro com balcão; nave comprida. É a forma das fotos de hoje: não
//   achei a data das ameias e das agulhas, que podem ser de uma reforma do século XX;
// - a praça diante dela e o casario térreo de telha em volta; entre as casas, uma de taipa, como a "pequena casa
//   rústica, considerada a mais antiga do lugar" que a Enciclopédia (p. 328) põe na Rua Coronel Rocha;
// - o Cruzeiro do Século, inaugurado em 31 de dezembro de 1900 no Monte Alegre (p. 325), num alto ao lado da cidade
//   (o lugar exato não foi achado);
// - o canavial no fundo do vale: a rapadura era a principal indústria da cidade (p. 327).
// As cores são as de hoje.
(window.ARRIBACAO_VILAS = window.ARRIBACAO_VILAS || {}).jardim = {
  escala: 0.032, vertical: 1.3, origem: [0, -54],
  chao: [
    { cor: "terra", opacidade: 0.5, esmaece: 18, pontos: [[-90, -100], [-24, -110], [44, -104], [92, -80], [98, 0], [84, 66], [24, 80], [-44, 76], [-94, 50], [-100, -30]] },
    // a praça diante da Matriz e as duas ruas que descem dela
    { cor: "lajedo", camada: 1, opacidade: 0.8, esmaece: 3, pontos: [[-22, -34], [22, -34], [22, 14], [-22, 14]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[-50, -40], [-42, -40], [-42, 64], [-50, 64]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[42, -40], [50, -40], [50, 64], [42, 64]] },
    { cor: "areia", camada: 1, opacidade: 0.5, esmaece: 6, pontos: [[-10, 14], [10, 14], [16, 80], [-14, 80]] },
    // o canavial no fundo do vale e a subida ao alto do cruzeiro
    { cor: "cana", camada: 1, opacidade: 0.7, esmaece: 7, pontos: [[-96, 20], [-58, 14], [-54, 72], [-90, 66]] },
    { cor: "cana", camada: 1, opacidade: 0.7, esmaece: 7, pontos: [[58, 30], [92, 22], [96, 70], [62, 74]] },
    { cor: "areia", camada: 1, opacidade: 0.45, esmaece: 5, pontos: [[50, -38], [74, -70], [82, -66], [56, -32]] },
  ],
  predios: [
    // a Matriz de Santo Antônio, na cabeça da praça
    { tipo: "igreja", x: 0, z: -54, larg: 20, fundo: 38, alt: 11, torres: 2, torreLarg: 5, torreAlt: 19, ameias: true, coruchéu: "agulha", agulha: 1.3,
      relogio: true, frontao: "escalonado", frontaoAlt: 7, portas: "PPP", coro: "JJJ", coroSacadas: true, vaosLarg: 10,
      cor: "cal2", cor2: "ocre", porta: "portaVerde" },
    // o casario dos dois lados da praça, e a casa de taipa
    { tipo: "fileira", x: -29, z: -12, giro: 90, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaAzul" },
      { larg: 8, cor: "creme", vaos: "pj", porta: "porta" },
      { larg: 10, cor: "cal", vaos: "jpjj", porta: "portaVerde", telhado: "platibanda", cornija: "ocre" },
      { larg: 9, cor: "rosa", vaos: "jpj", porta: "porta" } ] },
    { tipo: "fileira", x: 29, z: -12, giro: -90, fundo: 12, casas: [
      { larg: 9, cor: "verde", vaos: "jpj", porta: "porta" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaAzul", telhado: "quatro" },
      { larg: 8, cor: "amarelo", vaos: "pj", porta: "portaVerde" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "porta" } ] },
    { tipo: "fileira", x: -66, z: 30, giro: 90, fundo: 11, casas: [
      { larg: 8, cor: "cal", vaos: "jp" }, { larg: 9, cor: "creme", vaos: "jpj", porta: "portaAzul" }, { larg: 8, cor: "cal", vaos: "pj", porta: "portaVerde" } ] },
    { tipo: "casa", x: -66, z: 56, giro: 90, larg: 6, fundo: 6, alt: 3, cor: "taipa", vaos: "p", porta: "madeira", telha: "telha2" },
    { tipo: "fileira", x: 66, z: 4, giro: -90, fundo: 11, casas: [
      { larg: 9, cor: "rosa", vaos: "jpj" }, { larg: 8, cor: "cal", vaos: "pj", porta: "portaAzul" }, { larg: 9, cor: "cal", vaos: "jpj" } ] },
    // o Cruzeiro do Século (1900), no alto
    { tipo: "pedra", x: 80, z: -72, raio: 9, sx: 1.4, sy: 0.35, sz: 1.1, cor: "granito2", ordem: 0.5 },
    { tipo: "cruzeiro", x: 80, z: -72, alt: 8, ordem: 0.55 },
    // quintais verdes e o vale
    { tipo: "arvore", x: -18, z: 10, alt: 6, raio: 2.8, cor: "copa" },
    { tipo: "arvore", x: 18, z: 12, alt: 6, raio: 2.8, cor: "copa" },
    { tipo: "arvore", x: -44, z: -64, alt: 7, raio: 3.4, cor: "copa2" },
    { tipo: "arvore", x: 40, z: -70, alt: 7, raio: 3.2, cor: "copa" },
    { tipo: "arvore", x: -84, z: -20, alt: 6.5, raio: 3.2, cor: "copa" },
    { tipo: "arvore", x: 86, z: 0, alt: 6, raio: 3, cor: "copa2" },
    { tipo: "arvore", x: -30, z: 64, alt: 6, raio: 3, cor: "copa" },
    { tipo: "carnauba", x: 30, z: 60, alt: 8.5 },
    { tipo: "carnauba", x: -88, z: 2, alt: 9, giro: 40 },
  ],
};
