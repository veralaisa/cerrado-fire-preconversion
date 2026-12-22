// ======================================================
// 46 — Igual ao 45, mas só com a PRIMEIRA conversão de cada pixel e com conversão que PERMANECE
//
// Por quê: as máscaras 12 e 13 marcam qualquer par de anos nativa -> pastagem/agricultura. Um pixel que vai
// nativa -> pastagem -> nativa -> pastagem entra duas vezes, e os anos "antes" da segunda vez podem ter sido
// pastagem. O artigo define t = 0 como a primeira conversão. Uma queimada também pode fazer a vegetação ser
// classificada como pastagem por um ou dois anos, o que criaria um pico de fogo falso perto de t = 0.
//
// Critérios (sobre o MapBiomas Coleção 11):
//   primeira: o pixel é vegetação nativa (qualquer uma das 4 origens) em TODOS os anos de 1985 a year_to - 1
//   estavel:  o pixel NÃO volta a ser nativo em year_to, year_to + 1 e year_to + 2 (até 2025)
//   Conversões de 2024 e 2025 têm menos anos para conferir: ver a coluna years_checked (3 = completo).
//
// Entrada: máscaras 12 e 13, MapBiomas Coleção 11 e Fogo 5.1. Só leitura.
// Saída: CSV novo no Drive, 1 linha por ano de conversão. Não grava nem altera assets.
//   converted_all_ha    todas as conversões (= converted_ha do 45)
//   converted_first_ha  só o critério "primeira"
//   converted_stable_ha só o critério "estavel"
//   converted_ha        os dois critérios; burned_ANO_ha usa esta mesma área
//
// COMO RODAR
//   1) MODO = 'CONSOLE': 3 hexágonos, Savânica -> Pastagem, conversões de 1995 e 2005. Sem tasks.
//      Tem de dar: converted_all >= converted_first e converted_stable; os dois >= converted_ha.
//   2) MODO = 'TESTE': 2 tasks, só conversões de 2005. converted_all_ha tem de bater com a tabela do 45.
//   3) MODO = 'COMPLETO': 8 tasks (4 origens x 2 destinos), 40 linhas cada.
//   Se der erro de memória, aumentar TILE_SCALE para 8 ou 16.
// ======================================================

var MODO      = 'CONSOLE';   // 'CONSOLE', 'TESTE' ou 'COMPLETO'
var ANO_TESTE = 2005;
var ANOS_ESTAVEL = 3;        // year_to e os 2 anos seguintes

var BASE = 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/';
var LULC = 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3';
var FIRE_ANNUAL = 'projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1';
var BIOMES = 'projects/ee-ipam/assets/IBGE/IBGE_Biomas';

var DESTINOS = [
  {nome: 'Pastagem',    sufixo: 'to_pasture',     arquivo: 'NatToPast', trans: BASE + 'transicoes-4origens-pastagem-col11'},
  {nome: 'Agricultura', sufixo: 'to_agriculture', arquivo: 'NatToAgr',  trans: BASE + 'transicoes-4origens-agricultura-col11'}
];
var ORIGENS = ['Formacao_Florestal', 'Formacao_Savanica', 'Formacao_Campestre', 'Campo_Alagado'];
var NATIVAS = [3, 5, 6, 49, 4, 7, 12, 32, 50, 77, 11, 84];   // as 4 origens dos scripts 12 e 13

var FIRST = 1985, LAST = 2025;
var FOLDER     = 'cerrado-estatisticas';
var SCALE      = 30;
var TILE_SCALE = MODO === 'CONSOLE' ? 1 : 4;

var cerradoFc = ee.FeatureCollection(BIOMES).filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var region = cerradoFc.geometry().bounds();
if (MODO === 'CONSOLE') {
  region = ee.FeatureCollection('projects/ee-veraarruda/assets/doutorado/hexagonos_cerrado_20km')
    .filter(ee.Filter.inList('id', [93108, 92512, 91915])).geometry();
}

