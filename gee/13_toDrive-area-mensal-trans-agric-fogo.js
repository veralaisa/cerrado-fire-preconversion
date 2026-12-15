/**
 * =====================================================
 * Área Queimada (ha) por Mês – Período Pré e Pós
 * Nativo → Agricultura
 * =====================================================
 *
 * OBJETIVO:
 * Agregação das contagens mensais (script 11) em hectares por mês:
 * - Carrega a ImageCollection de contagem mensal (pré/pós)
 * - Calcula área em hectares para cada mês (pré_m01...pré_m12 e pós_m01...pós_m12)
 * - Exporta para Google Drive como CSV
 *
 * ENTRADAS:
 * - ImageCollection de contagem mensal (script 11)
 * - Limite do Cerrado (IBGE Biomas)
 *
 * SAÍDAS:
 * - 1 CSV no Google Drive: csv-monthly-areaHa-prepos-NatToAgric.csv
 * - Colunas: year_to, pre_m01, pre_m02, ..., pre_m12, post_m01, ..., post_m12
 * - Valores em hectares (ha) acumulados por mês

 *
 * NOTAS:
 * - Escala: 30 m (900 m² = 0,09 ha por pixel)
 * - Período: 1986–2025 (40 anos)
 * - Redutores: sum (área em ha)
 * - Formato: ha (hectares) inteiro por mês
 *
 * REFERÊNCIAS:
 * - Alimenta análise de fenologia mensal (Fase 3)
 *
 * DATA: criado em 2026
 */

// ======================================================
// EXPORT: ÁREA QUEIMADA (ha) por mês (pre/post)
// CSV no Drive com: year_to + pre_m01..pre_m12 + post_m01..post_m12
// ======================================================

// -------- ENTRADAS --------
var countsColId = 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-agricultura-fogo-mensal-col11';
var folder      = 'cerrado-estatisticas';
var description = 'csv-monthly-areaHa-prepos-NatToAgric';

// Geometria de exportação (suporte automático se geometry não estiver ativa)
var biomas = ee.FeatureCollection('projects/ee-ipam/assets/IBGE/IBGE_Biomas');
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var regionExport = (typeof geometry !== 'undefined') ? geometry : cerradoFc.geometry().bounds();

var SCALE        = 30;
var TILE_SCALE   = 4;

var YMIN = 1985;
var YMAX = 2026;

// -------- CARREGA A COLEÇÃO (1 imagem por par ano) --------
var col = ee.ImageCollection(countsColId).sort('system:time_start')
  .filter(ee.Filter.gte('year_to', YMIN))
  .filter(ee.Filter.lte('year_to', YMAX));

print('Itens na coleção (contagem mensal pre/post):', col.size());
print('Exemplo (1ª imagem):', col.first());

// -------- HELPERS --------
function pad2(n){ return ee.Number(n).format('%02d'); }

function bandName(prefix, m){
  return ee.String(prefix).cat('_m').cat(pad2(m));
}

// soma área (ha) ponderando pixelArea
function sumAreaHaByBands(img, bandList){
  var areaHa = ee.Image.pixelArea().divide(1e4);
  var dict = img.select(bandList)
    .multiply(areaHa)
    .reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: regionExport,
      scale: SCALE,
      maxPixels: 1e13,
      tileScale: TILE_SCALE
    });
  return ee.Dictionary(ee.Algorithms.If(dict, dict, ee.Dictionary({})));
}

// garante 0 e arredonda para inteiro em ha
function monthPropsHa(prefix, dict){
  var props = ee.Dictionary({});
  var months = ee.List.sequence(1,12);
  return ee.Dictionary(months.iterate(function(m, acc){
    m = ee.Number(m);
    var b = bandName(prefix, m);
    var vHaInt = ee.Number(dict.get(b, 0)).round().toInt();
    return ee.Dictionary(acc).set(b, vHaInt);
  }, props));
}

// -------- LISTAS DE BANDAS (server-side para cálculo) --------
var preBandsEe  = ee.List.sequence(1,12).map(function(m){ return bandName('pre',  ee.Number(m)); });
var postBandsEe = ee.List.sequence(1,12).map(function(m){ return bandName('post', ee.Number(m)); });

// -------- MAPEIA CADA IMAGEM → UMA LINHA --------
var statsFC = col.map(function(img){
  img = ee.Image(img);

  var yTo = ee.Number(img.get('year_to'));

  // cálculo em hectares
  var preDictHa  = sumAreaHaByBands(img, preBandsEe);
  var postDictHa = sumAreaHaByBands(img, postBandsEe);

  var baseProps = ee.Dictionary({ year_to: yTo });

  var props = baseProps
    .combine(monthPropsHa('pre',  preDictHa),  true)
    .combine(monthPropsHa('post', postDictHa), true);

  return ee.Feature(null, props)
    .set('system:time_start', img.get('system:time_start'));
});

print('Exemplo (1ª linha):', statsFC.first());

// -------- SELECTORS (client-side JS array) --------
var SELECTORS = ['year_to'];
for (var m = 1; m <= 12; m++){
  var mm = (m < 10 ? '0' : '') + m;
  SELECTORS.push('pre_m' + mm);
}
for (var m2 = 1; m2 <= 12; m2++){
  var mm2 = (m2 < 10 ? '0' : '') + m2;
  SELECTORS.push('post_m' + mm2);
}

// -------- EXPORTAR PARA DRIVE (CSV) --------
Export.table.toDrive({
  collection: statsFC.sort('year_to'),
  description: description,
  folder: folder,
  fileFormat: 'CSV',
  selectors: SELECTORS
});
