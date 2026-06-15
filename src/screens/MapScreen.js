import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Switch,
} from "react-native";

import {
  useDispatch,
} from "react-redux";

import {
  setOrigin,
  setDestination,
} from "../redux/navSlice";

import RideMap from "../components/RideMap";
import BottomSheet from "../components/BottomSheet";

import {
  getAddressFromCoords,
  getCurrentLocation,
  isLocationAvailable,
} from "../utils/maps";

export default function MapScreen({
  navigation,
}) {
  const dispatch =
    useDispatch();

  const mapRef = useRef(null);

  const [
    pickupMarker,
    setPickupMarker,
  ] = useState(null);

  const [
    destinationMarker,
    setDestinationMarker,
  ] = useState(null);

  const [
    pickupAddress,
    setPickupAddress,
  ] = useState("");

  const [
    destinationAddress,
    setDestinationAddress,
  ] = useState("");

  const [
    selectingPickup,
    setSelectingPickup,
  ] = useState(true);

  const [
    loadingAddress,
    setLoadingAddress,
  ] = useState(false);

  // Live location is on by default but can be turned off.
  const [
    showLocation,
    setShowLocation,
  ] = useState(true);

  // Ask for permission once on mount when live location is enabled.
  useEffect(() => {
    if (showLocation) {
      getCurrentLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getAddress =
    async (
      latitude,
      longitude
    ) => {
      return getAddressFromCoords(
        latitude,
        longitude
      );
    };

  const handleMapPress =
    async (event) => {
      const coordinate =
        event.nativeEvent.coordinate;

      setLoadingAddress(
        true
      );

      const address =
        await getAddress(
          coordinate.latitude,
          coordinate.longitude
        );

      setLoadingAddress(
        false
      );

      if (selectingPickup) {
        setPickupMarker(
          coordinate
        );

        setPickupAddress(
          address
        );

        setSelectingPickup(
          false
        );
      } else {
        setDestinationMarker(
          coordinate
        );

        setDestinationAddress(
          address
        );
      }
    };

  const distance =
    useMemo(() => {
      if (
        !pickupMarker ||
        !destinationMarker
      )
        return 0;

      const R = 6371;

      const dLat =
        ((destinationMarker.latitude -
          pickupMarker.latitude) *
          Math.PI) /
        180;

      const dLon =
        ((destinationMarker.longitude -
          pickupMarker.longitude) *
          Math.PI) /
        180;

      const a =
        Math.sin(dLat / 2) *
          Math.sin(dLat / 2) +
        Math.cos(
          (pickupMarker.latitude *
            Math.PI) /
            180
        ) *
          Math.cos(
            (destinationMarker.latitude *
              Math.PI) /
              180
          ) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);

      return (
        R *
        2 *
        Math.atan2(
          Math.sqrt(a),
          Math.sqrt(1 - a)
        )
      );
    }, [
      pickupMarker,
      destinationMarker,
    ]);

  const resetMarkers =
    () => {
      setPickupMarker(
        null
      );

      setDestinationMarker(
        null
      );

      setPickupAddress("");

      setDestinationAddress(
        ""
      );

      setSelectingPickup(
        true
      );
    };

  const handleContinue =
    () => {
      if (
        !pickupMarker ||
        !destinationMarker
      ) {
        Alert.alert(
          "Select Locations",
          "Please select pickup and destination."
        );

        return;
      }

      dispatch(
        setOrigin({
          location:
            pickupAddress,
          lat:
            pickupMarker.latitude,
          lon:
            pickupMarker.longitude,
        })
      );

      dispatch(
        setDestination({
          location:
            destinationAddress,
          lat:
            destinationMarker.latitude,
          lon:
            destinationMarker.longitude,
        })
      );

      navigation.navigate(
        "RideOptions"
      );
    };

  // Recenter the camera on the device's current location.
  const handleLocateMe = async () => {
    const current =
      await getCurrentLocation();

    if (!current) {
      Alert.alert(
        "Location Unavailable",
        "Couldn't get your current location."
      );
      return;
    }

    mapRef.current?.animateToRegion(
      {
        ...current,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      },
      700
    );
  };

  const toggleLocation = (value) => {
    setShowLocation(value);
    if (value) {
      getCurrentLocation();
    }
  };

  return (
    <View style={styles.container}>
      <RideMap
        ref={mapRef}
        origin={pickupMarker}
        destination={destinationMarker}
        showUserLocation={showLocation}
        onMapPress={handleMapPress}
        style={styles.map}
      />

      <TouchableOpacity
        style={styles.backButton}
        onPress={() =>
          navigation.goBack()
        }
      >
        <Text style={styles.backIcon}>
          ←
        </Text>
      </TouchableOpacity>

      <View style={styles.hintBanner}>
        <Text style={styles.hintText}>
          {selectingPickup
            ? "Tap map to set Pickup"
            : "Tap map to set Destination"}
        </Text>
      </View>

      {isLocationAvailable() && (
        <TouchableOpacity
          style={styles.locateButton}
          onPress={handleLocateMe}
        >
          <Text style={styles.locateIcon}>
            ◎
          </Text>
        </TouchableOpacity>
      )}

      {loadingAddress && (
        <View style={styles.loader}>
          <ActivityIndicator
            size="large"
            color="#000"
          />
        </View>
      )}

      <BottomSheet>
        <Text style={styles.title}>
          Select Ride Route
        </Text>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>
            Show my location
          </Text>
          <Switch
            value={showLocation}
            onValueChange={toggleLocation}
            trackColor={{
              true: "#000",
              false: "#ccc",
            }}
          />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.label}>
            📍 Pickup
          </Text>

          <Text style={styles.address}>
            {pickupAddress ||
              "Tap map to select"}
          </Text>

          <Text
            style={[
              styles.label,
              { marginTop: 10 },
            ]}
          >
            🎯 Destination
          </Text>

          <Text style={styles.address}>
            {destinationAddress ||
              "Tap map to select"}
          </Text>

          {distance > 0 && (
            <Text style={styles.distance}>
              Distance:{" "}
              {distance.toFixed(1)} km
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetMarkers}
        >
          <Text style={styles.resetText}>
            Reset Selection
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
        >
          <Text style={styles.buttonText}>
            Continue
          </Text>
        </TouchableOpacity>
      </BottomSheet>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        "#F7F8FA",
    },

    map: {
      ...StyleSheet.absoluteFillObject,
    },

    backButton: {
      position: "absolute",
      top: 50,
      left: 20,
      backgroundColor: "#fff",
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      elevation: 5,
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 4,
      shadowOffset: {
        width: 0,
        height: 2,
      },
    },

    backIcon: {
      fontSize: 22,
      fontWeight: "600",
    },

    hintBanner: {
      position: "absolute",
      top: 56,
      alignSelf: "center",
      backgroundColor: "#000",
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },

    hintText: {
      color: "#fff",
      fontWeight: "600",
      fontSize: 13,
    },

    locateButton: {
      position: "absolute",
      right: 20,
      bottom: 280,
      backgroundColor: "#fff",
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      elevation: 5,
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 4,
      shadowOffset: {
        width: 0,
        height: 2,
      },
    },

    locateIcon: {
      fontSize: 24,
      color: "#0a84ff",
    },

    loader: {
      position: "absolute",
      top: "45%",
      alignSelf: "center",
      backgroundColor:
        "rgba(255,255,255,0.85)",
      padding: 16,
      borderRadius: 16,
    },

    title: {
      fontSize: 24,
      fontWeight: "bold",
      marginBottom: 6,
    },

    toggleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent:
        "space-between",
      marginBottom: 12,
    },

    toggleLabel: {
      fontSize: 14,
      color: "#444",
      fontWeight: "600",
    },

    infoCard: {
      backgroundColor:
        "#F7F8FA",
      padding: 15,
      borderRadius: 15,
      marginBottom: 15,
    },

    label: {
      fontWeight: "bold",
      marginBottom: 5,
    },

    address: {
      color: "#555",
      fontSize: 13,
    },

    distance: {
      fontSize: 18,
      fontWeight: "bold",
      marginTop: 15,
    },

    resetButton: {
      backgroundColor:
        "#E53935",
      padding: 15,
      borderRadius: 12,
      marginBottom: 10,
    },

    resetText: {
      color: "#fff",
      textAlign: "center",
      fontWeight: "bold",
    },

    button: {
      backgroundColor:
        "#000",
      padding: 18,
      borderRadius: 15,
      marginBottom: 10,
    },

    buttonText: {
      color: "#fff",
      textAlign: "center",
      fontWeight: "bold",
      fontSize: 18,
    },
  });
