/**
 * =====================================================
 * MapBiomas Cobertura e Uso Col. 11 → Transições para Agricultura
 * =====================================================
 *
 * OBJETIVO:
 * Exportar transições ano a ano (1985-2024) para classe agricultura,
 * começando em 4 origens de vegetação nativa no Cerrado.
 *
 * ENTRADAS:
 * - MapBiomas Brazil Collection 11 (LULC, 30 m, classificação anual)
 * - Limite do Cerrado (IBGE Biomas)
 *
 * SAÍDAS:
 * - 160 imagens (4 origens × 40 anos) em assets GEE
 *   Nomeadas: {origin}_to_agriculture_{year_from}_{year_to}
 *   Localização: projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-col11/
 *
 * CLASSES AGRÍCOLAS INCLUÍDAS:
 * MapBiomas codes: 18, 19, 39, 20, 40, 62, 41, 36, 46, 47, 35, 48
 * (Lavoura temporária, perene, silvicultura, mosaico agrícola, etc.)
 *
 * ORIGENS DE VEGETAÇÃO NATIVA:
 * 1. Formação Florestal (codes 3, 5, 6, 49)
 * 2. Formação Savânica (codes 4, 7)
 * 3. Formação Campestre (codes 12, 32, 50, 77)
 * 4. Campo Alagado (codes 11, 84)
 *
 * NOTAS:
 * - Escala: 30 m (resolução MapBiomas)
 * - Período: transições de 1985–1986 até 2024–2025
 * - Máscara: apenas pixels onde a origem tinha vegetação nativa E o destino é agrícola
 * - Export para assets (não rasters grandes em Cloud Storage)
 *
 * DATA: criado em 2026
 * COLEÇÕES: MapBiomas Col. 11.0; IBGE Biomas
 */

// -------- ASSETS --------
var CONFIG = {
  LULC: 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas',
  EXPORT_PATH: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-col11'
};

// -------- DADOS E REGIÃO --------
var lulc = ee.Image(CONFIG.LULC).unmask();

// Filtra Cerrado no asset do IBGE pelo atributo verificado
var biomas = ee.FeatureCollection(CONFIG.BIOMES);
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var region = cerradoFc.geometry().bounds();

// Classes agrícolas MapBiomas
var agricCode = [18,19,39,20,40,62,41,36,46,47,35,48];

var origins = [
  {name:'Formacao_Florestal', codes:[3,5,6,49]},
  {name:'Formacao_Savanica', codes:[4,7]},
  {name:'Formacao_Campestre', codes:[12,32,50,77]},
  {name:'Campo_Alagado', codes:[11,84]}
];

// -------- ANOS (Transições de 1985-1986 até 2024-2025) --------
var years = ee.List.sequence(1985, 2024).map(function(y){ return ee.Number(y).toInt(); });

// ======================================================
// EXPORTAÇÃO
// ======================================================
years.evaluate(function(listYears){
  listYears.forEach(function(yFrom){
    var yTo = yFrom + 1;
    var from = lulc.select('classification_' + yFrom);
    var to   = lulc.select('classification_' + yTo);

    // Destino = qualquer classe agrícola
    var toAgric = to.remap(agricCode, ee.List.repeat(1, agricCode.length), 0).eq(1);

    origins.forEach(function(origin){
      var maskOrigin = from.remap(origin.codes, ee.List.repeat(1, origin.codes.length), 0).eq(1);

      var transition = maskOrigin.and(toAgric)
        .toByte()
        .rename('transition')
        .updateMask(maskOrigin.and(toAgric))
        .clip(cerradoFc)
        .set({
          year_from: yFrom,
          year_to: yTo,
          origin_class: origin.name,
          transition: 'to_agriculture',
          target_class: 'Agriculture',
          target_codes: agricCode.join(','),
          'system:time_start': ee.Date.fromYMD(yTo, 1, 1).millis()
        });

      var desc = origin.name + '_to_agriculture_' + yFrom + '_' + yTo;

      Export.image.toAsset({
        image: transition,
        description: desc,
        assetId: CONFIG.EXPORT_PATH + '/' + desc,
        region: region,
        scale: 30,
        maxPixels: 1e13,
        overwrite: true
      });
    });
  });
  print('✅ Tasks criadas (4 por ano).');
});

// -------- VISUAL --------
Map.centerObject(cerradoFc, 5);
