import React, {
  useRef,
  useEffect,
  useState,
  useImperativeHandle,
  forwardRef,
} from "react";

import { StyleSheet, View } from "react-native";

import { WebView } from "react-native-webview";

import {
  DEFAULT_REGION,
  normalizeCoord,
  fetchRoute,
} from "../utils/maps";

// Self-contained Leaflet + OpenStreetMap map rendered inside a WebView.
// This avoids react-native-maps' native Google Maps dependency, which renders
// a black screen in Expo Go on Android without an API key. Leaflet needs no
// key and behaves identically on iOS and Android.
const LEAFLET_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; background: #e8eaed; }
    .pin { width: 18px; height: 18px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 4px rgba(0,0,0,0.4); }
    .pin-green { background: #2ecc71; }
    .pin-red { background: #e74c3c; }
    .car { font-size: 26px; line-height: 26px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: false, attributionControl: false })
      .setView([${DEFAULT_REGION.latitude}, ${DEFAULT_REGION.longitude}], 12);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);

    var pickupMarker = null;
    var destMarker = null;
    var driverMarker = null;
    var userMarker = null;
    var routeLine = null;
    var interactive = true;
    var watchId = null;

    function send(obj) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(obj));
      }
    }

    function dotIcon(cls) {
      return L.divIcon({ className: '', html: '<div class="pin ' + cls + '"></div>', iconSize: [18,18], iconAnchor: [9,9] });
    }

    function carIcon() {
      return L.divIcon({ className: '', html: '<div class="car">\\uD83D\\uDE97</div>', iconSize: [26,26], iconAnchor: [13,13] });
    }

    map.on('click', function (e) {
      if (!interactive) return;
      send({ type: 'press', latitude: e.latlng.lat, longitude: e.latlng.lng });
    });

    function setInteractive(on) {
      interactive = on;
      var handlers = ['dragging','touchZoom','doubleClickZoom','scrollWheelZoom','boxZoom','keyboard'];
      handlers.forEach(function (h) {
        if (map[h]) { on ? map[h].enable() : map[h].disable(); }
      });
      if (map.tap) { on ? map.tap.enable() : map.tap.disable(); }
    }

    function clearUserWatch() {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      if (userMarker) { map.removeLayer(userMarker); userMarker = null; }
    }

    function enableUserLocation() {
      if (!navigator.geolocation || watchId !== null) return;
      watchId = navigator.geolocation.watchPosition(function (pos) {
        var ll = [pos.coords.latitude, pos.coords.longitude];
        if (!userMarker) {
          userMarker = L.circleMarker(ll, { radius: 8, color: '#fff', weight: 2, fillColor: '#0a84ff', fillOpacity: 1 }).addTo(map);
        } else {
          userMarker.setLatLng(ll);
        }
      }, function () {}, { enableHighAccuracy: true, maximumAge: 1000 });
    }

    window.__update = function (state) {
      setInteractive(state.interactive);

      if (state.showUser) { enableUserLocation(); } else { clearUserWatch(); }

      if (pickupMarker) { map.removeLayer(pickupMarker); pickupMarker = null; }
      if (destMarker) { map.removeLayer(destMarker); destMarker = null; }
      if (driverMarker) { map.removeLayer(driverMarker); driverMarker = null; }
      if (routeLine) { map.removeLayer(routeLine); routeLine = null; }

      var pts = [];

      if (state.origin) {
        pickupMarker = L.marker([state.origin.latitude, state.origin.longitude], { icon: dotIcon('pin-green') }).addTo(map);
        pts.push([state.origin.latitude, state.origin.longitude]);
      }
      if (state.destination) {
        destMarker = L.marker([state.destination.latitude, state.destination.longitude], { icon: dotIcon('pin-red') }).addTo(map);
        pts.push([state.destination.latitude, state.destination.longitude]);
      }
      if (state.route && state.route.length > 1) {
        var line = state.route.map(function (c) { return [c.latitude, c.longitude]; });
        routeLine = L.polyline(line, { color: '#000', weight: 4 }).addTo(map);
        line.forEach(function (p) { pts.push(p); });
      }
      if (state.driver) {
        driverMarker = L.marker([state.driver.latitude, state.driver.longitude], { icon: carIcon() }).addTo(map);
        pts.push([state.driver.latitude, state.driver.longitude]);
      }

      if (pts.length >= 2) {
        map.fitBounds(pts, { padding: [50, 50], maxZoom: 16 });
      } else if (pts.length === 1) {
        map.setView(pts[0], 15);
      }
    };

    window.__setView = function (lat, lng, zoom) {
      map.setView([lat, lng], zoom || 15);
    };

    setTimeout(function () { map.invalidateSize(); send({ type: 'ready' }); }, 250);
  </script>
</body>
</html>`;

const RideMap = forwardRef(function RideMap(
  {
    origin,
    destination,
    routeCoords,
    driver,
    showRoute = true,
    showUserLocation = false,
    interactive = true,
    onMapPress,
    style,
  },
  ref
) {
  const webRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [internalRoute, setInternalRoute] = useState([]);

  const o = normalizeCoord(origin);
  const d = normalizeCoord(destination);
  const drv = normalizeCoord(driver);

  const coords =
    routeCoords && routeCoords.length
      ? routeCoords
      : internalRoute;

  const inject = (js) => {
    webRef.current?.injectJavaScript(js + "; true;");
  };

  useImperativeHandle(ref, () => ({
    animateToRegion: (region) =>
      inject(
        `window.__setView(${region.latitude}, ${region.longitude}, 15)`
      ),
    fitToCoordinates: () => {},
  }));

  // Fetch the road-following route when we have both endpoints.
  useEffect(() => {
    let active = true;

    if (showRoute && !routeCoords && o && d) {
      fetchRoute(o, d).then((result) => {
        if (active) setInternalRoute(result.coordinates);
      });
    } else if (!o || !d) {
      setInternalRoute([]);
    }

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    o?.latitude,
    o?.longitude,
    d?.latitude,
    d?.longitude,
    showRoute,
    routeCoords,
  ]);

  // Push current state into the Leaflet map whenever it changes.
  useEffect(() => {
    if (!ready) return;

    const state = {
      origin: o,
      destination: d,
      driver: drv,
      route: showRoute ? coords : [],
      interactive,
      showUser: showUserLocation,
    };

    inject(`window.__update(${JSON.stringify(state)})`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    ready,
    o?.latitude,
    o?.longitude,
    d?.latitude,
    d?.longitude,
    drv?.latitude,
    drv?.longitude,
    coords.length,
    interactive,
    showUserLocation,
    showRoute,
  ]);

  const handleMessage = (event) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);

      if (msg.type === "ready") {
        setReady(true);
      } else if (
        msg.type === "press" &&
        interactive &&
        onMapPress
      ) {
        onMapPress({
          nativeEvent: {
            coordinate: {
              latitude: msg.latitude,
              longitude: msg.longitude,
            },
          },
        });
      }
    } catch (e) {
      // ignore malformed messages
    }
  };

  return (
    <View style={[styles.map, style]}>
      <WebView
        ref={webRef}
        originWhitelist={["*"]}
        source={{ html: LEAFLET_HTML }}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled
        scrollEnabled={false}
        style={styles.web}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  map: {
    flex: 1,
    overflow: "hidden",
  },

  web: {
    flex: 1,
    backgroundColor: "#e8eaed",
  },
});

export default RideMap;
