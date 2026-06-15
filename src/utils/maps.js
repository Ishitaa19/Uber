
let Location = null;
try {
  
  Location = require("expo-location");
} catch (e) {
  Location = null;
}

export const DEFAULT_REGION = {
  latitude: 28.6139,
  longitude: 77.209,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};


export const normalizeCoord = (point) => {
  if (!point) return null;

  const latitude = point.latitude ?? point.lat;
  const longitude = point.longitude ?? point.lon;

  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined
  ) {
    return null;
  }

  return { latitude, longitude };
};


export const fetchRoute = async (origin, destination) => {
  const o = normalizeCoord(origin);
  const d = normalizeCoord(destination);

  if (!o || !d) {
    return { coordinates: [], distance: 0 };
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${o.longitude},${o.latitude};${d.longitude},${d.latitude}?overview=full&geometries=geojson`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data?.routes?.length) {
      return { coordinates: [o, d], distance: 0 };
    }

    const route = data.routes[0];

    const coordinates = route.geometry.coordinates.map(
      ([lon, lat]) => ({ latitude: lat, longitude: lon })
    );

    return {
      coordinates,
      distance: Number((route.distance / 1000).toFixed(1)),
    };
  } catch (error) {
    console.log("fetchRoute error:", error);
    return { coordinates: [o, d], distance: 0 };
  }
};


export const fetchRouteWithPreference = async (
  origin,
  destination,
  preference = "shortest"
) => {
  const o = normalizeCoord(origin);
  const d = normalizeCoord(destination);

  if (!o || !d) {
    return { coordinates: [], distance: 0, preference };
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${o.longitude},${o.latitude};${d.longitude},${d.latitude}?overview=full&geometries=geojson&alternatives=true&steps=true`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data?.routes?.length) {
      return { coordinates: [o, d], distance: 0, preference };
    }

    
    const turnsFor = (route) =>
      (route.legs || []).reduce(
        (sum, leg) => sum + ((leg.steps && leg.steps.length) || 0),
        0
      );

    let chosen;
    if (preference === "comfort" && data.routes.length > 1) {
      
      chosen = [...data.routes].sort((a, b) => {
        const t = turnsFor(a) - turnsFor(b);
        return t !== 0 ? t : a.distance - b.distance;
      })[0];
    } else {
      
      chosen = [...data.routes].sort(
        (a, b) => a.distance - b.distance
      )[0];
    }

    const coordinates = chosen.geometry.coordinates.map(
      ([lon, lat]) => ({ latitude: lat, longitude: lon })
    );

    return {
      coordinates,
      distance: Number((chosen.distance / 1000).toFixed(1)),
      preference,
    };
  } catch (error) {
    console.log("fetchRouteWithPreference error:", error);
    return { coordinates: [o, d], distance: 0, preference };
  }
};


export const searchPlaces = async (query, limit = 6) => {
  const q = (query || "").trim();
  if (q.length < 3) return [];

  try {
    const response = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(
        q
      )}&limit=${limit}&lang=en`
    );

    const data = await response.json();

    if (!data?.features?.length) return [];

    return data.features
      .map((feature) => {
        const p = feature.properties || {};
        const coords = feature.geometry?.coordinates;
        if (!coords) return null;

        const label = [
          p.name,
          p.street,
          p.city || p.district,
          p.state,
          p.country,
        ]
          .filter(Boolean)
          .join(", ");

        return {
          label: label || `${coords[1].toFixed(4)}, ${coords[0].toFixed(4)}`,
          lat: coords[1],
          lon: coords[0],
        };
      })
      .filter(Boolean);
  } catch (error) {
    console.log("searchPlaces error:", error);
    return [];
  }
};


export const getAddressFromCoords = async (latitude, longitude) => {
  try {
    const response = await fetch(
      `https://photon.komoot.io/reverse?lat=${latitude}&lon=${longitude}`
    );

    const data = await response.json();

    const feature = data?.features?.[0];

    if (!feature) {
      return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    }

    const p = feature.properties || {};

    const parts = [
      p.name,
      p.street,
      p.district,
      p.city,
      p.state,
      p.country,
    ].filter(Boolean);

    return parts.length
      ? parts.join(", ")
      : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } catch (error) {
    console.log("Reverse Geocode Error:", error);
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }
};


export const isLocationAvailable = () => Location !== null;


export const requestLocationPermission = async () => {
  if (!Location) return false;

  try {
    const { status } =
      await Location.requestForegroundPermissionsAsync();
    return status === "granted";
  } catch (error) {
    console.log("Location permission error:", error);
    return false;
  }
};


export const getCurrentLocation = async () => {
  if (!Location) return null;

  const granted = await requestLocationPermission();
  if (!granted) return null;

  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch (error) {
    console.log("getCurrentLocation error:", error);
    return null;
  }
};
