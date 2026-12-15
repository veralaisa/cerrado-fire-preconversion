/**
 * =====================================================
 * Métricas de Fogo por Pixel: Transições → Agricultura
 * Integra MapBiomas Fogo (Col. 5.1) com transições (script 01)
 * =====================================================
 *
 * OBJETIVO:
 * Para cada pixel de transição nativo→agricultura:
 * - Detecta anos de queima antes, durante e após a conversão
 * - Calcula frequência de queima (nº de anos) em cada período
 * - Identifica o ano mais próximo do evento em cada período
 * - Exporta como ImageCollection de métricas per-pixel
 *
 * ENTRADAS:
 * - ImageCollection de máscaras de transição (script 01)
 * - MapBiomas Fire Collection 5.1 (annual burned area, 1985–2025)
 * - Limite do Cerrado (IBGE Biomas)
 *
 * SAÍDAS:
 * - ImageCollection de métricas (1 imagem por transição pixel)
 *   Localização: projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-fogo-metricas-col11/
 *   Bandas:
 *     • nearest_before_year (int16): ano mais próximo com fogo ANTES da conversão
 *     • nearest_after_year (int16): ano mais próximo com fogo DEPOIS da conversão
 *     • fire_during (byte): pixel queimado no ano de conversão? (0–1)
 *     • freq_before (byte): nº de anos com fogo ANTES da conversão
 *     • freq_after (byte): nº de anos com fogo DEPOIS da conversão
 *
 * NOTAS:
 * - Escala: 30 m (resolução MapBiomas)
 * - Período: 1985–2025
 * - Máscara: apenas pixels de transição (via script 01)
 * - nearest_before_year / nearest_after_year podem ser 0 se não houver fogo antes/depois
 * - freq_before/after: conte anos, não intensidade
 *
 * REFERÊNCIAS:
 * - MapBiomas Fogo Col. 5.1: projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1
 * - Alimenta análise de fenologia e supressão de fogo pós-conversão (Fase 3)
 *
 * DATA: criado em 2026
 */

// ======================
// CONFIGURAÇÃO E ASSETS
// ======================
var CONFIG = {
  START_YEAR: 1985,
  END_YEAR: 2025,
  IC_TRANSITIONS: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-col11',
  FIRE_ANNUAL: 'projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas',
  OUT_BASE: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-fogo-metricas-col11'
};

// Bioma Cerrado (IBGE)
var biomas = ee.FeatureCollection(CONFIG.BIOMES);
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
var region = cerradoFc.geometry().bounds();

var icNat = ee.ImageCollection(CONFIG.IC_TRANSITIONS);
var fire = ee.Image(CONFIG.FIRE_ANNUAL);

// ======================
// PREPARO DO CUBO DE FOGO (1985-2025)
// ======================
var fireBands = fire.bandNames();
var fireYears = fireBands.map(function(b){
  return ee.Number.parse(ee.String(b).split('_').get(-1)).toInt();
}).sort();

var fireBin = ee.ImageCollection.fromImages(
  fireYears.map(function(y){
    var b = ee.String('burned_area_').cat(ee.Number(y).format());
    return fire.select([b]).gt(0).toByte().rename(b);
  })
).toBands().rename(fireBands);

// ======================
// FUNÇÕES AUXILIARES
// ======================
function filterYears(list, filt) {
  var fc = ee.FeatureCollection(ee.List(list).map(function(y){
    return ee.Feature(null, {item: ee.Number(y)});
  }));
  return ee.List(fc.filter(filt).aggregate_array('item'));
}

function bandsBeforeAll(yTo){
  var yrs = filterYears(fireYears, ee.Filter.lt('item', yTo));
  return yrs.map(function(y){ return ee.String('burned_area_').cat(ee.Number(y).format()); });
}
function bandsAfterAll(yTo){
  var yrs = filterYears(fireYears, ee.Filter.gt('item', yTo));
  return yrs.map(function(y){ return ee.String('burned_area_').cat(ee.Number(y).format()); });
}
function bandDuring(yTo){ return ee.String('burned_area_').cat(ee.Number(yTo).format()); }

