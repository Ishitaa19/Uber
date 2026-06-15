import React from "react";

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  useSelector,
  useDispatch,
} from "react-redux";

import {
  clearRideHistory,
} from "../redux/navSlice";

export default function RideHistoryScreen({
  navigation,
}) {
  const dispatch = useDispatch();

  const rides = useSelector(
    (state) => state.nav.rideHistory
  );

  const renderRide = ({
    item,
  }) => (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.vehicle}>
          🚖 {item.vehicle}
        </Text>

        <Text style={styles.price}>
          ₹{item.fare}
        </Text>
      </View>

      <Text style={styles.location}>
        📍 {item.pickup}
      </Text>

      <Text style={styles.location}>
        🎯 {item.destination}
      </Text>

      <Text style={styles.driver}>
        👨 Driver: {item.driver}
      </Text>

      <Text style={styles.payment}>
        💳 Payment: {item.payment}
      </Text>

      <Text style={styles.time}>
        ⏰ {item.time}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() =>
          navigation.goBack()
        }
      >
        <Text style={styles.back}>
          ← Back
        </Text>
      </TouchableOpacity>

      <Text style={styles.heading}>
        📋 Ride History
      </Text>

      {rides.length > 0 && (
        <TouchableOpacity
          style={styles.clearBtn}
          onPress={() =>
            dispatch(
              clearRideHistory()
            )
          }
        >
          <Text
            style={
              styles.clearText
            }
          >
            Clear History
          </Text>
        </TouchableOpacity>
      )}

      {rides.length === 0 ? (
        <View
          style={
            styles.emptyContainer
          }
        >
          <Text
            style={
              styles.emptyIcon
            }
          >
            🚖
          </Text>

          <Text
            style={
              styles.emptyTitle
            }
          >
            No Rides Yet
          </Text>

          <Text
            style={
              styles.emptyText
            }
          >
            Your completed rides
            will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={rides}
          keyExtractor={(
            _,
            index
          ) =>
            index.toString()
          }
          renderItem={
            renderRide
          }
          showsVerticalScrollIndicator={
            false
          }
        />
      )}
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

    clearBtn: {
      backgroundColor:
        "#000",
      padding: 14,
      borderRadius: 15,
      marginBottom: 20,
    },

    clearText: {
      color: "#fff",
      textAlign: "center",
      fontWeight: "bold",
    },

    card: {
      backgroundColor:
        "#fff",
      padding: 18,
      borderRadius: 20,
      marginBottom: 15,
      elevation: 4,
    },

    header: {
      flexDirection: "row",
      justifyContent:
        "space-between",
      alignItems: "center",
      marginBottom: 10,
    },

    vehicle: {
      fontSize: 20,
      fontWeight: "bold",
    },

    price: {
      fontSize: 22,
      fontWeight: "bold",
      color: "green",
    },

    location: {
      fontSize: 14,
      marginBottom: 5,
    },

    driver: {
      marginTop: 8,
      color: "#555",
    },

    payment: {
      marginTop: 4,
      color: "#555",
    },

    time: {
      marginTop: 10,
      color: "#777",
      fontSize: 12,
    },

    emptyContainer: {
      flex: 1,
      justifyContent:
        "center",
      alignItems: "center",
      marginTop: 100,
    },

    emptyIcon: {
      fontSize: 80,
    },

    emptyTitle: {
      fontSize: 24,
      fontWeight: "bold",
      marginTop: 20,
    },

    emptyText: {
      color: "#666",
      textAlign: "center",
      marginTop: 10,
      paddingHorizontal: 30,
    },
  });