// ---------- fogo: 41 bandas 0/1, sem máscara (igual ao 45) ----------
var fireIn = [], burnedCols = [];
for (var y = FIRST; y <= LAST; y++) {
  fireIn.push('burned_area_' + y);
  burnedCols.push('burned_' + y + '_ha');
}
var fireBin = ee.Image(FIRE_ANNUAL).select(fireIn, burnedCols).gt(0).unmask(0, false);

// ---------- vegetação nativa: 41 bandas 0/1 ----------
var lulc = ee.Image(LULC).unmask(0, false);
var bandasNat = [];
for (var a = FIRST; a <= LAST; a++) {
  bandasNat.push(lulc.select('classification_' + a)
    .remap(NATIVAS, ee.List.repeat(1, NATIVAS.length), 0).rename('nat_' + a));
}
var nativa = ee.Image.cat(bandasNat);

function nomes(ini, fim) {
  var n = [];
  for (var i = ini; i <= fim; i++) n.push('nat_' + i);
  return n;
}

var areaHa = ee.Image.pixelArea().divide(1e4);

function linha(destino, origem, yTo) {
  var trans = ee.Image(destino.trans + '/' + origem + '_' + destino.sufixo + '_' + (yTo - 1) + '_' + yTo)
    .select('transition').gt(0);
  var fim = Math.min(yTo + ANOS_ESTAVEL - 1, LAST);

  var primeira = nativa.select(nomes(FIRST, yTo - 1)).reduce(ee.Reducer.min()).eq(1);
  var estavel  = nativa.select(nomes(yTo, fim)).reduce(ee.Reducer.max()).eq(0);
  var ambos    = primeira.and(estavel);

  // areaHa é a primeira banda: mesma grade do 45
  var somas = areaHa.rename('converted_all_ha')
    .addBands(areaHa.multiply(primeira).rename('converted_first_ha'))
    .addBands(areaHa.multiply(estavel).rename('converted_stable_ha'))
    .addBands(areaHa.multiply(ambos).rename('converted_ha'))
    .addBands(fireBin.multiply(areaHa).multiply(ambos))
    .updateMask(trans)
    .reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: region,
      scale: SCALE,
      maxPixels: 1e13,
      tileScale: TILE_SCALE
    });

  return ee.Feature(null, somas).set({
    origin_class: origem,
    target_class: destino.nome,
    year_from: yTo - 1,
    year_to: yTo,
    years_checked: fim - yTo + 1
  });
}

var AREAS = ['converted_all_ha', 'converted_first_ha', 'converted_stable_ha', 'converted_ha'];
var SELECTORS = ['origin_class', 'target_class', 'year_from', 'year_to', 'years_checked'].concat(AREAS).concat(burnedCols);

function exportar(linhas, desc) {
  Export.table.toDrive({
    collection: ee.FeatureCollection(linhas),
    description: desc,
    folder: FOLDER,
    fileNamePrefix: desc,
    fileFormat: 'CSV',
    selectors: SELECTORS
  });
}

if (MODO === 'CONSOLE') {
  var amostra = ee.FeatureCollection([1995, 2005].map(function(c) {
    return linha(DESTINOS[0], 'Formacao_Savanica', c);
  }));
  print(ui.Chart.feature.byFeature(amostra, 'year_to',
    AREAS.concat(['burned_1994_ha', 'burned_2004_ha'])).setChartType('Table'));
} else {
  var ini = MODO === 'TESTE' ? ANO_TESTE : 1986;
  var ult = MODO === 'TESTE' ? ANO_TESTE : 2025;
  DESTINOS.forEach(function(destino) {
    var teste = [];
    ORIGENS.forEach(function(origem) {
      var linhas = [];
      for (var c = ini; c <= ult; c++) linhas.push(linha(destino, origem, c));
      if (MODO === 'TESTE') {
        teste = teste.concat(linhas);
      } else {
        exportar(linhas, 'csv-annual-burned-first-4origens-' + destino.arquivo + '-' + origem + '-Col11-v3');
      }
    });
    if (MODO === 'TESTE') exportar(teste, 'TESTE-annual-burned-first-4origens-' + destino.arquivo + '-' + ANO_TESTE);
  });
  print(MODO === 'TESTE' ? 'TESTE: 2 tasks criadas.' : '8 tasks criadas (4 origens x 2 destinos).');
}
