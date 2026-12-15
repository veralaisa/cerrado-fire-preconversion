/**
 * =====================================================
 * Métricas de Fogo Mensal por Pixel
 * Vegetação Nativa (soma de 4 origens) → Agricultura
 * =====================================================
 *
 * OBJETIVO:
 * Para cada pixel de transição nativo→agricultura por ano:
 * - Contagem mensal (mês 1–12) de queimas ANTES da conversão (anos anteriores)
 * - Contagem mensal (mês 1–12) de queimas DEPOIS da conversão (anos posteriores)
 * - Exporta como ImageCollection com 24 bandas (12 pré + 12 pós)
 * - Usa dados mensais do MapBiomas Fogo Col. 5.1
 *
 * ENTRADAS:
 * - ImageCollection de máscaras de transição (4 origens → agricultura; script 01–02)
 * - MapBiomas Fire Collection 5.1 (monthly burned area, 1985–2025)
 * - Limite do Cerrado (IBGE Biomas)
 *
 * SAÍDAS:
 * - ImageCollection de contagem mensal (1 imagem por ano de conversão)
 *   Localização: projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-agricultura-fogo-mensal-col11/
 *   Bandas (24 total):
 *     • pre_m01, pre_m02, ..., pre_m12 (contagem de queimas antes, por mês)
 *     • post_m01, post_m02, ..., post_m12 (contagem de queimas depois, por mês)
 *   Valores: nº de anos com queima naquele mês (0–40)
 *
 * NOTAS:
 * - Escala: 30 m (resolução MapBiomas)
 * - Período: 1985–2025
 * - Máscara: agrupa as 4 origens em UMA única máscara (máximo = unificação)
 * - Contagem: nº de anos (antes/depois) em que cada mês teve queima
 * - Alimenta fenologia (Fase 3)
 *
 * REFERÊNCIAS:
 * - MapBiomas Fogo Col. 5.1 mensal: projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_monthly_burned_v1
 *
 * DATA: criado em 2026
 */

// ======================================================
// EXPORT: CONTAGEM POR MÊS (1..12) no PIXEL
// TRANSIÇÃO: Vegetação Nativa Geral (Soma das 4 origens) → Agricultura
// ======================================================

// ----------------------
// ENTRADAS E CONFIGURAÇÕES
// ----------------------
var icNat = ee.ImageCollection(
  'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-col11'
);

var fireM = ee.Image(
  'projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_monthly_burned_v1'
);

// Asset de saída unificado para Agricultura
var outBase = 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-agricultura-fogo-mensal-col11';

var YMIN = 1985;
var YMAX = 2026;

// Geometria de segurança caso 'geometry' não esteja ativa no editor
var biomas = ee.FeatureCollection('projects/ee-ipam/assets/IBGE/IBGE_Biomas');
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var regionExport = (typeof geometry !== 'undefined') ? geometry : cerradoFc.geometry().bounds();

// ----------------------
// ANOS E BANDAS DE FOGO
// ----------------------
var fireBands = fireM.bandNames();
var fireYears = fireBands.map(function(b){
  return ee.Number.parse(ee.String(b).split('_').get(-1)).toInt();
}).sort();

function filterYears(list, filt) {
  var fc = ee.FeatureCollection(ee.List(list).map(function(y){
    return ee.Feature(null, {item: ee.Number(y)});
  }));
  return ee.List(fc.filter(filt).aggregate_array('item'));
}

function bandName(y){
  return ee.String('burned_monthly_').cat(ee.Number(y).format());
}

function bandsBeforeAll(yTo){
  var yrs = filterYears(fireYears, ee.Filter.lt('item', ee.Number(yTo)));
  return yrs.map(function(y){ return bandName(y); });
}

function bandsAfterAll(yTo){
  var yrs = filterYears(fireYears, ee.Filter.gt('item', ee.Number(yTo)));
  return yrs.map(function(y){ return bandName(y); });
}

// ----------------------
// CONTAGEM POR MÊS
// ----------------------
function monthCounts(imgMonths, bandList, prefix){
  bandList = ee.List(bandList);

  var outNames = ee.List.sequence(1,12).map(function(m){
    return ee.String(prefix).cat('_m').cat(ee.Number(m).format('%02d'));
  });

  var empty = ee.Image.constant(ee.List.repeat(0, 12)).rename(outNames).toInt16();

  var imgs = ee.List.sequence(1,12).map(function(m){
    m = ee.Number(m);
    var c = imgMonths.select(bandList).eq(m).reduce(ee.Reducer.sum());
    return c.rename(ee.String(prefix).cat('_m').cat(ee.Number(m).format('%02d'))).toInt16();
  });

  var stacked = ee.ImageCollection.fromImages(imgs).toBands().rename(outNames);
  return ee.Image(ee.Algorithms.If(bandList.size().gt(0), stacked, empty));
}

// ----------------------
// AGRUPAMENTO E EXPORTAÇÃO
// ----------------------

// 1. Extrai a lista única de 'year_to' disponíveis na coleção
var yearsTo = icNat.aggregate_array('year_to').distinct().sort();

yearsTo.evaluate(function(yearList){
  if (!yearList || !yearList.length) {
    print('⚠️ Nenhum ano encontrado na coleção de entrada.');
    return;
  }

  print('Processando ' + yearList.length + ' anos agrupados (Vegetação Nativa Total -> Agricultura)...');

  yearList.forEach(function(yTo){
    yTo = parseInt(yTo, 10);
    var yFrom = yTo - 1;

    if (yTo < YMIN || yTo > YMAX) return;

    // Unifica (soma/OR) todas as 4 origens do par de anos atual em UMA só máscara
    var transGroup = icNat.filter(ee.Filter.eq('year_to', yTo));
    var transUnionMask = transGroup.reduce(ee.Reducer.max()).selfMask();

    var beforeBands = bandsBeforeAll(yTo);
    var afterBands  = bandsAfterAll(yTo);

    var cntPre  = monthCounts(fireM, beforeBands, 'pre');
    var cntPost = monthCounts(fireM, afterBands,  'post');

    var out = ee.Image.cat([cntPre, cntPost])
      .updateMask(transUnionMask)
      .set({
        idx: 'nat_to_agri_' + yFrom + '_' + yTo,
        year_from: yFrom,
        year_to: yTo,
        transition: 'native_all_to_agriculture',
        'system:time_start': ee.Date.fromYMD(yTo,1,1).millis()
      });

    var assetName = 'nat_to_agri_fire_monthly_c51_' + yFrom + '_' + yTo;

    Export.image.toAsset({
      image: out,
      description: assetName,
      assetId: outBase + '/' + assetName,
      region: regionExport,
      scale: 30,
      maxPixels: 1e13,
      pyramidingPolicy: {'.default':'mode'},
      overwrite: true
    });
  });
});
