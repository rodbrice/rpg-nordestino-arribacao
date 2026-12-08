// Sertão de Cinzas · os rios e os caminhos sobre o mapa de 1800, em pixels do desenho (1800 x 1810).
// Rios: traçados à mão sobre o próprio mapa de Mariano Gregório do Amaral (pontos de passagem escolhidos um a um,
// e entre eles o traço de tinta do desenho). A cartela do mapa diz: «os rios se cortão em tempo de verão, excepto o
// Salgado, que corre até abaixo do Icó três Legoas». Por isso o Jaguaribe aparece de leito seco, e o Salgado com
// água até três léguas abaixo do Icó (1 légua de 3.000 toesas, cerca de 5,9 km).
// Caminhos: o mapa não desenha estradas («os pontinhos são as divizões das Freguezias», diz a mesma cartela).
// Aqui entra só a estrada cujo percurso as fontes descrevem: a Estrada Geral do Jaguaribe, que "partindo do
// Aracati, seguia acompanhando o curso do Jaguaribe até Icó, e daí dirigia-se rumo ao São Francisco, passando
// neste percurso pela vila do Crato" (Nogueira, Revista Porto, UFRN, 2016), ligada "à estrada nas margens do rio
// Salgado" (Reis, Anais ANPUH, 2024). Os carros de boi do Aracati iam até o Icó; dali em diante, só a cavalo, de
// besta ou de boi. O traço segue o dos rios, a poucos quilômetros deles (o lado de cada margem é de desenho, não
// de fonte), e chega ao Crato no lugar real da cidade, ao pé da Chapada, onde fica a maquete. A Estrada das
// Boiadas e a Estrada Nova das Boiadas também cruzavam o Icó (Iphan), mas não achei fonte do percurso delas:
// ficam de fora.
window.ARRIBACAO_CAMINHOS = {
  rios: [
    { nome: "Rio Salgado", largura: 0.16, agua: true,
      pontos: [[796,446],[791.3,454],[788.6,468],[782,475.7],[764,480.9],[740,482.3],[729,491.7],[715,492.3],[704,504],[698.4,501.9],[699.2,497.9],[694,500.7],[683,496],[669,496.1],[657,500],[648,498.7],[623,480],[611,464.3],[585.9,452.9],[576.1,454.4],[570.1,466],[569.7,476.9],[566.7,476.9],[548,492.6],[545.4,490.9],[534,504.6],[528.9,501.1],[531.4,505],[530,508],[519,517.6],[513.9,517.2],[515.7,523],[507.9,538.9],[505.4,538.9],[503.4,532.4],[505.1,532.4],[507,576]] },
    { nome: "Rio Jaguaribe", largura: 0.22, agua: false,
      pontos: [[672,625],[669,627.9],[660,626.9],[653.8,620],[651.6,609.4],[643,607],[640.1,609.1],[636,602.4],[619,597.6],[612.8,591.6],[612.9,585],[610,582.1],[605,583.1],[597,592.6],[574,600.8],[542,596.7],[535.1,590],[539,585.2],[540.8,589.1],[540,585.4],[532,589.9],[527,589.7],[519,585.9],[511,576.4],[505,576.2],[490,583.9],[457,589.3],[449.9,595.1],[442,595.3],[429,600.8],[426.1,604],[427.4,611.6],[421,613.4],[401.2,629.3],[402.8,633],[401,635.7],[389,638.3],[378,644.1],[375.2,648],[379.4,652.7],[373,648.1],[368,650.1],[361.3,660],[357,682],[358.1,687],[364.1,690.3],[360.4,693],[349.2,724.1],[332.1,736],[333.6,743.7],[329,737.1],[322.2,742],[319,754],[319.9,765],[316.1,775],[317.1,779.9],[312,784],[304.2,815.2],[292.1,827],[289.4,849.6],[297.6,850.4],[299,859.7],[312.9,865.1],[320,880],[316,886],[310,889],[304.1,887],[302.7,880.9],[305,888.6],[315,888.1],[316.9,891],[311.9,920],[307,923],[295.9,920],[304,921],[307.9,925],[305.7,939],[300.4,949],[301.8,954],[299.6,961],[294,964.8],[284.1,962.6],[278,969.8],[273.1,959],[274.1,955.9],[272.6,959],[276.6,973],[257,983.4],[243,996],[240.6,1008],[235,1015]] },
    { nome: "Rio Salgado, até três léguas abaixo do Icó", largura: 0.16, agua: true, soAgua: true,
      pontos: [[505,576.2],[490,583.9],[457,589.3]] },
  ],
  estradas: [
    { nome: "Estrada Geral do Jaguaribe, do Aracati ao Icó", pontos: [[256, 974], [277.6, 973.8], [290.2, 970.1], [301.9, 962.5], [309.2, 949.1], [311.9, 928.5], [310.6, 925.6], [307, 924.1], [311.7, 924.3], [316.6, 918.5], [324.8, 881.8], [318.6, 865.2], [301, 847.4], [297.4, 840.3], [322.7, 778.3], [329, 745.6], [336.7, 745.8], [343, 740.1], [350.9, 729.4], [363.4, 705.7], [367.7, 693], [365.9, 679.8], [371.5, 657.6], [379.7, 656.9], [383.6, 648.8], [405.1, 639.3], [413.6, 629.3], [427.2, 618.6], [431.8, 610.8], [436.6, 607.6], [479, 592.1], [492.9, 584.8], [501.9, 576.5], [506, 567.2], [504, 541]] },
    { nome: "Estrada Geral do Jaguaribe, do Icó ao Crato, pela beira do Salgado", pontos: [[504, 541], [507.4, 523.7], [511.9, 513.2], [523.6, 502.7], [526.1, 497.3], [537.4, 491.6], [557.7, 475.8], [564.4, 467.1], [568.5, 457.2], [574.8, 451.2], [585, 449.5], [599.3, 453.3], [617, 463.3], [638, 479.5], [656, 489.9], [663.1, 491.4], [686.3, 490.2], [696.3, 491.8], [700, 494.9], [716, 474], [723.6, 445.1]] },
  ],
};
