// ======================================================
// MapBiomas C11 -> Vegetação Nativa Geral → Agricultura / Pastagem
// Agregação Anual Acumulada (1985-2025) via Reducer.max()
// Exporta 2 RASTERS SEPARADOS para o Google Drive
// ======================================================

// -------- REGISTRO DE VERSÃO (v3) --------
// Sem alteração de lógica. Produto para figuras e inspeção; NÃO entra na cadeia de métricas (scripts 30–33).
// Máscara do Cerrado: filtro 'IBGE_Biomas'. Reducer.max sobre binários = OU lógico:
// pixel = 1 se houve conversão em qualquer par de anos entre 1985 e 2025.
// Saída no Drive (não é asset). Para o paper, usar as máscaras de transição (10–13), não este raster.

// -------- ASSETS E CONFIGURAÇÕES --------
var CONFIG = {
  LULC: 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas',
  FOLDER: 'cerrado-rasters-transicao',
  DESC_AGRIC: 'transicao_acumulada_nativa_agricultura_1985_2025',
  DESC_PAST:  'transicao_acumulada_nativa_pastagem_1985_2025'
};

var lulc = ee.Image(CONFIG.LULC).unmask();

// Bioma Cerrado (IBGE)
var biomas = ee.FeatureCollection(CONFIG.BIOMES);
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var region = cerradoFc.geometry().bounds();

// -------- CLASSES MAPBIOMAS COL 11 --------
var agricCode = [18, 19, 39, 20, 40, 62, 41, 36, 46, 47, 35, 48];
var pastureCode = [15];
var nativeCode = [3, 4, 5, 6, 7, 11, 12, 32, 49, 50, 77, 84];

// -------- ANOS (1985-1986 até 2024-2025) --------
var years = ee.List.sequence(1985, 2024);

// ======================================================
// CÁLCULO DAS TRANSIÇÕES ANO A ANO (AGRICULTURA E PASTAGEM)
// ======================================================
var transitionsList = years.map(function(yFrom){
  yFrom = ee.Number(yFrom).toInt();
  var yTo = yFrom.add(1);

  var fromBand = ee.String('classification_').cat(yFrom.format('%d'));
  var toBand   = ee.String('classification_').cat(yTo.format('%d'));

  var from = lulc.select(fromBand);
  var to   = lulc.select(toBand);

  var maskNative = from.remap(nativeCode, ee.List.repeat(1, nativeCode.length), 0).eq(1);
  var toAgric    = to.remap(agricCode, ee.List.repeat(1, agricCode.length), 0).eq(1);
  var toPasture  = to.remap(pastureCode, ee.List.repeat(1, pastureCode.length), 0).eq(1);

  return ee.Dictionary({
    'agric': maskNative.and(toAgric),
    'pasture': maskNative.and(toPasture)
  });
});

// Separação das coleções de imagens
var agricCol = ee.ImageCollection(transitionsList.map(function(d){ return ee.Dictionary(d).get('agric'); }));
var pastCol  = ee.ImageCollection(transitionsList.map(function(d){ return ee.Dictionary(d).get('pasture'); }));

// Consolidação dos 2 rasters binários acumulados (1 = converteu no período)
var totalAgricRaster = agricCol.reduce(ee.Reducer.max())
  .toByte()
  .rename('transition')
  .selfMask()
  .clip(cerradoFc);

var totalPastureRaster = pastCol.reduce(ee.Reducer.max())
  .toByte()
  .rename('transition')
  .selfMask()
  .clip(cerradoFc);

// ======================================================
// EXPORTAÇÃO DOS RASTERS PARA O DRIVE
// ======================================================
//1. Nativo -> Agricultura
Export.image.toDrive({
  image: totalAgricRaster,
  description: CONFIG.DESC_AGRIC,
  folder: CONFIG.FOLDER,
  fileNamePrefix: CONFIG.DESC_AGRIC,
  region: region,
  scale: 30,
  maxPixels: 1e13
});

// 2. Nativo -> Pastagem
Export.image.toDrive({
  image: totalPastureRaster,
  description: CONFIG.DESC_PAST,
  folder: CONFIG.FOLDER,
  fileNamePrefix: CONFIG.DESC_PAST,
  region: region,
  scale: 30,
  maxPixels: 1e13
});

print('✅ Tasks criadas para exportar os 2 rasters acumulados (Agricultura e Pastagem).');

// ======================================================
// VALIDAÇÃO VISUAL NO MAPA
// ======================================================
Map.centerObject(cerradoFc, 5);

var cerradoOutline = ee.Image().byte().paint({featureCollection: cerradoFc, color: 1, width: 2});
Map.addLayer(cerradoOutline, {palette: '000000'}, 'Cerrado - Limite IBGE');

// Camadas para inspeção visual
Map.addLayer(totalPastureRaster, {palette: ['#f39c12']}, 'Transição Acumulada Nativo -> Pastagem');
Map.addLayer(totalAgricRaster, {palette: ['#e74c3c']}, 'Transição Acumulada Nativo -> Agricultura');