// ======================
// LISTA DE ORIGENS
// ======================
var origins = [
  'Formacao_Florestal',
  'Formacao_Savanica',
  'Formacao_Campestre',
  'Campo_Alagado'
];

// ======================
// LOOP PRINCIPAL: por origem
// ======================
icNat.aggregate_array('system:index').evaluate(function(indices){
  if (!indices || !indices.length) {
    print('⚠️ Nenhuma transição encontrada.');
    return;
  }

  origins.forEach(function(origin){
    var selIdx = indices.filter(function(idx){
      return idx.indexOf(origin + '_to_agriculture_') !== -1;
    });

    if (!selIdx.length) {
      print('⚠️ Nenhum índice encontrado para', origin);
      return;
    }

    print('✅ Criando tasks para origem:', origin, ' → total:', selIdx.length);

    selIdx.forEach(function(idx){
      var parts = idx.split('_');
      var yFrom = parseInt(parts[parts.length - 2], 10);
      var yTo   = parseInt(parts[parts.length - 1], 10);

      var trans = icNat.filter(ee.Filter.eq('system:index', idx)).first();
      var transMask = ee.Image(trans).select('transition').selfMask();

      // ==== Métricas de fogo ====
      var fireDuring = fireBin.select([bandDuring(yTo)]).rename('fire_during').toByte();

      var freqBefore = ee.Image(
        ee.Algorithms.If(
          ee.List(bandsBeforeAll(yTo)).size().gt(0),
          fireBin.select(bandsBeforeAll(yTo)).reduce(ee.Reducer.sum()).rename('freq_before'),
          ee.Image(0).rename('freq_before')
        )
      ).toByte();

      var freqAfter = ee.Image(
        ee.Algorithms.If(
          ee.List(bandsAfterAll(yTo)).size().gt(0),
          fireBin.select(bandsAfterAll(yTo)).reduce(ee.Reducer.sum()).rename('freq_after'),
          ee.Image(0).rename('freq_after')
        )
      ).toByte();

      var yearsBefore = filterYears(fireYears, ee.Filter.lt('item', yTo));
      var yearsAfter  = filterYears(fireYears, ee.Filter.gt('item', yTo));

      var nearestBefore = ee.Image(
        ee.Algorithms.If(
          ee.List(yearsBefore).size().gt(0),
          ee.ImageCollection.fromImages(
            yearsBefore.map(function(y){
              var b = ee.String('burned_area_').cat(ee.Number(y).format());
              return fireBin.select([b]).selfMask()
                .multiply(ee.Image.constant(y)).toFloat().rename('y');
            })
          ).reduce(ee.Reducer.max()).rename('nearest_before_year').toInt16(),
          ee.Image(0).toInt16().rename('nearest_before_year')
        )
      );

      var nearestAfter = ee.Image(
        ee.Algorithms.If(
          ee.List(yearsAfter).size().gt(0),
          ee.ImageCollection.fromImages(
            yearsAfter.map(function(y){
              var b = ee.String('burned_area_').cat(ee.Number(y).format());
              return fireBin.select([b]).selfMask()
                .multiply(ee.Image.constant(y)).toFloat().rename('y');
            })
          ).reduce(ee.Reducer.min()).rename('nearest_after_year').toInt16(),
          ee.Image(0).toInt16().rename('nearest_after_year')
        )
      );

      var out = ee.Image.cat([
        nearestBefore,
        nearestAfter,
        fireDuring,
        freqBefore,
        freqAfter
      ])
      .updateMask(transMask)
      .clip(cerradoFc)
      .set({
        idx: idx,
        year_from: yFrom,
        year_to: yTo,
        origin_class: origin,
        transition: 'to_agriculture',
        'system:time_start': ee.Date.fromYMD(yTo, 1, 1).millis()
      });

      var desc = origin + '_to_agriculture_' + yFrom + '_' + yTo;

      Export.image.toAsset({
        image: out,
        description: 'fire_metrics_' + desc,
        assetId: CONFIG.OUT_BASE + '/fire_metrics_' + desc,
        region: region,
        scale: 30,
        maxPixels: 1e13,
        pyramidingPolicy: {'.default': 'mode'},
        overwrite: true
      });
    });
  });
});
