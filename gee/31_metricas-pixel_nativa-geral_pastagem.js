/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = 
    /* color: #d63000 */
    /* shown: false */
    /* displayProperties: [
      {
        "type": "rectangle"
      }
    ] */
    ee.Geometry.Polygon(
        [[[-60.81633907919074, -2.2563878690273325],
          [-60.81633907919074, -24.940586262357392],
          [-41.30462032919074, -24.940586262357392],
          [-41.30462032919074, -2.2563878690273325]]], null, false);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
// ======================================================
// SCRIPT: métricas de fogo por pixel em áreas de transição Nativo → Pastagem
// (MapBiomas Fogo Col5.1 & MapBiomas LULC Col11)
// ======================================================
// Para cada ano de transição, o script exporta uma imagem (asset) contendo:
// - nearest_before_year → ano do fogo mais próximo ANTES
// - nearest_after_year  → ano do fogo mais próximo DEPOIS
// - fire_during         → 0/1 se houve fogo no ano da transição
// - freq_before         → frequência de fogo em todo histórico ANTES
// - freq_after          → frequência de fogo em todo histórico DEPOIS
// - freq_after_5_year   → frequência de fogo nos 5 anos DEPOIS
// - freq_before_5_year  → frequência de fogo nos 5 anos ANTES
//
// Saída: um asset por ano de transição, mascarado apenas nos pixels que transitaram.
// ======================================================

// ======================
// ENTRADAS
// ======================
// 1. Coleção de Transições Nativas -> Pastagem (Col11 Unificada)
var icNat = ee.ImageCollection('projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-pastagem-col11');

// 2. MapBiomas Fogo Coleção 5.1
var fire = ee.Image('projects/mapbiomas-public/assets/brazil/fire/collection5_1/mapbiomas_fire_collection51_annual_burned_v1');

// 3. Região (Cerrado IBGE 2025)
var cerradoFc = ee.FeatureCollection('projects/ee-veraarruda/assets/doutorado/cerrado_IBGE_2025');
var region = cerradoFc.geometry().bounds();

Map.addLayer(cerradoFc.style({color:'black', fillColor:'00000000', width:2}), {}, 'Cerrado - IBGE');
Map.centerObject(region, 5);

// 4. Saída (coleção deve existir previamente no Assets)
var outBase = 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-nativa-pastagem-fogo-metricas-col11';

// 🔹 Cria a ImageCollection automaticamente se ela ainda não existir
// ee.data.createAsset({type: 'ImageCollection'}, outBase);

// ======================
// PREPARO: gera cubo binário de fogo (0/1 por ano)
// ======================
var fireBands = fire.bandNames();
var fireYears = fireBands.map(function(b){
  return ee.Number.parse(ee.String(b).split('_').get(-1)).toInt();
}).sort();

