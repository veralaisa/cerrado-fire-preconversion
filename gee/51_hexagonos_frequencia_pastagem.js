/**
 * =====================================================
 * Frequências de Fogo por Hexágono – Período Consolidado
 * Nativo (4 Origens) → Pastagem
 * =====================================================
 *
 * OBJETIVO:
 * Agregação espacial e temporal das métricas de fogo (script 33) em hexágonos de 15 km² de área (o "20km" do nome do asset não é o tamanho da célula).
 * Consolida o período inteiro (1986–2025) por origem, gerando:
 * - Área total queimada no ano de conversão (por hexágono)
 * - Frequência média de fogo antes e depois (por hexágono)
 * - Diferença de frequência e normalização (por hexágono)
 *
 * ENTRADAS:
 * - ImageCollection de métricas de fogo (script 33)
 * - Hexagrid do Cerrado, células de 15 km²
 * - Limite do Cerrado (IBGE Biomas)
 *
 * SAÍDAS:
 * - 1 CSV no Google Drive: csv-period-hex-4origens-Past-Fire-Freq-1986-2025-Col11.csv
 * - Colunas: id, origin_class, period, total_area_fire_year_transition_ha,
 *   mean_freq_before, mean_freq_after, mean_freq_diff, mean_freq_norm
 *
 * NOTAS:
 * - Escala: 30 m (agregadas em hexágonos)
 * - Período: 1986–2025 (consolidado)
 * - Redutores: sum (área), mean (frequências)
 * - Format: ha (hectares), anos (frequências)
 * - mean_freq_norm = (freq_after - freq_before) / (freq_after + freq_before)
 *
 * REFERÊNCIAS:
 * - Hexagrid mantido em asset GEE para visualização espacial
 * - Alimenta mapa e análise de supressão por região (Fase 4)
 *
 * DATA: criado em 2026
 */

// ======================
// CONFIGURAÇÃO E ASSETS
// ======================
var CONFIG = {
  START_YEAR: 1986,
  END_YEAR: 2025,
  METRICS_COL_ID: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-pastagem-fogo-metricas-col11',
  HEX_ASSET: 'projects/ee-veraarruda/assets/doutorado/hexagonos_cerrado_20km',
  FOLDER: 'cerrado-estatisticas',
  BASE_DESCRIPTION: 'csv-period-hex-4origens-Past-Fire-Freq',
  SCALE: 30,
  TILE_SCALE: 4,
  USE_SUBSET: false
};

var hexAll = ee.FeatureCollection(CONFIG.HEX_ASSET);

var col = ee.ImageCollection(CONFIG.METRICS_COL_ID)
  .filter(ee.Filter.gte('year_to', CONFIG.START_YEAR))
  .filter(ee.Filter.lte('year_to', CONFIG.END_YEAR))
  .sort('system:time_start');

var hex = ee.FeatureCollection(ee.Algorithms.If(
  CONFIG.USE_SUBSET,
  hexAll.limit(10),
  hexAll
));

// ======================
// FUNÇÕES AUXILIARES
// ======================
function fireAreaHaDuring(img, geom) {
  var m2 = ee.Image.pixelArea()
    .updateMask(img.select('fire_during').gt(0))
    .reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: geom.bounds(),
      scale: CONFIG.SCALE,
      maxPixels: 1e13,
      tileScale: CONFIG.TILE_SCALE
    })
    .get('area');

  return ee.Number(ee.Algorithms.If(m2, m2, 0)).divide(1e4).round().toInt();
}

function safeMean(img, band, geom) {
  var val = img.select(band).reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: geom.bounds(),
    scale: CONFIG.SCALE,
    maxPixels: 1e13,
    tileScale: CONFIG.TILE_SCALE
  }).get(band);

  return ee.Number(ee.Algorithms.If(val, val, 0));
}

// ======================
// PROCESSAMENTO POR ORIGEM NO PERÍODO
// ======================
print('📊 Processando MODO PERÍODO CONSOLIDADO POR ORIGEM (4 Origens → Pastagem)...');

// Obtém as 4 origens distintas presentes na coleção
var originsList = col.aggregate_array('origin_class').distinct();

// Processa a consolidação temporal de forma independente para cada uma das origens
var statsPeriodList = originsList.map(function(originName) {
  originName = ee.String(originName);

  // Filtra a coleção apenas para aquela fisionomia de origem
  var subCol = col.filter(ee.Filter.eq('origin_class', originName));

  // Consolida o período (1986-2025) para aquela origem
  var meanImg = subCol.select(['freq_before', 'freq_after']).mean();
  var totalFireDuringImg = subCol.select('fire_during').sum();

  return hex.map(function(f) {
    var geom = f.geometry();

    var totalHaFire = fireAreaHaDuring(totalFireDuringImg, geom);
    var mfb = safeMean(meanImg, 'freq_before', geom);
    var mfa = safeMean(meanImg, 'freq_after', geom);

    var diff = mfa.subtract(mfb);
    var norm = ee.Algorithms.If(
      mfa.add(mfb).neq(0),
      diff.divide(mfa.add(mfb)),
      0
    );

    return ee.Feature(null, {
      id: f.get('id'),
      origin_class: originName,
      period: CONFIG.START_YEAR + '-' + CONFIG.END_YEAR,
      total_area_fire_year_transition_ha: totalHaFire,
      mean_freq_before: mfb,
      mean_freq_after: mfa,
      mean_freq_diff: diff,
      mean_freq_norm: norm
    });
  });
});

// Agrupa e ordena todas as origens em uma única FeatureCollection
var statsPeriodFC = ee.FeatureCollection(statsPeriodList).flatten()
  .sort('id')
  .sort('origin_class');

// ======================
// EXPORTAÇÃO (CSV)
// ======================
var descPeriod = CONFIG.BASE_DESCRIPTION + '-' + CONFIG.START_YEAR + '-' + CONFIG.END_YEAR + '-Col11';

Export.table.toDrive({
  collection: statsPeriodFC,
  description: descPeriod,
  folder: CONFIG.FOLDER,
  fileNamePrefix: descPeriod,
  fileFormat: 'CSV',
  selectors: [
    'id',
    'origin_class',
    'period',
    'total_area_fire_year_transition_ha',
    'mean_freq_before',
    'mean_freq_after',
    'mean_freq_diff',
    'mean_freq_norm'
  ]
});

print('✅ Task configurada para exportação das 4 origens no período (Pastagem):', descPeriod);
