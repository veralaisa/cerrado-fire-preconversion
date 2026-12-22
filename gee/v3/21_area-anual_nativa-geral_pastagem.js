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
// ======================================================
// ESTATÍSTICAS ANUAIS DE ÁREA DE TRANSIÇÃO
// Vegetação Nativa Geral → Pastagem (MapBiomas Col11)
// Bioma: Cerrado (Limite Oficial IBGE 2025)
// ======================================================

// ================================
// CONFIGURAÇÃO
// ================================
var dataset     = 'NatToPasture';
var description = 'csv-annual-area-cerrado-' + dataset + '-Col11';
var folder      = 'cerrado-estatisticas';
var scale       = 30;

// -------- NOVO LIMITE DO BIOMA CERRADO (IBGE) --------
var cerradoFc = ee.FeatureCollection('projects/ee-veraarruda/assets/doutorado/cerrado_IBGE_2025');
var region = cerradoFc.geometry().bounds(); // 🚀 .bounds() corrigido com parênteses

// -------- NOVO ASSET DE TRANSIÇÃO (COL11 - NATIVA GERAL -> PASTAGEM) --------
var ic = ee.ImageCollection('projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-pastagem-col11');

// Extrai dinamicamente a lista de anos presentes na coleção
var availableYears = ic.aggregate_array('year_to').distinct();

print('ImageCollection (pasture):', ic);
print('Anos disponíveis na coleção:', availableYears);

// ================================
// PROCESSAR CADA IMAGEM
// ================================
// pixelArea em km²
var pixelAreaKm2 = ee.Image.pixelArea().divide(1e6).rename('area_km2');

// Filtra dinamicamente apenas os anos presentes e a transição para pastagem
var results = ee.FeatureCollection(
  ic
    .filter(ee.Filter.inList('year_to', availableYears)) // 🔹 Filtro flexível pelos anos disponíveis
    .filter(ee.Filter.eq('transition', 'to_pasture'))
    .map(function(img) {
      img = ee.Image(img);

      // Garante máscara binária (qualquer valor > 0 vira 1)
      var mask = img.select(0).gt(0);

      // Área km² mascarada onde ocorreu a transição
      var areaImg = pixelAreaKm2.updateMask(mask);

      // Soma dentro da bounding box do Cerrado
      var areaKm2 = ee.Number(
        areaImg.reduceRegion({
          reducer: ee.Reducer.sum(),
          geometry: region,
          scale: scale,
          maxPixels: 1e13,
          tileScale: 4
        }).get('area_km2')
      );

      // Metadados da imagem
      var yFrom = ee.Number(img.get('year_from'));
      var yTo   = ee.Number(img.get('year_to'));

      return ee.Feature(null, {
        'Dado'        : dataset,
        'Ano'         : yTo,
        'Área km²'    : areaKm2,
        'Área ha'     : areaKm2.multiply(100).round().toInt(),
        'year_from'   : yFrom,
        'origin_class': img.get('origin_class'),
        'target_class': img.get('target_class')
      });
    })
);

// Conferências rápidas no console
print('Tamanho da IC processada:', results.size());
print('Resultados (amostra):', results.limit(10));

// ================================
// EXPORTAR RESULTADOS (CSV)
// ================================
Export.table.toDrive({
  collection: results.sort('Ano'),
  description: description,
  folder: folder,
  fileNamePrefix: description,
  fileFormat: 'CSV',
  selectors: ['Dado', 'Ano', 'Área km²', 'Área ha']  // Mantido rigorosamente os mesmos seletores
});

// -------- VISUALIZAÇÃO NO MAPA --------
var cerradoOutline = cerradoFc.style({color: 'black', fillColor: '00000000', width: 2});
Map.addLayer(cerradoOutline, {}, 'Cerrado – Limite IBGE 2025');
Map.centerObject(cerradoFc, 5);