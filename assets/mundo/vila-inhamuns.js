// Sertão de Cinzas · o Sertão dos Inhamuns em miniatura, pela vila de São João do Príncipe (Tauá desde 1892), a terra dos
// Feitosas, como seria entre 1890 e 1930. Medidas em metros; x para a direita e z para a frente, de quem olha a
// Matriz. Fontes (créditos no rodapé e em referencias/fontes.md):
// - a Matriz de Nossa Senhora do Rosário, erguida em 1762, "em torno da qual foram construídas residências" (Feitosa,
//   dissertação, UECE, 2015, p. 46), ampliada em 1906 (segundo a Wikipédia em inglês, que cita a Diocese de
//   Crateús): fachada em três partes, sem torre alta; o corpo do meio com frontão de volutas; as alas de empena
//   para a frente, mais baixas, e os sinos em dois vãos em arco numa delas; caiada, portas azul-escuras (fotos de
//   hoje). A divisão entre o corpo antigo e as alas de 1906 é hipótese;
// - no eixo da esplanada larga, o cruzeiro: cruz escura com resplendor sobre pedestal caiado em tronco de pirâmide;
// - a Casa de Câmara e Cadeia, "fundada em 06 de janeiro de 1903" (Lopes, Em Tempo de Histórias, UnB, 2020, p. 551),
//   hoje o Museu Regional dos Inhamuns: dois pavimentos, frontão triangular com pináculos e a escada de fora com o
//   alpendrinho no patamar; as cores são as de hoje;
// - o casario térreo (nos anos 1950 a cidade tinha só três sobrados, diz a Enciclopédia dos Municípios, p. 534);
// - o Serrote Quinamuiú, de paredões avermelhados, junto da cidade (Feitosa 2015, p. 46), aqui encolhido;
// - uma fazenda de gado na saída da vila, casa de alpendre e curral de estacas: a das sesmarias dos Feitosas (1707)
//   não tem foto, e a casa segue as tipologias do sertão (fazenda Não Me Deixes, em Quixadá; curral em Ibaretama).
(window.ARRIBACAO_VILAS = window.ARRIBACAO_VILAS || {}).inhamuns = {
  escala: 0.032, vertical: 1.3, origem: [0, -58],
  chao: [
    { cor: "terra", opacidade: 0.5, esmaece: 18, pontos: [[-96, -104], [-20, -112], [50, -104], [100, -70], [104, 10], [96, 76], [30, 86], [-40, 82], [-96, 54], [-104, -30]] },
    // a esplanada larga diante da Matriz, com o cruzeiro no eixo
    { cor: "lajedo", camada: 1, opacidade: 0.75, esmaece: 4, pontos: [[-34, -40], [34, -40], [34, 52], [-34, 52]] },
    { cor: "areia", camada: 1, opacidade: 0.5, esmaece: 6, pontos: [[-12, 52], [12, 52], [18, 86], [-16, 86]] },
    // o terreiro da fazenda
    { cor: "areia", camada: 1, opacidade: 0.5, esmaece: 8, pontos: [[56, 14], [98, 8], [102, 62], [60, 66]] },
  ],
  predios: [
    // a Matriz do Rosário, na cabeça da esplanada
    { tipo: "igreja", x: 0, z: -58, larg: 11, fundo: 30, alt: 9, torres: 0, frontao: "volutas", frontaoAlt: 3.6, portas: ".Q.", coro: ".J.", vaosLarg: 6,
      cor: "cal2", cor2: "cal", porta: "portaAnil", alas: { larg: 5.5, alt: 7.2, fundo: 20, vaos: "Q", sineira: 1 } },
    { tipo: "cruzeiro", x: 0, z: -14, alt: 6, pedestal: "piramide" },
    // o casario dos lados da esplanada e a Casa de Câmara e Cadeia
    { tipo: "fileira", x: -42, z: -16, giro: 90, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaAnil" },
      { larg: 9, cor: "creme", vaos: "jpj", porta: "porta" },
      { larg: 8, cor: "cal", vaos: "pj", porta: "portaVerde" },
      { larg: 9, cor: "rosa", vaos: "jpj", porta: "porta", telhado: "quatro" } ] },
    { tipo: "sobrado", x: -42, z: 24, giro: 90, larg: 9, fundo: 13, alt: 7.6, telhado: "platibanda", frontinho: "triangular", frontinhoLarg: 9, frontinhoAlt: 2.6, pinaculos: true,
      cor: "amarelo", terreo: "jj", andar: "BB", sacada: false, cunhais: "cal2", cornija: "cal2", moldura: "cal2", porta: "portaVerde", escada: { lado: 1 } },
    { tipo: "fileira", x: 42, z: -10, giro: -90, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "porta", telhado: "quatro" },
      { larg: 10, cor: "amarelo", vaos: "jpjj", porta: "portaAnil" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde" } ] },
    { tipo: "fileira", x: 42, z: 30, giro: -90, fundo: 12, casas: [
      { larg: 8, cor: "cal", vaos: "jp", porta: "portaVerde" }, { larg: 9, cor: "creme", vaos: "jpj", porta: "portaAzul" }, { larg: 9, cor: "cal", vaos: "jpj" } ] },
    { tipo: "fileira", x: -42, z: 52, giro: 90, fundo: 12, casas: [
      { larg: 9, cor: "rosa", vaos: "jpj" }, { larg: 8, cor: "cal", vaos: "pj", porta: "portaAnil" } ] },
    { tipo: "fileira", x: -70, z: -24, giro: 90, fundo: 11, casas: [
      { larg: 8, cor: "cal", vaos: "jp" }, { larg: 9, cor: "creme", vaos: "jpj", porta: "portaAzul" }, { larg: 8, cor: "cal", vaos: "pj" } ] },
    // o Serrote Quinamuiú, atrás da vila, à esquerda
    { tipo: "serrote", x: -74, z: -96, larg: 70, fundo: 26, alt: 15, giro: 14, pontos: [[-36, -6], [-14, -13], [12, -10], [34, -4], [30, 8], [4, 12], [-22, 9], [-38, 4]], cor: "arenito", ordem: 0.6, semente: 3 },
    { tipo: "arvore", x: -50, z: -78, alt: 5, raio: 3, cor: "copa" },
    { tipo: "arvore", x: -92, z: -72, alt: 5, raio: 2.8, cor: "copa2" },
    // a fazenda de gado: casa de alpendre, curral de estacas, o gado
    { tipo: "casa", x: 78, z: 18, giro: -12, larg: 18, fundo: 10, alt: 4.2, cor: "cal", telhado: "quatro", vaos: "jpjj", porta: "portaAzul", alpendre: { fundo: 3.2 } },
    { tipo: "curral", x: 80, z: 48, giro: -12, larg: 22, fundo: 16, corPorteira: "portaAzul" },
    { tipo: "gado", x: 74, z: 46, giro: 30, cor: "boi" },
    { tipo: "gado", x: 84, z: 50, giro: -60, cor: "boi2" },
    { tipo: "gado", x: 88, z: 42, giro: 100, cor: "boi3" },
    { tipo: "gado", x: 78, z: 54, giro: 200, cor: "boi" },
    { tipo: "gado", x: 62, z: 70, giro: 150, cor: "boi2" },
    // a caatinga: juazeiros, que ficam verdes na seca, e mandacarus
    { tipo: "arvore", x: 60, z: -40, alt: 5.5, raio: 3, cor: "copa" },
    { tipo: "arvore", x: -70, z: 40, alt: 5, raio: 2.6, cor: "caatinga" },
    { tipo: "arvore", x: 96, z: -20, alt: 5, raio: 2.8, cor: "caatinga" },
    { tipo: "mandacaru", x: 52, z: 74, alt: 5 },
    { tipo: "mandacaru", x: -84, z: 10, alt: 4.2, bracos: [[1, 0.5, 0.4], [-1, 0.4, 0.5]] },
    { tipo: "mandacaru", x: 100, z: 34, alt: 4.6 },
  ],
};
