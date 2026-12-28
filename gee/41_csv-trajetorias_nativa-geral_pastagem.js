/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = 
    /* color: #d63000 */
    /* displayProperties: [
      {
        "type": "rectangle"
      }
    ] */
    ee.Geometry.Polygon(
        [[[-60.68981411085939, -1.9174427434100603],
          [-60.68981411085939, -24.832233378178138],
          [-40.82653286085939, -24.832233378178138],
          [-40.82653286085939, -1.9174427434100603]]], null, false);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
// ======================================================
// ESTATÍSTICAS DE ÁREA (ha) POR BANDA/MÉTRICA — Nativo Geral → Pastagem
// Lê a coleção de métricas anuais exportadas (Col11 & Fogo 5.1) e gera
// distribuições de área (ha) por valor de cada uma das 7 bandas.
// ======================================================

// -------- ENTRADAS --------
var metricsColId = 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-pastagem-fogo-metricas-col11';
var regioCerrado = ee.FeatureCollection('projects/ee-veraarruda/assets/doutorado/cerrado_IBGE_2025');

var folder       = 'cerrado-estatisticas';
var description  = 'csv-annual-area-cerrado-NatToPasture-FireMetrics-Col11';
var regionExport = regioCerrado.geometry().bounds(); // 🚀 .bounds() para máxima velocidade de processamento
var SCALE        = 30; 
var TILE_SCALE   = 4; 
var FLATTEN      = false; 

// -------- CARREGA A COLEÇÃO DE MÉTRICAS --------
var col = ee.ImageCollection(metricsColId).sort('system:time_start');

// Extrai dinamicamente apenas os anos disponíveis no asset
var availableYears = col.aggregate_array('year_to').distinct();

col = col.filter(ee.Filter.inList('year_to', availableYears));

print('Itens na coleção de métricas (pastagem):', col.size());
print('Anos disponíveis:', availableYears);

// -------- HELPERS --------

// Converte lista de grupos [{value: X, sum: area_m2}, ...] em dicionário {X: area_ha (inteiro)}
function groupsToDictHa(groupsList) {
  groupsList = ee.List(ee.Algorithms.If(groupsList, groupsList, ee.List([])));
  var empty = ee.Dictionary({});
  return ee.Dictionary(groupsList.iterate(function (el, acc) {
    el  = ee.Dictionary(el);
    var v = ee.Number(el.get('value'));
    var aIntHa = ee.Number(el.get('sum'))  // m²
      .divide(1e4)                         // → ha
      .round()                             // → inteiro
      .toInt();
    return ee.Dictionary(acc).set(v.format(), aIntHa);
  }, empty));
}

// Área total (ha, inteiro) usando a máscara da imagem 
function areaTotalHa(img) {
  var dict = ee.Image.pixelArea()
    .updateMask(img.select('fire_during').mask())
    .reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: regionExport,  
      scale: SCALE,
      maxPixels: 1e13,
      tileScale: TILE_SCALE
    });

  var m2 = ee.Number(ee.Algorithms.If(
    ee.Dictionary(dict).contains('area'),
    ee.Dictionary(dict).get('area'),
    0
  ));
  return m2.divide(1e4).round().toInt();
}

// Distribuição de área (ha, inteiro) por valor de uma banda categórica/inteira
function areaByGroupHa(img, bandName) {
  var areaImg = ee.Image.pixelArea();
  var grouped = areaImg.addBands(img.select(bandName))
    .reduceRegion({
      reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'value'}),
      geometry: regionExport,
      scale: SCALE,
      maxPixels: 1e13,
      tileScale: TILE_SCALE
    });
  var groupsList = ee.Dictionary(grouped).get('groups');
  return groupsToDictHa(groupsList);
}

// Achata um dicionário para colunas, prefixando as chaves
function flattenDict(prefix, dict) {
  dict = ee.Dictionary(dict);
  var keys = dict.keys();
  var kv   = keys.map(function(k){
    return ee.Feature(null, ee.Dictionary().set(prefix + k, dict.get(k)));
  });
  var merged = ee.FeatureCollection(kv)
    .iterate(function(f, acc){
      f = ee.Feature(f);
      return ee.Dictionary(acc).combine(f.toDictionary(), true);
    }, ee.Dictionary({}));
  return ee.Dictionary(merged);
}

