// ======================================================
// 54 — Hexágonos no período: geometria real + taxa anual de queima
// Substitui 50–51:
//   (a) reduções em geom.bounds() -> geometria real do hexágono. O retângulo inflava as áreas em ~33%;
//   (b) contagens de fogo -> taxa por ano observado;
//   (c) pixels convertidos que nunca queimaram entram com 0. Nas métricas (30–33) as bandas freq_* ficam
//       mascaradas onde não há fogo, e a média saía só dos pixels que queimaram.
//
// Taxa = soma(área x nº de anos com fogo) / soma(área x nº de anos observados)
//   antes:  anos observados = year_to - 1985        depois: anos observados = 2025 - year_to
//   Lê-se como a fração da área convertida que queima por ano. É a taxa conjunta de todas as conversões
//   do hexágono: cada uma pesa pela área e pelo tempo observado.
// mean_rate_norm (NFFC) = (depois - antes) / (depois + antes)
//
// Entrada: transições (12, 13) e métricas (32, 33), só leitura. Saída: CSV novo no Drive, sufixo -v3.
// Só saem hexágonos com conversão (converted_ha > 0). Hexágono ausente = conversão não detectada.
// Vazio (null) em mean_rate_after: só houve conversão em 2025, sem ano posterior.
// Vazio em mean_rate_norm: o caso acima, ou nenhum fogo antes nem depois.
//
// COMO RODAR
//   1) TESTE = true: olhar o Console (3 hexágonos; Savânica -> Pastagem). Não cria tasks.
//   2) TESTE = false: 2 tasks com GRUPOS = ['Vegetacao_Nativa_Geral'] (mapas da Figura 8).
//      Para o resultado por fitofisionomia, acrescentar as origens em GRUPOS.
// ======================================================

var TESTE = false;

var ORIGENS = ['Formacao_Florestal', 'Formacao_Savanica', 'Formacao_Campestre', 'Campo_Alagado'];

// 'Vegetacao_Nativa_Geral' junta as 4 origens. Substitui 50–51, sem precisar de uma versão nativa deste script.
var GRUPOS = TESTE ? ['Formacao_Savanica'] : ['Vegetacao_Nativa_Geral'];

var BASE = 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/';
var DESTINOS = [
  {nome: 'Pastagem', sufixo: 'to_pasture', arquivo: 'NatToPast',
   trans:   BASE + 'transicoes-4origens-pastagem-col11',
   metrics: BASE + 'transicoes-4origens-pastagem-fogo-metricas-col11'},
  {nome: 'Agricultura', sufixo: 'to_agriculture', arquivo: 'NatToAgri',
   trans:   BASE + 'transicoes-4origens-agricultura-col11',
   metrics: BASE + 'transicoes-4origens-agricultura-fogo-metricas-col11'}
];

var START_YEAR = 1986;
var END_YEAR   = 2025;
var FIRE_FIRST = 1985;   // primeiro ano da coleção de fogo
var FIRE_LAST  = 2025;   // último ano da coleção de fogo
var HEX_ASSET  = 'projects/ee-veraarruda/assets/doutorado/hexagonos_cerrado_20km';
var FOLDER     = 'cerrado-estatisticas';
var SCALE      = 30;
var TILE_SCALE = 4;

var hex = ee.FeatureCollection(HEX_ASSET);
if (TESTE) hex = hex.filter(ee.Filter.inList('id', [93108, 92512, 91915]));

var areaHa = ee.Image.pixelArea().divide(1e4);

// Bandas aditivas (ha e ha x ano) de um par de anos: podem ser somadas entre anos, origens e pixels
function bandasAditivas(destino, origem, yTo) {
  var par   = origem + '_' + destino.sufixo + '_' + (yTo - 1) + '_' + yTo;
  var trans = ee.Image(destino.trans + '/' + par).select('transition').gt(0);
  // unmask(0): pixel convertido sem fogo conta como 0
  var m = ee.Image(destino.metrics + '/fire_metrics_' + par)
    .select(['fire_during', 'freq_before', 'freq_after'])
    .unmask(0, false);

  return ee.Image.cat([
      areaHa,                                           // área convertida
      areaHa.multiply(yTo - FIRE_FIRST),                // ha x anos observados antes
      areaHa.multiply(FIRE_LAST - yTo),                 // ha x anos observados depois
      areaHa.multiply(m.select('fire_during').gt(0)),   // área com fogo no ano da conversão
      areaHa.multiply(m.select('freq_before')),         // ha x anos com fogo antes
      areaHa.multiply(m.select('freq_after'))           // ha x anos com fogo depois
    ])
    .rename(['converted_ha', 'obs_before', 'obs_after', 'fire_during_ha', 'fire_before', 'fire_after'])
    .toDouble()
    .updateMask(trans);
}