var fireBin = ee.ImageCollection.fromImages(
  fireYears.map(function(y){
    y = ee.Number(y).toInt();
    var b = ee.String('burned_area_').cat(y.format());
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
  var yrs = filterYears(fireYears, ee.Filter.lt('item', ee.Number(yTo)));
  return yrs.map(function(y){ return ee.String('burned_area_').cat(ee.Number(y).format()); });
}

function bandsAfterAll(yTo){
  var yrs = filterYears(fireYears, ee.Filter.gt('item', ee.Number(yTo)));
  return yrs.map(function(y){ return ee.String('burned_area_').cat(ee.Number(y).format()); });
}

function bandsBeforeWindow(yTo, N){
  var yrs = filterYears(
    fireYears,
    ee.Filter.and(
      ee.Filter.gte('item', ee.Number(yTo).subtract(N)),
      ee.Filter.lt('item', ee.Number(yTo))
    )
  );
  return yrs.map(function(y){ return ee.String('burned_area_').cat(ee.Number(y).format()); });
}

function bandsAfterWindow(yTo, M){
  var yrs = filterYears(
    fireYears,
    ee.Filter.and(
      ee.Filter.lte('item', ee.Number(yTo).add(M)),
      ee.Filter.gt('item', ee.Number(yTo))
    )
  );
  return yrs.map(function(y){ return ee.String('burned_area_').cat(ee.Number(y).format()); });
}

function bandDuring(yTo){ return ee.String('burned_area_').cat(ee.Number(yTo).format()); }

var N_BEFORE = 5;
var M_AFTER  = 5;

// ======================
// LOOP: percorre cada ano de transição e exporta métricas
// ======================
icNat.aggregate_array('system:index').evaluate(function(indices){
  if (!indices || !indices.length) {
    print('⚠️ Nenhum índice encontrado na ImageCollection de entrada.');
    return;
  }
  print('Total de imagens de transição encontradas:', indices.length);

  indices.forEach(function(idx){
    var transImg = icNat.filter(ee.Filter.eq('system:index', idx)).first();
    var transMask = ee.Image(transImg).select(0).selfMask();

    // Tenta pegar os metadados da própria imagem; se não existir, realiza o parse do ID
    var yTo = ee.Number(ee.Algorithms.If(
      transImg.get('year_to'),
      transImg.get('year_to'),
      ee.Number.parse(ee.String(idx).split('_').get(-1))
    ));
    
    var yFrom = ee.Number(ee.Algorithms.If(
      transImg.get('year_from'),
      transImg.get('year_from'),
      ee.Number.parse(ee.String(idx).split('_').get(-2))
    ));

    // Converte para inteiros locais do JavaScript
    yTo.evaluate(function(yToVal){
      yFrom.evaluate(function(yFromVal){

        // ---- Fogo no ano da transição
        var fireDuring = fireBin.select([bandDuring(yToVal)]).rename('fire_during').toByte();

        // ---- Frequências antes/depois (histórico completo)
        var beforeAllBands = bandsBeforeAll(yToVal);
        var afterAllBands  = bandsAfterAll(yToVal);

        var freqBefore = ee.Image(
          ee.Algorithms.If(
            ee.List(beforeAllBands).size().gt(0),
            fireBin.select(beforeAllBands).reduce(ee.Reducer.sum()).rename('freq_before'),
            ee.Image(0).rename('freq_before')
          )
        ).toByte();

        var freqAfter = ee.Image(
          ee.Algorithms.If(
            ee.List(afterAllBands).size().gt(0),
            fireBin.select(afterAllBands).reduce(ee.Reducer.sum()).rename('freq_after'),
            ee.Image(0).rename('freq_after')
          )
        ).toByte();

        // ---- Frequências em janelas de 5 anos
        var before5Bands = bandsBeforeWindow(yToVal, N_BEFORE);
        var after5Bands  = bandsAfterWindow(yToVal, M_AFTER);

        var freqBefore5 = ee.Image(
          ee.Algorithms.If(
            ee.List(before5Bands).size().gt(0),
            fireBin.select(before5Bands).reduce(ee.Reducer.sum()).rename('freq_before_5_year'),
            ee.Image(0).rename('freq_before_5_year')
          )
        ).toByte();

        var freqAfter5 = ee.Image(
          ee.Algorithms.If(
            ee.List(after5Bands).size().gt(0),
            fireBin.select(after5Bands).reduce(ee.Reducer.sum()).rename('freq_after_5_year'),
            ee.Image(0).rename('freq_after_5_year')
          )
        ).toByte();

        // ---- Anos com fogo ANTES
        var yearsBefore = filterYears(fireYears, ee.Filter.lt('item', yToVal));
        var nearestBefore = ee.Image(
          ee.Algorithms.If(
            ee.List(yearsBefore).size().gt(0),
            ee.ImageCollection.fromImages(
              yearsBefore.map(function(y){
                y = ee.Number(y);
                var b = ee.String('burned_area_').cat(y.format());
                return fireBin.select([b])
                  .selfMask()
                  .multiply(ee.Image.constant(y))
                  .toFloat()
                  .rename('y');
              })
            )
            .reduce(ee.Reducer.max())
            .rename('nearest_before_year')
            .toInt16(),                            
            ee.Image(0).toInt16().rename('nearest_before_year')  
          )
        );
        
        // ---- Anos com fogo DEPOIS
        var yearsAfter = filterYears(fireYears, ee.Filter.gt('item', yToVal));
        var nearestAfter = ee.Image(
          ee.Algorithms.If(
            ee.List(yearsAfter).size().gt(0),
            ee.ImageCollection.fromImages(
              yearsAfter.map(function(y){
                y = ee.Number(y);
                var b = ee.String('burned_area_').cat(y.format());
                return fireBin.select([b])
                  .selfMask()
                  .multiply(ee.Image.constant(y))
                  .toFloat()
                  .rename('y');
              })
            )
            .reduce(ee.Reducer.min())
            .rename('nearest_after_year')
            .toInt16(),                   
            ee.Image(0).toInt16().rename('nearest_after_year')   
          )
        );

        // ---- Empilha todas as 7 métricas
        var out = ee.Image.cat([
          nearestBefore,
          nearestAfter,
          fireDuring,
          freqBefore,
          freqAfter,
          freqAfter5,
          freqBefore5
        ])
        .updateMask(transMask)
        .clip(region)
        .set({
          idx: idx,
          year_from: yFromVal,
          year_to: yToVal,
          origin_class: 'Vegetacao_Nativa_Geral',
          transition: 'native_to_pasture',
          target_class: 'Pastagem',
          freq_window_before: N_BEFORE,
          freq_window_after:  M_AFTER,
          'system:time_start': ee.Date.fromYMD(yToVal,1,1).millis()
        });

        // Exporta a imagem de métricas para o Asset
        var desc = 'nat_to_pasture_fire_metrics_' + yFromVal + '_' + yToVal;

        Export.image.toAsset({
          image: out,
          description: desc,
          assetId: outBase + '/' + desc,
          region: region,
          scale: 30,
          maxPixels: 1e13,
          pyramidingPolicy: {'.default': 'mode'}
        });

      });
    });
  });
  print('✅ Tasks criadas com sucesso para a Coleção 11 Nativa-Pastagem e Fogo 5.1.');
});