// -------- MAPEIA CADA IMAGEM → UMA LINHA DE ESTATÍSTICAS --------
var statsFC = col.map(function(img){
  img = ee.Image(img);

  var yFrom = ee.Number(img.get('year_from'));
  var yTo   = ee.Number(img.get('year_to'));

  // área total de transição no ano (ha, inteiro)
  var areaTransHa = areaTotalHa(img);

  // distribuições (ha, inteiros) por valor para todas as 7 bandas
  var dist_fire_during        = areaByGroupHa(img, 'fire_during');           // {0: ha, 1: ha}
  var dist_freq_before        = areaByGroupHa(img, 'freq_before');           // {k: ha}
  var dist_freq_after         = areaByGroupHa(img, 'freq_after');            // {k: ha}
  var dist_freq_before_5_year = areaByGroupHa(img, 'freq_before_5_year');    // {k: ha}
  var dist_freq_after_5_year  = areaByGroupHa(img, 'freq_after_5_year');     // {k: ha}
  var dist_near_before_year   = areaByGroupHa(img, 'nearest_before_year');   // {ano/0: ha}
  var dist_near_after_year    = areaByGroupHa(img, 'nearest_after_year');    // {ano/0: ha}

  // área que queimou no ano da transição (bucket "1"), inteiro
  var areaFireDuringHa = ee.Number(ee.Dictionary(dist_fire_during).get('1', 0)).toInt();

  // Monta propriedades base
  var baseProps = ee.Dictionary({
    year_from: yFrom,
    year_to:   yTo,
    origin_class: img.get('origin_class'),
    target_class: img.get('target_class'),
    area_fire_year_transition_ha: areaFireDuringHa,
  });

  // Anexa distribuições
  var dicts = ee.Dictionary({
    freq_before_ha:         dist_freq_before,
    freq_after_ha:          dist_freq_after,
    freq_before_5_year_ha:  dist_freq_before_5_year,
    freq_after_5_year_ha:   dist_freq_after_5_year,
    nearest_year_before_ha: dist_near_before_year,
    nearest_year_after_ha:  dist_near_after_year
  });

  var props = ee.Dictionary(ee.Algorithms.If(FLATTEN,
    baseProps 
      .combine(flattenDict('fd_',  dist_fire_during),        true)
      .combine(flattenDict('fb_',  dist_freq_before),        true)
      .combine(flattenDict('fa_',  dist_freq_after),         true)
      .combine(flattenDict('fb5_', dist_freq_before_5_year), true)
      .combine(flattenDict('fa5_', dist_freq_after_5_year),  true)
      .combine(flattenDict('nb_',  dist_near_before_year),   true)
      .combine(flattenDict('na_',  dist_near_after_year),    true),
    baseProps.combine(dicts, true)
  ));

  return ee.Feature(null, props)
    .set('system:time_start', img.get('system:time_start'));
});

// -------- VISUALIZA/EXPORTA --------
print('Linhas na tabela (anos de transição):', statsFC.size());
print('Exemplo (1ª linha):', statsFC.first());

var SELECTORS = [
  'year_to',
  'area_fire_year_transition_ha',
  'freq_before_ha',          // dicionário JSON (valores inteiros)
  'freq_after_ha',           // dicionário JSON (valores inteiros)
  'freq_before_5_year_ha',   // dicionário JSON (valores inteiros)
  'freq_after_5_year_ha',    // dicionário JSON (valores inteiros)
  'nearest_year_before_ha',  // dicionário JSON (valores inteiros)
  'nearest_year_after_ha'    // dicionário JSON (valores inteiros)
];

// EXPORTAR PARA DRIVE (CSV)
Export.table.toDrive({
  collection: statsFC.sort('year_to'),
  description: description,
  folder: folder,
  fileNamePrefix: description,
  fileFormat: 'CSV',
  selectors: SELECTORS
});