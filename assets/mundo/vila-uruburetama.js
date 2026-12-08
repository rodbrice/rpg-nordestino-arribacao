// Sertão de Cinzas · a Serra de Uruburetama em miniatura, pela povoação de Santa Cruz (Itapajé desde 1938), no alto da
// serra, como seria entre 1890 e 1930. Medidas em metros; x para a direita e z para a frente, de quem olha a Matriz.
// Fontes (créditos no rodapé e em referencias/fontes.md):
// - a Matriz de São Francisco, "com sua linda tôrre medindo 36 metros de altura, construída ... de 1870 a 1878"
//   (IBGE, Enciclopédia dos Municípios Brasileiros, v. XVI, 1959, p. 297; as mesmas datas que a Enciclopédia dá para a
//   Matriz de Uruburetama, o que pode ser erro de cópia): torre única no eixo da fachada, com relógio, sineira e
//   agulha, nave e corredores; a foto dos anos 1950 na p. 296 mostra essa torre (o bloco moderno que hoje fica na
//   frente não entra);
// - o cruzeiro grande de madeira: o capuchinho Frei Vidal da Penha, no fim do século XVIII, deixava "uma cruz imensa"
//   por onde passava, e em Santa Cruz "foi plantada uma cruz de madeira" (p. 292);
// - a Pedra do Frade, o pináculo de granito "a cêrca de 5 quilômetros da sede", com uns 250 m de altura (p. 298):
//   aqui posta na direção real dela (oés-noroeste), mas bem mais perto e muito menor, para caber na maquete;
// - um sítio da encosta: casa de morada, engenho de moer cana e canavial, como a "casa de moradia e engenho de moer
//   cana" que um padre tinha na serra em 1761 (Enciclopédia, p. 548, em Uruburetama); o telheiro do engenho segue a
//   foto de um engenho de rapadura em Barbalha. Não achei fonte do café na serra antes de 1930: ele não entra;
// - a mata das encostas, que faz da serra um brejo no meio do sertão.
// O relevo em volta é o real (a serra sobe atrás, até os 1.081 m da Serra do Coquinho). As cores são as de hoje.
(window.ARRIBACAO_VILAS = window.ARRIBACAO_VILAS || {}).uruburetama = {
  escala: 0.032, vertical: 1.3, origem: [0, -50],
  chao: [
    { cor: "terra", opacidade: 0.5, esmaece: 18, pontos: [[-92, -100], [-20, -110], [44, -104], [94, -80], [100, 0], [90, 70], [24, 84], [-44, 78], [-96, 50], [-100, -30]] },
    // a praça da Matriz e as ruas que descem a encosta
    { cor: "lajedo", camada: 1, opacidade: 0.8, esmaece: 3, pontos: [[-20, -30], [20, -30], [20, 16], [-20, 16]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[-46, -34], [-38, -34], [-30, 70], [-38, 70]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[38, -34], [46, -34], [52, 60], [44, 60]] },
    // o canavial do sítio, na encosta da direita
    { cor: "cana", camada: 1, opacidade: 0.75, esmaece: 7, pontos: [[58, 0], [96, -8], [100, 50], [62, 56]] },
  ],
  predios: [
    // a Matriz de São Francisco, com a torre de 36 m
    { tipo: "igreja", x: 0, z: -50, larg: 15, fundo: 34, alt: 9.5, torres: 1, torreLado: "centro", torreLarg: 4.6, torreAlt: 29, torreVaos: "P", torreVaosY: 0,
      coruchéu: "agulha", agulha: 1.5, torrePinaculos: true, relogio: true, frontao: "triangular", frontaoAlt: 3, portas: "p.p", coro: "j.j", vaosLarg: 12,
      corredores: true, corredorLarg: 3.5, cor: "cal2", cor2: "amarelo", porta: "portaVerde" },
    // o casario
    { tipo: "fileira", x: -28, z: -8, giro: 90, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde" },
      { larg: 9, cor: "amarelo", vaos: "jpj", porta: "porta", telhado: "platibanda", cornija: "cal2" },
      { larg: 8, cor: "cal", vaos: "pj", porta: "portaAzul" },
      { larg: 9, cor: "rosa", vaos: "jpj", porta: "porta" } ] },
    { tipo: "fileira", x: 28, z: -8, giro: -90, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "porta", telhado: "quatro" },
      { larg: 9, cor: "verde", vaos: "jpj", porta: "portaVerde" },
      { larg: 10, cor: "cal", vaos: "jpjj", porta: "portaAzul" } ] },
    { tipo: "fileira", x: 28, z: 34, giro: -90, fundo: 12, casas: [
      { larg: 9, cor: "creme", vaos: "jpj", porta: "porta" }, { larg: 8, cor: "cal", vaos: "pj", porta: "portaVerde" }, { larg: 9, cor: "anil", vaos: "jpj" } ] },
    { tipo: "fileira", x: -28, z: 32, giro: 90, fundo: 12, casas: [
      { larg: 8, cor: "cal", vaos: "jp", porta: "portaAzul" }, { larg: 9, cor: "rosa", vaos: "jpj" } ] },
    { tipo: "fileira", x: -62, z: 36, giro: 80, fundo: 11, casas: [
      { larg: 8, cor: "cal", vaos: "jp" }, { larg: 9, cor: "creme", vaos: "jpj" }, { larg: 8, cor: "rosa", vaos: "pj", porta: "portaVerde" } ] },
    // o cruzeiro de Frei Vidal, no alto, à direita da Matriz
    { tipo: "pedra", x: 56, z: -66, raio: 8, sx: 1.3, sy: 0.4, sz: 1.1, cor: "granito2", ordem: 0.5 },
    { tipo: "cruzeiro", x: 56, z: -66, alt: 10, ordem: 0.55 },
    // a Pedra do Frade, a oés-noroeste
    { tipo: "pedra", x: -82, z: -58, raio: 9, sx: 0.75, sy: 3.4, sz: 0.65, detalhe: 2, cor: "granito", ordem: 0.6, semente: 11 },
    { tipo: "pedra", x: -78, z: -50, raio: 10, sx: 1.6, sy: 0.7, sz: 1.2, detalhe: 1, cor: "granito2", ordem: 0.58, semente: 5 },
    // o sítio: casa de morada, engenho e canavial
    { tipo: "casa", x: 74, z: -14, giro: -15, larg: 13, fundo: 9, alt: 4, cor: "cal", telhado: "quatro", vaos: "jpj", porta: "portaVerde", alpendre: { fundo: 2.8 } },
    { tipo: "telheiro", x: 80, z: 30, giro: -15, larg: 12, fundo: 8, cor: "cal", dentro: "engenho" },
    // a mata das encostas
    { tipo: "arvore", x: -50, z: -78, alt: 8, raio: 4, cor: "copa" },
    { tipo: "arvore", x: -64, z: -26, alt: 7.5, raio: 3.6, cor: "copa2" },
    { tipo: "arvore", x: 30, z: -84, alt: 8, raio: 4, cor: "copa" },
    { tipo: "arvore", x: 88, z: -50, alt: 7, raio: 3.6, cor: "copa" },
    { tipo: "arvore", x: -88, z: 10, alt: 7, raio: 3.4, cor: "copa" },
    { tipo: "arvore", x: -16, z: 12, alt: 6, raio: 2.8, cor: "copa2" },
    { tipo: "arvore", x: 16, z: 14, alt: 6, raio: 2.8, cor: "copa" },
    { tipo: "arvore", x: 30, z: 70, alt: 7, raio: 3.4, cor: "copa" },
    { tipo: "carnauba", x: -40, z: 72, alt: 9 },
  ],
};
