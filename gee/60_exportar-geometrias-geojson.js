/**
 * Export the geometries used by the hexagon maps (analysis/n5_hex_maps.py)
 * as GeoJSON to Google Drive. After the tasks finish, download the three files
 * from the Drive folder and put them in data/geo/ of the repository.
 *
 * The Colab notebook 5 reads these same assets with geemap; the repository
 * build has no Earth Engine access, so it reads the GeoJSON copies instead.
 */
var FOLDER = 'cerrado-estatisticas';

var layers = [
  {asset: 'projects/ee-veraarruda/assets/doutorado/cerrado_IBGE_2025',          name: 'cerrado_IBGE_2025'},
  {asset: 'projects/ee-veraarruda/assets/doutorado/estados_cerrado_IBGE_2025',  name: 'estados_cerrado_IBGE_2025'},
  {asset: 'projects/ee-veraarruda/assets/doutorado/hexagonos_cerrado_20km',     name: 'hexagonos_cerrado_20km'}
];

layers.forEach(function(l) {
  Export.table.toDrive({
    collection: ee.FeatureCollection(l.asset),
    description: l.name,
    folder: FOLDER,
    fileNamePrefix: l.name,
    fileFormat: 'GeoJSON'
  });
});
