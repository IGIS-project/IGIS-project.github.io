$(document).ready(function () {

    // ---- Settings you change ----
    var boxLat = -81.5;      // centre of the square (degrees, south is negative)
    var boxLng = -75.3;      // west is negative
    var halfSideKm = 50;     // half the side length, so 50 gives a 100 km square
    // -----------------------------

    // Antarctic Polar Stereographic (EPSG:3031)
    // The extra 16384 resolution lets zoom 0 fit all of Antarctica in a small map
    var crs = new L.Proj.CRS(
        'EPSG:3031',
        '+proj=stere +lat_0=-90 +lat_ts=-71 +lon_0=0 +k=1 +x_0=0 +y_0=0 +datum=WGS84 +units=m +no_defs',
        {
            origin: [-4194304, 4194304],
            resolutions: [16384, 8192, 4096, 2048, 1024, 512, 256],
            bounds: L.bounds([-4194304, -4194304], [4194304, 4194304])
        }
    );

    // NASA GIBS basemap in EPSG:3031
    var basemap = L.tileLayer(
        'https://gibs.earthdata.nasa.gov/wmts/epsg3031/best/BlueMarble_ShadedRelief_Bathymetry/default/500m/{z}/{y}/{x}.jpeg', {
            tileSize: 512,
            zoomOffset: -1,      // our zoom 1 = GIBS zoom 0
            minNativeZoom: 1,
            maxNativeZoom: 6,
            minZoom: 0,
            maxZoom: 6,
            noWrap: true,
            attribution: 'Imagery &copy; NASA GIBS'
        }
    );

    var map = L.map('map', {
        crs: crs,
        layers: [basemap],
        minZoom: 0,
        maxZoom: 6
    }).setView([-90, 0], 0);   // centred on the pole, whole continent visible

    // Build a true square (in projected metres) around a lat/lon point
    function squareAround(lat, lng, halfSideKm) {
        var c = crs.project(L.latLng(lat, lng));
        var h = halfSideKm * 1000;
        return [
            crs.unproject(L.point(c.x - h, c.y - h)),
            crs.unproject(L.point(c.x - h, c.y + h)),
            crs.unproject(L.point(c.x + h, c.y + h)),
            crs.unproject(L.point(c.x + h, c.y - h))
        ];
    }

    L.polygon(squareAround(boxLat, boxLng, halfSideKm), {
        color: '#E8391E',
        weight: 3,
        fillOpacity: 0.15
    }).addTo(map).bindPopup('IGIS study area');
});