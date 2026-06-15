import React, {
  useState,
  useEffect,
} from "react";


import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";

import {
  useSelector,
  useDispatch,
} from "react-redux";

import {
  setSelectedRide,
} from "../redux/navSlice";

import RideMap from "../components/RideMap";
import { fetchRouteWithPreference } from "../utils/maps";
import { ROUTE_COMFORT } from "../utils/recommend";

export default function RideOptionsScreen({
  navigation,
}) {
  const dispatch = useDispatch();

  const origin = useSelector(
    (state) => state.nav.origin
  );

  const destination =
    useSelector(
      (state) =>
        state.nav.destination
    );

  const routePreference = useSelector(
    (state) => state.nav.routePreference
  );

  const recommendedRide = useSelector(
    (state) => state.nav.recommendedRide
  );

  const [selectedRide, setRide] =
    useState(null);

  const [distance, setDistance] =
    useState(0);

  const [routeCoords, setRouteCoords] =
    useState([]);

  useEffect(() => {
    let active = true;

    const getRoute = async () => {
      try {
        if (
          !origin ||
          !destination
        )
          return;

        const result =
          await fetchRouteWithPreference(
            origin,
            destination,
            routePreference
          );

        if (!active) return;

        setRouteCoords(result.coordinates);
        setDistance(
          result.distance > 0
            ? result.distance
            : 10
        );
      } catch (error) {
        console.log(error);
        if (active) setDistance(10);
      }
    };

    getRoute();

    return () => {
      active = false;
    };
  }, [origin, destination, routePreference]);

  const surge =
    distance > 20
      ? 1.5
      : distance > 10
      ? 1.2
      : 1;

  const rides = [
    {
      id: 1,
      icon: "🚗",
      name: "UberGo",
      price: Math.round(
        (40 +
          distance * 11) *
          surge
      ),
      eta: "4 min",
      desc: "Affordable rides",
    },

    {
      id: 2,
      icon: "🚙",
      name: "UberX",
      price: Math.round(
        (70 +
          distance * 16) *
          surge
      ),
      eta: "6 min",
      desc: "Comfort rides",
    },

    {
      id: 3,
      icon: "🚘",
      name: "Premier",
      price: Math.round(
        (120 +
          distance * 24) *
          surge
      ),
      eta: "2 min",
      desc: "Premium rides",
    },
  ];

  // Pre-select the AI-recommended ride once it's known.
  useEffect(() => {
    if (recommendedRide && !selectedRide) {
      const match = rides.find(
        (r) => r.name === recommendedRide
      );
      if (match) setRide(match);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recommendedRide, distance]);

  const handleConfirmRide =
    () => {
      if (!selectedRide) {
        Alert.alert(
          "Select Ride",
          "Please select a ride first"
        );
        return;
      }

      dispatch(
        setSelectedRide(
          selectedRide
        )
      );

      navigation.navigate(
        "ConfirmRide"
      );
    };

  return (
    <View style={styles.container}>
      <View style={styles.mapPreview}>
        <RideMap
          origin={origin}
          destination={destination}
          routeCoords={routeCoords}
          interactive={false}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
      >
        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
        >
          <Text style={styles.back}>
            ← Back
          </Text>
        </TouchableOpacity>

        <Text
          style={styles.heading}
        >
          Choose Your Ride
        </Text>

        <View
          style={styles.infoCard}
        >
          <Text
            style={
              styles.location
            }
          >
            📍{" "}
            {origin?.location}
          </Text>

          <Text
            style={
              styles.location
            }
          >
            🎯{" "}
            {
              destination?.location
            }
          </Text>

          <Text
            style={
              styles.distance
            }
          >
            Distance:{" "}
            {distance} km
          </Text>

          {recommendedRide && (
            <View style={styles.aiBanner}>
              <Text style={styles.aiBannerText}>
                🤖 AI route:{" "}
                {routePreference === ROUTE_COMFORT
                  ? "smooth & low-traffic"
                  : "shortest / fastest"}
              </Text>
            </View>
          )}

          {surge > 1 && (
            <View
              style={
                styles.surgeBadge
              }
            >
              <Text
                style={
                  styles.surgeText
                }
              >
                Surge Pricing ×
                {surge}
              </Text>
            </View>
          )}
        </View>

        {rides.map((ride) => (
          <TouchableOpacity
            key={ride.id}
            style={[
              styles.card,

              selectedRide
                ?.id ===
                ride.id &&
                styles.selectedCard,
            ]}
            onPress={() =>
              setRide(ride)
            }
          >
            <View
              style={
                styles.leftSection
              }
            >
              <Text
                style={
                  styles.icon
                }
              >
                {ride.icon}
              </Text>

              <View>
                <View style={styles.nameRow}>
                  <Text
                    style={
                      styles.rideName
                    }
                  >
                    {ride.name}
                  </Text>

                  {recommendedRide ===
                    ride.name && (
                    <View
                      style={
                        styles.recBadge
                      }
                    >
                      <Text
                        style={
                          styles.recBadgeText
                        }
                      >
                        AI PICK
                      </Text>
                    </View>
                  )}
                </View>

                <Text
                  style={
                    styles.desc
                  }
                >
                  {ride.desc}
                </Text>

                <Text
                  style={
                    styles.eta
                  }
                >
                  Arrives in{" "}
                  {ride.eta}
                </Text>
              </View>
            </View>

            <View>
              <Text
                style={
                  styles.price
                }
              >
                ₹
                {ride.price}
              </Text>

              {selectedRide
                ?.id ===
                ride.id && (
                <Text
                  style={
                    styles.selected
                  }
                >
                  ✓ Selected
                </Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.button}
        onPress={
          handleConfirmRide
        }
      >
        <Text
          style={
            styles.buttonText
          }
        >
          Confirm Ride
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        "#F7F8FA",
      padding: 20,
    },

    mapPreview: {
      height: 200,
      borderRadius: 20,
      overflow: "hidden",
      marginBottom: 16,
    },

    back: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 15,
    },

    heading: {
      fontSize: 30,
      fontWeight: "bold",
      marginBottom: 20,
    },

    infoCard: {
      backgroundColor:
        "#fff",
      padding: 20,
      borderRadius: 20,
      marginBottom: 20,
      elevation: 4,
    },

    location: {
      fontSize: 15,
      marginBottom: 8,
    },

    distance: {
      fontSize: 18,
      fontWeight: "bold",
      marginTop: 10,
    },

    surgeBadge: {
      backgroundColor:
        "#FFE5E5",
      padding: 10,
      borderRadius: 10,
      marginTop: 12,
      alignSelf:
        "flex-start",
    },

    surgeText: {
      color: "red",
      fontWeight: "bold",
    },

    aiBanner: {
      backgroundColor: "#E7F1FF",
      padding: 10,
      borderRadius: 10,
      marginTop: 12,
      alignSelf: "flex-start",
    },

    aiBannerText: {
      color: "#0a84ff",
      fontWeight: "bold",
    },

    nameRow: {
      flexDirection: "row",
      alignItems: "center",
    },

    recBadge: {
      backgroundColor: "#0a84ff",
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginLeft: 8,
    },

    recBadgeText: {
      color: "#fff",
      fontSize: 10,
      fontWeight: "bold",
    },

    card: {
      backgroundColor:
        "#fff",
      padding: 18,
      borderRadius: 20,
      marginBottom: 14,
      flexDirection: "row",
      justifyContent:
        "space-between",
      alignItems: "center",
      elevation: 4,
    },

    selectedCard: {
      borderWidth: 2,
      borderColor: "#000",
      backgroundColor:
        "#F4F4F4",
    },

    leftSection: {
      flexDirection: "row",
      alignItems: "center",
    },

    icon: {
      fontSize: 40,
      marginRight: 15,
    },

    rideName: {
      fontSize: 20,
      fontWeight: "bold",
    },

    desc: {
      color: "#777",
      marginTop: 2,
    },

    eta: {
      color: "#777",
      marginTop: 4,
    },

    price: {
      fontSize: 22,
      fontWeight: "bold",
      textAlign: "right",
    },

    selected: {
      color: "green",
      fontWeight: "bold",
      marginTop: 4,
      textAlign: "right",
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