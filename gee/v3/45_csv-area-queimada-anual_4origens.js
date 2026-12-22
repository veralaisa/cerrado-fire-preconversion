// ======================================================
// 45 — Área queimada em TODOS os anos (1985–2025), por origem, destino e ano de conversão
// Substitui o 42–43 como fonte das Figuras 4, 5 e 6.
//
// Por quê: o 42–43 agrupa nearest_before_year / nearest_after_year, em que cada pixel entra UMA vez
// (último fogo antes, primeiro fogo depois). Lido como área queimada anual, isso esvazia a linha de base
// e cria um pico artificial perto da conversão. Aqui cada pixel conta em todo ano em que queimou.
//
// Entrada: máscaras de transição (12 e 13) e MapBiomas Fogo 5.1 anual. Não usa as métricas de 32–33.
// Saída: só CSV novo no Drive. Não grava nem altera assets.
//   1 linha por ano de conversão; colunas: origin_class, target_class, year_from, year_to, converted_ha,
//   burned_1985_ha ... burned_2025_ha
//   Ano relativo: t = ano da coluna - year_to. Fração queimada = burned_ANO_ha / converted_ha.
//
// COMO RODAR
//   1) MODO = 'CONSOLE': amostra rápida no Console, sem tasks. Savânica -> Pastagem, 3 hexágonos, conversões
//      de 1987 e 1988. As colunas dif_* têm de dar ~0.
//   2) MODO = 'TESTE': 2 tasks (uma por destino), só conversões de 2005. Conferir com a tabela abaixo.
//   3) MODO = 'COMPLETO': 8 tasks (4 origens x 2 destinos), 40 linhas cada.
//
// CONFERÊNCIA DO MODO 'TESTE' (year_to = 2005; valores dos CSVs de 22–23 e 42–43, tolerância de ~1 ha)
//   Nos anos vizinhos da conversão o "fogo mais próximo" é igual ao fogo do ano, então têm de bater:
//                          converted   burned_2004   burned_2005   burned_2006
//   Pastagem    Florestal     344596         30653         24292          7575
//   Pastagem    Savanica      689456         40826         17508         10395
//   Pastagem    Campestre      48984          5164          1242           898
//   Pastagem    Alagado        24567          1233           511           577
//   Agricultura Florestal      29642          2171           661           285
//   Agricultura Savanica      171687         30069          4610          3204
//   Agricultura Campestre      22620          2825           267           227
//   Agricultura Alagado         2723           526           366           497
//   Em anos mais distantes o valor daqui deve ser MAIOR que o antigo
//   (ex.: Savanica -> Pastagem, burned_2000 tinha 14583 ha contando só o último fogo).
// ======================================================

var MODO      = 'COMPLETO';   // 'CONSOLE', 'TESTE' ou 'COMPLETO'
var TESTE     = MODO === 'TESTE';
var ANO_TESTE = 2005;

var BASE = 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/';
var FIRE_ANNUAL = 'projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1';
var BIOMES = 'projects/ee-ipam/assets/IBGE/IBGE_Biomas';

var DESTINOS = [
  {nome: 'Pastagem',    sufixo: 'to_pasture',     arquivo: 'NatToPast', trans: BASE + 'transicoes-4origens-pastagem-col11'},
  {nome: 'Agricultura', sufixo: 'to_agriculture', arquivo: 'NatToAgr',  trans: BASE + 'transicoes-4origens-agricultura-col11'}
];
var ORIGENS = ['Formacao_Florestal', 'Formacao_Savanica', 'Formacao_Campestre', 'Campo_Alagado'];

var FIRE_FIRST = 1985;
var FIRE_LAST  = 2025;
var CONV_FIRST = TESTE ? ANO_TESTE : 1986;
var CONV_LAST  = TESTE ? ANO_TESTE : 2025;

var FOLDER     = 'cerrado-estatisticas';
var SCALE      = 30;
var TILE_SCALE = MODO === 'CONSOLE' ? 1 : 4;   // 1 é mais rápido e basta para a amostra

// Mesma região de 42–43 (as máscaras de transição já vêm recortadas no Cerrado)
var cerradoFc = ee.FeatureCollection(BIOMES).filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var region = cerradoFc.geometry().bounds();
if (MODO === 'CONSOLE') {
  // os mesmos 3 hexágonos do teste 44
  region = ee.FeatureCollection('projects/ee-veraarruda/assets/doutorado/hexagonos_cerrado_20km')
    .filter(ee.Filter.inList('id', [93108, 92512, 91915])).geometry();
}

