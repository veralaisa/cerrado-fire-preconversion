/**
 * =====================================================
 * Área Queimada e Frequências de Fogo no Período de Transição
 * Nativo (4 Origens) → Agricultura
 * =====================================================
 *
 * OBJETIVO:
 * Agregação das métricas de fogo (script 05) em estatísticas por ano e origem:
 * - Área queimada NO ano de conversão (ha)
 * - Anos mais próximos com fogo antes e depois (mapeado por hectare)
 * - Exporta para Google Drive
 *
 * ENTRADAS:
 * - ImageCollection de métricas de fogo (script 05)
 * - Limite do Cerrado (IBGE Biomas)
 *
 * SAÍDAS:
 * - 1 CSV no Google Drive: csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11.csv
 * - Colunas: origin_class, year_from, year_to, area_fire_year_transition_ha,
 *   nearest_year_before_ha, nearest_year_after_ha
 *
 * NOTAS:
 * - Escala: 30 m
 * - Redutores: sum (área), group by ano mais próximo (antes/depois)
 * - Format: ha (hectares)
 *
 * REFERÊNCIAS:
 * - Alimenta análise de supressão e recorrência de fogo (Fase 3)
 *
 * DATA: criado em 2026
 */

// ======================
// CONFIGURAÇÃO E ASSETS
// ======================
var CONFIG = {
  METRICS_COL_ID: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-fogo-metricas-col11',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas',
  FOLDER: 'cerrado-estatisticas',
  DESCRIPTION: 'csv-annual-area-cerrado-4origens-NatToAgr-FireMetrics-Col11',
  SCALE: 30,
  TILE_SCALE: 2
};

// Bioma Cerrado (IBGE)
var biomas = ee.FeatureCollection(CONFIG.BIOMES);
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var regionExport = cerradoFc.geometry().bounds();

var origins = [
  'Formacao_Florestal',
  'Formacao_Savanica',
  'Formacao_Campestre',
  'Campo_Alagado'
];

var col = ee.ImageCollection(CONFIG.METRICS_COL_ID);
print('Itens na coleção:', col.size());

// ======================
// FUNÇÕES AUXILIARES
// ======================
function getOrigin(img) {
  var index = ee.String(img.get('system:index'));
  var origin = ee.List(origins).iterate(function(o, acc) {
    o = ee.String(o);
    acc = ee.String(acc);
    var found = index.match(o).length().gt(0);
    return ee.Algorithms.If(found, o, acc);
  }, '');
  return ee.String(origin);
}

function getYears(img) {
  var parts = ee.String(img.get('system:index')).split('_');
  return {
    year_from: ee.Number.parse(parts.get(-2)),
    year_to:   ee.Number.parse(parts.get(-1))
  };
}

function groupToString(groups) {
  groups = ee.List(ee.Algorithms.If(groups, groups, ee.List([])));

  var pairs = groups.map(function(el) {
    el = ee.Dictionary(el);
    var key = ee.Number(el.get('value')).format();
    var val = ee.Number(el.get('sum')).round().format();
    return key.cat('=').cat(val);
  });

  return ee.String('{')
           .cat(ee.String(pairs.join(', ')))
           .cat('}');
}

// ======================
// PROCESSAMENTO DA COLEÇÃO
// ======================
var statsFC = col.map(function(img){
  img = ee.Image(img);

  var years  = getYears(img);
  var origin = getOrigin(img);

  var areaHa = ee.Image.pixelArea().divide(1e4);

  var areaFire = areaHa
    .updateMask(img.select('fire_during').eq(1))
    .reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: regionExport,
      scale: CONFIG.SCALE,
      maxPixels: 1e13,
      tileScale: CONFIG.TILE_SCALE
    }).values().get(0);

  var before = areaHa.addBands(img.select('nearest_before_year'))
    .reduceRegion({
      reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'value'}),
      geometry: regionExport,
      scale: CONFIG.SCALE,
      maxPixels: 1e13,
      tileScale: CONFIG.TILE_SCALE
    });

  var after = areaHa.addBands(img.select('nearest_after_year'))
    .reduceRegion({
      reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'value'}),
      geometry: regionExport,
      scale: CONFIG.SCALE,
      maxPixels: 1e13,
      tileScale: CONFIG.TILE_SCALE
    });

  return ee.Feature(null, {
    origin_class: origin,
    year_from: years.year_from,
    year_to: years.year_to,
    area_fire_year_transition_ha: ee.Number(areaFire).round(),
    nearest_year_before_ha: groupToString(before.get('groups')),
    nearest_year_after_ha:  groupToString(after.get('groups'))
  });
});

print('Preview:', statsFC.first());

// ======================
// EXPORTAÇÃO DOS RESULTADOS
// ======================
Export.table.toDrive({
  collection: statsFC,
  description: CONFIG.DESCRIPTION,
  folder: CONFIG.FOLDER,
  fileNamePrefix: CONFIG.DESCRIPTION,
  fileFormat: 'CSV',
  selectors: [
    'origin_class',
    'year_from',
    'year_to',
    'area_fire_year_transition_ha',
    'nearest_year_before_ha',
    'nearest_year_after_ha'
  ]
});
