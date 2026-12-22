// ======================================================
// MapBiomas C11 -> 4 Origens → Agricultura (multi-classes)
// Exporta 4 imagens por par ano-a-ano (1985-2025)
// ======================================================

// -------- ASSETS --------
var CONFIG = {
  LULC: 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas',
  EXPORT_PATH: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-col11'
};

// -------- REGISTRO DE VERSÃO (v3) --------
// Sem alteração de lógica. Entrada da cadeia de 4 origens (scripts 22–23, 32–33, 42–43, 01).
// Máscara do Cerrado: filtro 'IBGE_Biomas' (difere da máscara de 10–11, que usa 'cerrado_IBGE_2025').
// Origens: Formacao_Florestal [3,5,6,49]; Formacao_Savanica [4,7]; Formacao_Campestre [12,32,50,77]; Campo_Alagado [11,84].
// Destino: agricultura (códigos em agricCode). Um asset por origem e par de anos (year_from, year_to).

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