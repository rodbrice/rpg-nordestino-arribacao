// Sertão de Cinzas · Icó em miniatura, como seria entre 1890 e 1930. Medidas em metros; x para a direita e z para a
// frente, de quem olha a Matriz. Cada prédio segue fotos reais e a cartilha do Iphan sobre o conjunto tombado
// (créditos no rodapé da página e em referencias/fontes.md):
// - a Matriz de Nossa Senhora da Expectação: uma torre só, à esquerda, com relógio, sineira e cupulim com quatro
//   pináculos; frontão de volutas; três portas azuis em cantaria ocre; três janelas de coro com balcão de ferro;
//   a ala da direita mais baixa. Diante dela, o cruzeiro de madeira sobre pedestal oitavado caiado;
// - a Igreja do Senhor do Bonfim (a antiga, de 1749; a nova, dos anos 1950 a 1990, não entra): torre baixa à
//   esquerda, rente à fachada, frontão curvo com óculo, portas vermelhas; o Sobrado do Barão do Crato encostado
//   nela, amarelo, de quatro águas, com sacadas de ferro;
// - a Casa de Câmara e Cadeia: dois pavimentos, frontão recortado na largura toda com três pináculos, janelas em
//   ogiva (aqui em arco) e grades no térreo;
// - o Teatro da Ribeira dos Icós (1860), do outro lado do largo: arcada térrea entre colunas duplas, terraço de
//   balaústre, andar recuado e frontão triangular, como já aparece na foto de c. 1900;
// - o casario térreo de fachada contínua, telhados da mesma altura caindo para a frente e para os fundos, alguns
//   com platibanda (os ecléticos).
// O Largo do Théberge (a Rua Larga) tem 955 m de ponta a ponta; aqui ele foi encurtado, e os prédios estão mais
// perto uns dos outros do que na cidade. As cores são as de hoje (as de 1890 a 1930 não estão documentadas).
(window.ARRIBACAO_VILAS = window.ARRIBACAO_VILAS || {}).ico = {
  escala: 0.032, vertical: 1.3, origem: [0, -62],
  chao: [
    // o chão de terra da vila, que some aos poucos no papel
    { cor: "terra", opacidade: 0.5, esmaece: 18, pontos: [[-78, -86], [-20, -98], [40, -94], [70, -80], [74, -10], [74, 56], [30, 76], [-34, 72], [-80, 50], [-86, -20]] },
    // o largo, comprido e aberto, a rua por trás da fileira da esquerda e a saída da estrada
    { cor: "lajedo", camada: 1, opacidade: 0.8, esmaece: 3, pontos: [[-22, -48], [22, -48], [22, 52], [-22, 52]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[-56, 2], [-46, 2], [-46, 60], [-56, 60]] },
    { cor: "areia", camada: 1, opacidade: 0.55, esmaece: 4, pontos: [[42, -40], [50, -40], [50, 60], [42, 60]] },
    { cor: "areia", camada: 1, opacidade: 0.5, esmaece: 8, pontos: [[-12, 52], [12, 52], [20, 86], [-20, 86]] },
  ],
  predios: [
    // a Matriz, na cabeça do largo, e o cruzeiro
    { tipo: "igreja", x: -2, z: -62, larg: 20, fundo: 34, alt: 10.5, torres: 1, torreLado: "esquerda", torreLarg: 5, torreAlt: 26,
      coruchéu: "cupula", corCoruchéu: "cal2", torrePinaculos: true, relogio: true, frontao: "volutas", frontaoAlt: 7.5,
      portas: "QQQ", vaosLarg: 10.5, coro: "BBB", coroSacadas: true, porta: "portaAnil", cor: "cal2", cor2: "cantaria",
      ala: { larg: 4.5, alt: 7, vaos: "j" } },
    { tipo: "cruzeiro", x: 0, z: -32, alt: 6.5, pedestal: "redondo" },
    // a cabeça do largo: casario à esquerda da Matriz; a Casa de Câmara e Cadeia à direita
    { tipo: "fileira", x: -35, z: -56, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde", telhado: "quatro" },
      { larg: 10, cor: "rosa", vaos: "jpj", porta: "porta" },
      { larg: 9, cor: "amarelo", vaos: "jpj", porta: "portaAzul" } ] },
    { tipo: "sobrado", x: 35, z: -54, larg: 20, fundo: 14, alt: 8.2, telhado: "platibanda", frontinho: "recortado", frontinhoLarg: 20, frontinhoAlt: 4.2, pinaculos: true,
      cor: "amareloClaro", terreo: "BBPBB", andar: "BBBBB", sacada: [2], portaTerreo: "ferro", porta: "portaVerde", cunhais: "cal2", cornija: "cal2", moldura: "cal2" },
    // o lado esquerdo do largo, da frente para o fundo: casario, o Sobrado do Barão do Crato, a Igreja do Bonfim, casario
    { tipo: "fileira", x: -29, z: 37, giro: 90, fundo: 12, casas: [
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde", telhado: "quatro" },
      { larg: 8, cor: "creme", vaos: "pj", porta: "porta" },
      { larg: 9, cor: "rosa", vaos: "jpj", porta: "portaAzul", telhado: "platibanda", cornija: "cal2" },
      { larg: 8, cor: "cal", vaos: "jp", porta: "porta" } ] },
    { tipo: "sobrado", x: -30, z: 12, giro: 90, larg: 17, fundo: 14, alt: 8.8, telhado: "quatro", cor: "amarelo", terreo: "AAAA", andar: "aaaa",
      cunhais: "cal2", cornija: "cal2", barra: "cinza", porta: "portaVerde", moldura: "cal2" },
    { tipo: "igreja", x: -35, z: -3.5, giro: 90, larg: 13, fundo: 24, alt: 8, torres: 1, torreLado: "esquerda", torreLarg: 3.4, torreAlt: 15, torreVaos: "p", torreVaosY: 0,
      coruchéu: "cupula", corCoruchéu: "cal2", frontao: "volutas", frontaoAlt: 5, oculo: true, portas: ".P.", coro: "j.j", porta: "portaVermelha", cor: "cal2", cor2: "cantaria", capelaFundo: 6 },
    { tipo: "fileira", x: -29, z: -30, giro: 90, fundo: 12, casas: [
      { larg: 8, cor: "cal", vaos: "jp", porta: "porta" },
      { larg: 10, cor: "anil", vaos: "jpj", porta: "porta" },
      { larg: 9, cor: "rosa", vaos: "jpj", porta: "portaAzul" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVerde", telhado: "quatro" } ] },
    // o lado direito: casario e, diante do Bonfim, o Teatro da Ribeira dos Icós
    { tipo: "fileira", x: 29, z: -28, giro: -90, fundo: 12, casas: [
      { larg: 9, cor: "rosa", vaos: "jpj", porta: "porta", telhado: "quatro" },
      { larg: 9, cor: "cal", vaos: "jpj", porta: "portaAzul" },
      { larg: 10, cor: "rosa", vaos: "jpjj", porta: "porta" } ] },
    { tipo: "teatro", x: 34, z: 2, giro: -90, larg: 22, fundo: 20, cor: "amarelo", porta: "portaVerde" },
    { tipo: "fileira", x: 29, z: 32, giro: -90, fundo: 12, casas: [
      { larg: 9, cor: "ocre", vaos: "jpj", porta: "porta" },
      { larg: 10, cor: "cal", vaos: "jpj", porta: "portaVerde", telhado: "platibanda", cornija: "cal2" },
      { larg: 9, cor: "verde", vaos: "pjj", porta: "porta" } ] },
    // as ruas de trás
    { tipo: "fileira", x: -62, z: 31, giro: 90, fundo: 11, casas: [
      { larg: 8, cor: "cal", vaos: "jp" }, { larg: 9, cor: "rosa", vaos: "jpj" }, { larg: 8, cor: "creme", vaos: "pj", porta: "portaAzul" },
      { larg: 10, cor: "cal", vaos: "jpj", porta: "portaVerde" }, { larg: 8, cor: "amarelo", vaos: "jp", telhado: "platibanda" } ] },
    { tipo: "fileira", x: 56, z: 30, giro: -90, fundo: 11, casas: [
      { larg: 9, cor: "cal", vaos: "jpj" }, { larg: 8, cor: "rosa", vaos: "pj" }, { larg: 10, cor: "creme", vaos: "jpj", porta: "portaVerde" },
      { larg: 8, cor: "cal", vaos: "jp", porta: "portaAzul" } ] },
    { tipo: "fileira", x: 56, z: -22, giro: -90, fundo: 11, casas: [
      { larg: 9, cor: "amarelo", vaos: "jpj" }, { larg: 9, cor: "cal", vaos: "jpj", porta: "portaVermelha" }, { larg: 9, cor: "rosa", vaos: "pjj" } ] },
    // poucas árvores (a esplanada era aberta) e carnaúbas na saída da estrada
    { tipo: "arvore", x: 18, z: 44, alt: 6, raio: 2.8 },
    { tipo: "arvore", x: -18, z: 46, alt: 5.5, raio: 2.6 },
    { tipo: "carnauba", x: -30, z: 62, alt: 8.5 },
    { tipo: "carnauba", x: -22, z: 70, alt: 7.5, giro: 40 },
    { tipo: "carnauba", x: 24, z: 66, alt: 9, giro: 15 },
    { tipo: "carnauba", x: 36, z: 58, alt: 8, giro: 70 },
  ],
};
