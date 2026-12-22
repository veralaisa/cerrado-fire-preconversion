// ======================================================
// 47 — Controle: fogo por ano na vegetação nativa que NUNCA foi convertida (1985–2025)
//
// Responde: "essas áreas queimariam assim de qualquer jeito, naquele mesmo ano?"
// Pixel de controle: vegetação nativa (qualquer uma das 4 origens) em TODOS os anos de 1985 a 2025.
// O tipo é o do ano anterior ao fogo (em 1985, o próprio ano), para o fogo não mudar a classe do próprio ano.
//
// Entrada: MapBiomas Coleção 11 e Fogo 5.1. Só leitura.
// Saída: CSV novo no Drive, 4 tasks (uma por tipo), 41 linhas cada:
//   origin_class, year, native_ha (área do controle), burned_ha (quanto dela queimou no ano)
//
// Limite: inclui áreas protegidas e regiões longe da fronteira agrícola. É um controle por tipo e ano,
// não por localização.
//
// COMO RODAR
//   1) MODO = 'CONSOLE': 3 hexágonos, Savânica, 2004 e 2005. Sem tasks. burned_ha <= native_ha.
//   2) MODO = 'COMPLETO': 4 tasks.
// ======================================================

var MODO = 'CONSOLE';   // 'CONSOLE' ou 'COMPLETO'

var LULC = 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3';
var FIRE_ANNUAL = 'projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1';
var BIOMES = 'projects/ee-ipam/assets/IBGE/IBGE_Biomas';

var ORIGENS = [
  {nome: 'Formacao_Florestal', codes: [3, 5, 6, 49]},
  {nome: 'Formacao_Savanica',  codes: [4, 7]},
  {nome: 'Formacao_Campestre', codes: [12, 32, 50, 77]},
  {nome: 'Campo_Alagado',      codes: [11, 84]}
];
var NATIVAS = [3, 5, 6, 49, 4, 7, 12, 32, 50, 77, 11, 84];
var FIRST = 1985, LAST = 2025;
var FOLDER = 'cerrado-estatisticas';

var cerradoFc = ee.FeatureCollection(BIOMES).filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var region = cerradoFc.geometry().bounds();
if (MODO === 'CONSOLE') {
  region = ee.FeatureCollection('projects/ee-veraarruda/assets/doutorado/hexagonos_cerrado_20km')
    .filter(ee.Filter.inList('id', [93108, 92512, 91915])).geometry();
}

var lulc = ee.Image(LULC).unmask(0, false);
var fogo = ee.Image(FIRE_ANNUAL);
var noCerrado = ee.Image(0).byte().paint(cerradoFc, 1).eq(1);

function classe(ano, codes) {
  return lulc.select('classification_' + ano).remap(codes, ee.List.repeat(1, codes.length), 0).eq(1);
}
var anosNat = [];
for (var a = FIRST; a <= LAST; a++) anosNat.push(classe(a, NATIVAS).rename('nat_' + a));
var sempreNativa = ee.Image.cat(anosNat).reduce(ee.Reducer.min()).eq(1).and(noCerrado);

var areaHa = ee.Image.pixelArea().divide(1e4);

function linha(origem, ano) {
  var tipo   = classe(Math.max(ano - 1, FIRST), origem.codes);
  var queima = fogo.select('burned_area_' + ano).gt(0).unmask(0, false);
  var somas  = areaHa.rename('native_ha')
    .addBands(areaHa.multiply(queima).rename('burned_ha'))
    .updateMask(sempreNativa.and(tipo))
    .reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: region,
      scale: 30,
      maxPixels: 1e13,
      tileScale: MODO === 'CONSOLE' ? 1 : 4
    });
  return ee.Feature(null, somas).set({origin_class: origem.nome, year: ano});
}

if (MODO === 'CONSOLE') {
  var amostra = ee.FeatureCollection([2004, 2005].map(function(ano) { return linha(ORIGENS[1], ano); }));
  print(ui.Chart.feature.byFeature(amostra, 'year', ['native_ha', 'burned_ha']).setChartType('Table'));
} else {
  ORIGENS.forEach(function(origem) {
    var linhas = [];
    for (var ano = FIRST; ano <= LAST; ano++) linhas.push(linha(origem, ano));
    var desc = 'csv-annual-burned-never-converted-' + origem.nome + '-Col11-v3';
    Export.table.toDrive({
      collection: ee.FeatureCollection(linhas),
      description: desc,
      folder: FOLDER,
      fileNamePrefix: desc,
      fileFormat: 'CSV',
      selectors: ['origin_class', 'year', 'native_ha', 'burned_ha']
    });
  });
  print('4 tasks criadas.');
}
