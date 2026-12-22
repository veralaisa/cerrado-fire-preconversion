/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = 
    /* color: #d63000 */
    /* displayProperties: [
      {
        "type": "rectangle"
      }
    ] */
    ee.Geometry.Polygon(
        [[[-61.198180044817036, -1.6464084439590172],
          [-61.198180044817036, -24.90517530103904],
          [-41.159117544817036, -24.90517530103904],
          [-41.159117544817036, -1.6464084439590172]]], null, false);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
// ================================ 
// CONFIGURAÇÃO
// ================================
var CONFIG = {
  DATASET: '4origens-ToPasture',
  FOLDER: 'cerrado-estatisticas',
  SCALE: 30,
  START_YEAR: 1986,
  END_YEAR: 2025,
  IC_ASSET: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-pastagem-col11',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas'
};

var description = 'csv-annual-area-cerrado-' + CONFIG.DATASET;

// Bioma Cerrado (IBGE)
var biomas = ee.FeatureCollection(CONFIG.BIOMES);
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var region = cerradoFc.geometry().bounds();

// ImageCollection de transições
var ic = ee.ImageCollection(CONFIG.IC_ASSET);
print('ImageCollection (pasture):', ic);

// ================================
// PROCESSAR CADA IMAGEM (Ano = year_to)
// ================================
var pixelAreaKm2 = ee.Image.pixelArea().divide(1e6).rename('area_km2');

var results = ee.FeatureCollection(
  ic
    .filter(ee.Filter.eq('transition', 'to_pasture'))
    .filter(ee.Filter.gte('year_to', CONFIG.START_YEAR))
    .filter(ee.Filter.lte('year_to', CONFIG.END_YEAR))
    .map(function(img) {
      img = ee.Image(img);

      var mask = img.select(0).gt(0);
      var areaKm2 = ee.Number(
        pixelAreaKm2.updateMask(mask).reduceRegion({
          reducer: ee.Reducer.sum(),
          geometry: region,
          scale: CONFIG.SCALE,
          maxPixels: 1e13,
          tileScale: 2
        }).get('area_km2')
      );

      return ee.Feature(null, {
        'Ano': ee.Number(img.get('year_to')),
        'Origem': img.get('origin_class'),
        'Área km²': areaKm2,
        'Área ha': areaKm2.multiply(100),
        'Dado': CONFIG.DATASET
      });
    })
);

// Conferência
print('Resultados (amostra) – Pasture:', results.limit(5));

// ================================
// EXPORTAR RESULTADOS
// ================================
Export.table.toDrive({
  collection: results,
  description: description,
  folder: CONFIG.FOLDER,
  fileNamePrefix: description,
  fileFormat: 'CSV',
  selectors: ['Dado', 'Ano', 'Origem', 'Área km²', 'Área ha']
});

var cerradoOutline = ee.Image().byte().paint({featureCollection: cerradoFc, color: 1, width: 2});
Map.addLayer(cerradoOutline, {palette: '000000'}, 'Cerrado – limite IBGE');
Map.centerObject(region, 5);