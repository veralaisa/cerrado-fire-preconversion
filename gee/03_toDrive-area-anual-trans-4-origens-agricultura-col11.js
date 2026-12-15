/**
 * =====================================================
 * Área Anual de Transições para Agricultura
 * Extrai por ano + origem, exporta para Google Drive
 * =====================================================
 *
 * OBJETIVO:
 * Agregação de máscara de transição (script 01) em estatísticas anuais de área
 * por origem, desagregadas. Formato: tabela CSV (Ano, Origem, Área km², Área ha).
 *
 * ENTRADAS:
 * - ImageCollection de máscaras de transição (script 01)
 * - Limite do Cerrado (IBGE Biomas)
 *
 * SAÍDAS:
 * - 1 CSV no Google Drive: csv-annual-area-cerrado-4origens-ToAgriculture.csv
 * - Colunas: Dado, Ano, Origem, Área km², Área ha
 *
 * NOTAS:
 * - Escala: 30 m (Área do pixel = 900 m² = 0,09 ha)
 * - Redutor: sum (soma de pixels × área do pixel)
 * - Filtro: apenas transições com transition='to_agriculture'
 *
 * REFERÊNCIAS:
 * - Alimenta a Fase 2 (data/processed/conversion_events.csv)
 *
 * DATA: criado em 2026
 */

// ================================
// CONFIGURAÇÃO
// ================================
var CONFIG = {
  DATASET: '4origens-ToAgriculture',
  FOLDER: 'cerrado-estatisticas',
  SCALE: 30,
  START_YEAR: 1986,
  END_YEAR: 2025,
  IC_ASSET: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-col11',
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
print('ImageCollection (agric):', ic);

// ================================
// PROCESSAR CADA IMAGEM
// ================================
var pixelAreaKm2 = ee.Image.pixelArea().divide(1e6).rename('area_km2');

var results = ee.FeatureCollection(
  ic
    .filter(ee.Filter.eq('transition', 'to_agriculture'))
    .map(function(img) {
      img = ee.Image(img);

      var mask = img.select(0).gt(0);
      var areaImg = pixelAreaKm2.updateMask(mask);

      var areaKm2 = ee.Number(
        areaImg.reduceRegion({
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

print('Tamanho da IC:', ic.size());
print('Resultados (amostra):', results.limit(5));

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