// ---------- cubo de fogo: 41 bandas 0/1, sem máscara ----------
var fireBandsIn = [], burnedCols = [];
for (var y = FIRE_FIRST; y <= FIRE_LAST; y++) {
  fireBandsIn.push('burned_area_' + y);
  burnedCols.push('burned_' + y + '_ha');
}
var fireBin = ee.Image(FIRE_ANNUAL).select(fireBandsIn, burnedCols).gt(0).unmask(0, false);

// pixelArea é a primeira banda, então a grade do reduceRegion é a mesma de 22–23 e 42–43
var areaHa = ee.Image.pixelArea().divide(1e4).rename('converted_ha');
var stack  = areaHa.addBands(fireBin.multiply(areaHa));

// ---------- uma linha por ano de conversão ----------
function linha(destino, origem, yTo) {
  var yFrom = yTo - 1;
  var trans = ee.Image(destino.trans + '/' + origem + '_' + destino.sufixo + '_' + yFrom + '_' + yTo);
  var somas = stack
    .updateMask(trans.select('transition').gt(0))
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
    year_from: yFrom,
    year_to: yTo
  });
}

var SELECTORS = ['origin_class', 'target_class', 'year_from', 'year_to', 'converted_ha'].concat(burnedCols);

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

// ---------- amostra no Console ----------
// Compara a área anual com as métricas de 33, calculadas por outro caminho:
//   fogo no ano da conversão            x  fire_during
//   soma do fogo em todos os anos antes x  freq_before (ha x nº de anos com fogo)
//   soma do fogo em todos os anos depois x freq_after
function conferir(destino, origem, yTo) {
  var par = origem + '_' + destino.sufixo + '_' + (yTo - 1) + '_' + yTo;
  var f   = linha(destino, origem, yTo);
  var m   = ee.Image(BASE + 'transicoes-4origens-pastagem-fogo-metricas-col11/fire_metrics_' + par)
    .select(['fire_during', 'freq_before', 'freq_after']).unmask(0, false);
  var ref = ee.Feature(null, areaHa.addBands(m.multiply(areaHa)).reduceRegion({
    reducer: ee.Reducer.sum(), geometry: region, scale: SCALE, maxPixels: 1e13, tileScale: TILE_SCALE
  }));
  var somaAnos = function(ini, fim) {
    var s = ee.Number(0);
    for (var a = ini; a <= fim; a++) s = s.add(ee.Number(f.get('burned_' + a + '_ha')));
    return s;
  };
  var noAno  = ee.Number(f.get('burned_' + yTo + '_ha'));
  var antes  = somaAnos(FIRE_FIRST, yTo - 1);
  var depois = somaAnos(yTo + 1, FIRE_LAST);
  return ee.Feature(null, {
    year_to: yTo,
    converted_ha: f.get('converted_ha'),
    fogo_no_ano_ha: noAno,
    soma_fogo_antes_ha: antes,
    soma_fogo_depois_ha: depois,
    dif_no_ano: noAno.subtract(ee.Number(ref.get('fire_during'))),
    dif_antes: antes.subtract(ee.Number(ref.get('freq_before'))),
    dif_depois: depois.subtract(ee.Number(ref.get('freq_after')))
  });
}

if (MODO === 'CONSOLE') {
  var amostra = [];
  for (var c = 1987; c <= 1988; c++) amostra.push(conferir(DESTINOS[0], 'Formacao_Savanica', c));
  amostra = ee.FeatureCollection(amostra);
  print(ui.Chart.feature.byFeature(amostra, 'year_to', [
    'converted_ha', 'fogo_no_ano_ha', 'soma_fogo_antes_ha', 'soma_fogo_depois_ha', 'dif_no_ano', 'dif_antes', 'dif_depois'
  ]).setChartType('Table'));
  print('Amostra: Savânica -> Pastagem, 3 hexágonos. As colunas dif_* têm de dar ~0.');
} else {
  DESTINOS.forEach(function(destino) {
    var teste = [];
    ORIGENS.forEach(function(origem) {
      var linhas = [];
      for (var yTo = CONV_FIRST; yTo <= CONV_LAST; yTo++) linhas.push(linha(destino, origem, yTo));
      if (TESTE) {
        teste = teste.concat(linhas);
      } else {
        exportar(linhas, 'csv-annual-burned-4origens-' + destino.arquivo + '-' + origem + '-Col11-v3');
      }
    });
    if (TESTE) exportar(teste, 'TESTE-annual-burned-4origens-' + destino.arquivo + '-' + ANO_TESTE);
  });

  print(TESTE ? 'TESTE: 2 tasks criadas (conversões de ' + ANO_TESTE + ').' : '8 tasks criadas (4 origens x 2 destinos).');
}