function tabela(destino, grupo) {
  var origens = grupo === 'Vegetacao_Nativa_Geral' ? ORIGENS : [grupo];
  var imgs = [];
  origens.forEach(function(origem) {
    for (var yTo = START_YEAR; yTo <= END_YEAR; yTo++) imgs.push(bandasAditivas(destino, origem, yTo));
  });
  var total = ee.ImageCollection.fromImages(imgs).sum();

  // A soma pondera o pixel pela fração dentro do hexágono: vizinhos não contam a mesma área duas vezes
  var somas = total.reduceRegions({
    collection: hex.select(['id']),
    reducer: ee.Reducer.sum(),
    scale: SCALE,
    tileScale: TILE_SCALE
  }).filter(ee.Filter.gt('converted_ha', 0));

  return somas.map(function(f) {
    var num = function(p) { return ee.Number(f.get(p)); };
    var temDepois = num('obs_after').gt(0);
    var rb   = num('fire_before').divide(num('obs_before'));               // year_to >= 1986: sempre > 0
    var ra   = num('fire_after').divide(num('obs_after').max(1e-9));       // só usado se temDepois
    var soma = ra.add(rb);
    var valido = temDepois.and(soma.gt(0));

    return ee.Feature(null, {
      id: f.get('id'),
      origin_class: grupo,
      target_class: destino.nome,
      period: START_YEAR + '-' + END_YEAR,
      converted_ha: num('converted_ha'),
      total_area_fire_year_transition_ha: num('fire_during_ha'),
      fire_before_ha_yr: num('fire_before'),
      obs_before_ha_yr:  num('obs_before'),
      fire_after_ha_yr:  num('fire_after'),
      obs_after_ha_yr:   num('obs_after'),
      mean_rate_before: rb,
      mean_rate_after:  ee.Algorithms.If(temDepois, ra, null),
      mean_rate_diff:   ee.Algorithms.If(temDepois, ra.subtract(rb), null),
      mean_rate_norm:   ee.Algorithms.If(valido, ra.subtract(rb).divide(soma.max(1e-12)), null)
    });
  });
}

var SELECTORS = [
  'id', 'origin_class', 'target_class', 'period', 'converted_ha', 'total_area_fire_year_transition_ha',
  'fire_before_ha_yr', 'obs_before_ha_yr', 'fire_after_ha_yr', 'obs_after_ha_yr',
  'mean_rate_before', 'mean_rate_after', 'mean_rate_diff', 'mean_rate_norm'
];

if (TESTE) {
  // Tamanho real da célula: 15 km² (menor no limite do Cerrado); o "20km" do nome do asset não é o tamanho
  print('Área de cada hexágono (km²):', hex.map(function(f) {
    return ee.Feature(null, {id: f.get('id'), area_km2: f.geometry().area(1).divide(1e6)});
  }));
  print('Savânica -> Pastagem, 3 hexágonos:', tabela(DESTINOS[0], GRUPOS[0]));
} else {
  DESTINOS.forEach(function(destino) {
    GRUPOS.forEach(function(grupo) {
      var desc = 'csv-period-hex-' + destino.arquivo + '-' + grupo + '-Fire-Rate-Col11-v3';
      Export.table.toDrive({
        collection: tabela(destino, grupo),
        description: desc,
        folder: FOLDER,
        fileNamePrefix: desc,
        fileFormat: 'CSV',
        selectors: SELECTORS
      });
    });
  });
  print((DESTINOS.length * GRUPOS.length) + ' tasks criadas.');
}
