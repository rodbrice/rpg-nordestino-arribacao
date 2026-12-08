// Sertão de Cinzas · o Rio Jaguaribe em miniatura, no trecho da Telha (Iguatu), onde o mapa de 1800 escreve o nome do rio,
// como seria entre 1890 e 1930. Não é uma vila: é o rio. Medidas em metros; o leito corre na direção z, de quem olha.
// Fontes (créditos no rodapé e em referencias/fontes.md):
// - o leito largo de areia, seco quase o ano todo, com bancos e braços: a cartela do mapa diz que "os rios se cortão
//   em tempo de verão", e na seca de 1877 a 1879 "multidões errantes passaram a transitar pelas estradas
//   consolidadas à beira dos leitos secos dos rios" (Brito, Cuadernos de Geografía, 2024, p. 88);
// - a ponte de ferro da estrada de ferro, de dois vãos de treliça sobre pilares de alvenaria (a Ponte Metálica de
//   Iguatu: 23/1/1916 no OpenStreetMap; a estação é de 1910), com o aterro dos trilhos nas duas margens;
// - o carnaubal nas várzeas: as bordas do Jaguaribe "são cobertas por essas árvores" (Arruda da Câmara, 1809, em
//   Cascudo, Revista Brasileira de Geografia, 1964);
// - as casinholas de carnaúba, que "no vale do Jaguaribe ... se enfileiram às margens não inundáveis do rio" (Pereira
//   e Lau, Revista Brasileira de Geografia, 1943, p. 281): taipa, esteios de carnaúba e cobertura de palha, com a luz
//   acesa (é a parte da noite).
(window.ARRIBACAO_VILAS = window.ARRIBACAO_VILAS || {}).jaguaribe = {
  escala: 0.032, vertical: 1.3, origem: [0, -20],
  chao: [
    { cor: "terra", opacidade: 0.45, esmaece: 18, pontos: [[-100, -100], [-30, -112], [40, -110], [100, -90], [104, 0], [96, 80], [30, 92], [-40, 88], [-100, 60], [-106, -20]] },
    // o leito de areia, largo e torto, e os bancos mais claros dentro dele
    { cor: "areia", camada: 1, opacidade: 0.85, esmaece: 5, pontos: [[-30, -118], [22, -118], [34, -70], [36, -20], [30, 30], [40, 74], [34, 100], [-22, 100], [-34, 60], [-26, 10], [-36, -40], [-38, -90]] },
    { cor: "lajedo", camada: 2, opacidade: 0.6, esmaece: 4, pontos: [[-10, -96], [6, -92], [10, -60], [-4, -56], [-14, -76]] },
    { cor: "lajedo", camada: 2, opacidade: 0.6, esmaece: 4, pontos: [[4, 20], [20, 26], [22, 58], [10, 62], [2, 40]] },
    // o terreiro das casinholas, na margem alta
    { cor: "areia", camada: 1, opacidade: 0.4, esmaece: 6, pontos: [[48, 6], [96, 0], [98, 40], [50, 44]] },
  ],
  predios: [
    // a ponte de ferro e o aterro da linha nas duas margens
    { tipo: "ponte", x: 0, z: -20, vaos: 2, vao: 40, alt: 6, trelica: 7, largura: 5, ordem: 0 },
    { tipo: "aterro", x: -62, z: -20, larg: 44, alt: 6, base: 14, coroa: 5, cor: "barro", ordem: 0.1 },
    { tipo: "aterro", x: 62, z: -20, larg: 44, alt: 6, base: 14, coroa: 5, cor: "barro", ordem: 0.1 },
    // o carnaubal nas duas várzeas
    { tipo: "carnaubal", x: -64, z: 30, larg: 40, fundo: 40, n: 26, alt: 10 },
    { tipo: "carnaubal", x: -66, z: -76, larg: 40, fundo: 30, n: 18, alt: 9.5 },
    { tipo: "carnaubal", x: 64, z: -72, larg: 40, fundo: 34, n: 22, alt: 10 },
    { tipo: "carnaubal", x: 60, z: 70, larg: 34, fundo: 24, n: 14, alt: 9 },
    // as casinholas enfileiradas na margem alta, com a luz acesa
    { tipo: "casa", x: 56, z: 22, giro: -90, larg: 6, fundo: 5, alt: 2.7, cor: "taipa2", telha: "palha", vaos: "pj", porta: "madeira", acesas: [1] },
    { tipo: "casa", x: 66, z: 24, giro: -90, larg: 5.5, fundo: 5, alt: 2.6, cor: "taipa", telha: "palha", vaos: "jp", porta: "madeira" },
    { tipo: "casa", x: 76, z: 22, giro: -90, larg: 6, fundo: 5, alt: 2.7, cor: "taipa2", telha: "palha", vaos: "pj", porta: "madeira", acesas: [1] },
    { tipo: "casa", x: 86, z: 26, giro: -90, larg: 6.5, fundo: 5.5, alt: 2.8, cor: "taipa", telha: "palha", vaos: "jpj", porta: "madeira", acesas: [0] },
    { tipo: "casa", x: 94, z: 18, giro: -90, larg: 5.5, fundo: 5, alt: 2.6, cor: "taipa2", telha: "palha", vaos: "pj", porta: "madeira" },
    // juazeiros na beira do leito
    { tipo: "arvore", x: -44, z: -8, alt: 6, raio: 3, cor: "copa" },
    { tipo: "arvore", x: 44, z: -40, alt: 5.5, raio: 2.8, cor: "copa" },
    { tipo: "arvore", x: 44, z: 50, alt: 6, raio: 3, cor: "copa2" },
  ],
};
