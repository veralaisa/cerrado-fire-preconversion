// ======================================================
// SCRIPT: Visualização de Transições (MapBiomas C11 - 4 Origens)
// REGISTRO DE VERSÃO (v3): sem alteração de lógica. Só visualização, não exporta nada.
// Lê os assets dos scripts 12 e 13 (máscara 'IBGE_Biomas').
// Rótulo 'Nat (4 origens)' = união das 4 origens de vegetação nativa (Florestal, Savânica, Campestre, Alagado).
// Os scripts 10–11 (nativa geral, máscara 'cerrado_IBGE_2025') não são lidos aqui.
// ======================================================

// ================================
// CONFIGURAÇÕES E ASSETS
// ================================
var CONFIG = {
  START_YEAR: 1985,
  END_YEAR: 2024, // Transição máxima 2024->2025
  PASTURE_4ORIGENS: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-pastagem-col11',
  AGRIC_4ORIGENS: 'projects/ee-veraarruda/assets/doutorado/transicoes_fogo_col5/transicoes-4origens-agricultura-col11',
  BIOMES: 'projects/ee-ipam/assets/IBGE/IBGE_Biomas'
};

// Bioma Cerrado (IBGE)
var biomas = ee.FeatureCollection(CONFIG.BIOMES);
var cerradoFc = biomas.filter(ee.Filter.or(
  ee.Filter.eq('Bioma', 'Cerrado'), ee.Filter.eq('BIOMA', 'Cerrado'),
  ee.Filter.eq('NM_BIOMA', 'Cerrado'), ee.Filter.eq('bioma', 'Cerrado')
));
Map.centerObject(cerradoFc, 5);

// ================================
// FUNÇÃO PARA BUSCAR ASSETS (4 ORIGENS COMBINADAS)
// ================================
function getPasture4(fromY, toY) {
  return ee.ImageCollection(CONFIG.PASTURE_4ORIGENS)
    .filter(ee.Filter.eq('year_from', fromY))
    .filter(ee.Filter.eq('year_to', toY))
    .map(function(img){ return ee.Image(img).selfMask(); })
    .max();
}

function getAgric4(fromY, toY) {
  return ee.ImageCollection(CONFIG.AGRIC_4ORIGENS)
    .filter(ee.Filter.eq('year_from', fromY))
    .filter(ee.Filter.eq('year_to', toY))
    .map(function(img){ return ee.Image(img).selfMask(); })
    .max();
}

// ================================
// INTERFACE DE USUÁRIO
// ================================
var pairs = [];
for (var y = CONFIG.START_YEAR; y <= CONFIG.END_YEAR; y++) {
  pairs.push(y + '→' + (y + 1));
}
var defaultPair = '2023→2024';

var panel = ui.Panel({style: {position: 'bottom-left', padding: '10px', width: '320px'}});
panel.add(ui.Label('Transições (MapBiomas C11 - 4 Origens)', {fontWeight: 'bold'}));

var sel = ui.Select({items: pairs, value: defaultPair, style: {stretch: 'horizontal'}});
panel.add(ui.Label('Ano da transição (from→to):'));
panel.add(sel);

var cbPast4 = ui.Checkbox({label: 'Nativo (4 origens) → Pastagem', value: true});
var cbAgr4  = ui.Checkbox({label: 'Nativo (4 origens) → Agricultura', value: true});

panel.add(ui.Label('Camadas:'));
panel.add(cbPast4);
panel.add(cbAgr4);

// ================================
// LEGENDA
// ================================
function legendRow(color, text){
  var box = ui.Label('', {backgroundColor: color, padding: '8px', margin: '0 8px 0 0'});
  var lab = ui.Label(text);
  return ui.Panel([box, lab], ui.Panel.Layout.Flow('horizontal'));
}

var legend = ui.Panel();
legend.add(legendRow('#b96a00', 'Nat (4 origens) → Pastagem'));
legend.add(legendRow('#a200d9', 'Nat (4 origens) → Agricultura'));

panel.add(ui.Label('Legenda:'));
panel.add(legend);
Map.add(panel);

// ================================
// VISUALIZAÇÃO E ATUALIZAÇÃO DO MAPA
// ================================
var vizPast4 = {min: 1, max: 1, palette: ['#b96a00']};
var vizAgr4  = {min: 1, max: 1, palette: ['#a200d9']};

function clearMapLayers(){
  var layers = Map.layers();
  while (layers.length() > 0) Map.remove(layers.get(0));
}

function updateLayers(){
  var parts = sel.getValue().split('→');
  var fromY = parseInt(parts[0], 10);
  var toY   = parseInt(parts[1], 10);

  clearMapLayers();
  
  // Limite visual do Cerrado
  var cerradoOutline = ee.Image().byte().paint({featureCollection: cerradoFc, color: 1, width: 2});
  Map.addLayer(cerradoOutline, {palette: '000000'}, 'Cerrado – Limite IBGE');

  if (cbPast4.getValue()) Map.addLayer(getPasture4(fromY, toY), vizPast4, 'Nat(4 origens)→Pastagem');
  if (cbAgr4.getValue())  Map.addLayer(getAgric4(fromY, toY),  vizAgr4,  'Nat(4 origens)→Agricultura');
}

sel.onChange(updateLayers);
cbPast4.onChange(updateLayers);
cbAgr4.onChange(updateLayers);

// Render inicial
updateLayers();