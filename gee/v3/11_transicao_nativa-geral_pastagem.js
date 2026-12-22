// ======================================================
// MapBiomas C11 -> Vegetação Nativa Geral → Pastagem
// Exporta 1 imagem por par ano-a-ano (1985-2025)
// ======================================================

// -------- REGISTRO DE VERSÃO (v3) --------
// Revisado para publicação: comentários e correção de sintaxe. Lógica e assets NÃO foram reexportados.
// Máscara do Cerrado: asset 'cerrado_IBGE_2025' (usado na produção dos assets transicoes-nativa-*-col11).
// Os scripts 12–15 usam o filtro de biomas 'IBGE_Biomas'. As duas máscaras são diferentes: reportar no paper
// ou unificar numa nova versão com reexportação (sufixo _v4).
// Correção: 'geometry().bounds' -> 'geometry().bounds()'. A versão anterior passava a função sem chamá-la.

// -------- ASSETS --------
var CONFIG = {
  LULC: 'projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas',
  // Asset de destino ajustado para refletir a origem consolidada em Pastagem
  EXPORT_PATH: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-pastagem-col11'
};

// 🔹 Cria a ImageCollection automaticamente se ela ainda não existir
//ee.data.createAsset({type: 'ImageCollection'}, CONFIG.EXPORT_PATH);

// -------- DADOS E REGIÃO --------
var lulc = ee.Image(CONFIG.LULC).unmask();

// Filtra Cerrado no asset do IBGE pelo atributo verificado
var cerradoFc = ee.FeatureCollection('projects/ee-veraarruda/assets/doutorado/cerrado_IBGE_2025');
var region = cerradoFc.geometry().bounds();

// Classe de pastagem MapBiomas
var pastureCode = 15;

// Consolidação de todos os códigos de Vegetação Nativa (Florestal, Savânica, Campestre, Alagado)
var nativeCodes = [3, 5, 6, 49, 4, 7, 12, 32, 50, 77, 11, 84];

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

    // Origem = qualquer classe de vegetação nativa
    var maskNative = from.remap(nativeCodes, ee.List.repeat(1, nativeCodes.length), 0).eq(1);

    // Destino = classe de pastagem (15)
    var toPasture = to.eq(pastureCode);

    // Transição Nativa -> Pastagem
    var transition = maskNative.and(toPasture)
      .toByte()
      .rename('transition')
      .updateMask(maskNative.and(toPasture))
      .clip(cerradoFc)
      .set({
        year_from: yFrom,
        year_to: yTo,
        origin_class: 'Vegetacao_Nativa',
        transition: 'to_pasture',
        target_class: 'Pastagem',
        target_code: pastureCode,
        'system:time_start': ee.Date.fromYMD(yTo, 1, 1).millis()
      });

    var desc = 'Native_to_pasture_' + yFrom + '_' + yTo;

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
  
  print('✅ Tasks criadas (1 por ano, total de ' + listYears.length + ' tarefas).');
});

// -------- VISUAL --------
Map.centerObject(cerradoFc, 5);