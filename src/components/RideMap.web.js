import React, { forwardRef, useImperativeHandle } from "react";

import { View, Text, StyleSheet } from "react-native";

import { normalizeCoord } from "../utils/maps";

// Web fallback for RideMap.
// react-native-maps has no web support (it relies on native-only APIs like
// codegenNativeComponent), so on web we render a lightweight placeholder that
// still surfaces the selected pickup / destination instead of crashing.
const RideMap = forwardRef(function RideMapWeb(
  { origin, destination, driver, style, children },
  ref
) {
  useImperativeHandle(ref, () => ({
    animateToRegion: () => {},
    fitToCoordinates: () => {},
  }));

  const o = normalizeCoord(origin);
  const d = normalizeCoord(destination);
  const drv = normalizeCoord(driver);

  const fmt = (c) =>
    c
      ? `${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)}`
      : "Not set";

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.icon}>🗺️</Text>

      <Text style={styles.title}>
        Map preview unavailable on web
      </Text>

      <Text style={styles.note}>
        Run the app on iOS or Android (Expo Go) to see the live
        map, route line and driver.
      </Text>

      <View style={styles.coords}>
        <Text style={styles.coordLine}>
          📍 Pickup: {fmt(o)}
        </Text>
        <Text style={styles.coordLine}>
          🎯 Destination: {fmt(d)}
        </Text>
        {drv && (
          <Text style={styles.coordLine}>
            🚗 Driver: {fmt(drv)}
          </Text>
        )}
      </View>

      {children}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EAED",
    padding: 20,
  },

  icon: {
    fontSize: 48,
    marginBottom: 12,
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },

  note: {
    fontSize: 13,
    color: "#666",
    textAlign: "center",
    marginTop: 8,
    maxWidth: 320,
  },

  coords: {
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    alignSelf: "stretch",
    maxWidth: 360,
  },

  coordLine: {
    fontSize: 13,
    color: "#444",
    marginBottom: 4,
  },
});

export default RideMap;
