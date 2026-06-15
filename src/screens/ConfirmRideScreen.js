import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";

import {
  useSelector,
  useDispatch,
} from "react-redux";

import {
  addRideToHistory,
  setPaymentMethod,
} from "../redux/navSlice";

import RideMap from "../components/RideMap";
import { fetchRoute } from "../utils/maps";

export default function ConfirmRideScreen({
  navigation,
}) {
  const dispatch = useDispatch();

  const origin = useSelector(
    (state) => state.nav.origin
  );

  const destination = useSelector(
    (state) => state.nav.destination
  );

  const selectedRide = useSelector(
    (state) => state.nav.selectedRide
  );

  const paymentMethod =
    useSelector(
      (state) =>
        state.nav.paymentMethod
    );

  const drivers = [
    {
      name: "Rahul Sharma",
      rating: 4.8,
    },
    {
      name: "Amit Kumar",
      rating: 4.7,
    },
    {
      name: "Rohit Singh",
      rating: 4.9,
    },
    {
      name: "Vikram Singh",
      rating: 4.6,
    },
  ];

  const driver = useMemo(() => {
    return drivers[
      Math.floor(
        Math.random() *
          drivers.length
      )
    ];
  }, []);

  const bookingTime =
    new Date().toLocaleString();

  // Route + animated driver marker (visual demo only).
  const [routeCoords, setRouteCoords] =
    useState([]);

  const [driverCoord, setDriverCoord] =
    useState(null);

  const driverStep = useRef(0);

  useEffect(() => {
    let active = true;

    if (origin && destination) {
      fetchRoute(origin, destination).then(
        (result) => {
          if (active) {
            setRouteCoords(
              result.coordinates
            );
          }
        }
      );
    }

    return () => {
      active = false;
    };
  }, [origin, destination]);

  // Move the car along the route on a loop so it feels "en route".
  useEffect(() => {
    if (routeCoords.length < 2) return;

    driverStep.current = 0;
    setDriverCoord(routeCoords[0]);

    const interval = setInterval(() => {
      driverStep.current += 1;

      if (
        driverStep.current >=
        routeCoords.length
      ) {
        driverStep.current = 0;
      }

      setDriverCoord(
        routeCoords[driverStep.current]
      );
    }, 600);

    return () => clearInterval(interval);
  }, [routeCoords]);

  const handleBookAnotherRide = () => {
    const rideData = {
      vehicle: selectedRide?.name,
      fare: selectedRide?.price,
      pickup: origin?.location,
      destination:
        destination?.location,
      payment:
        paymentMethod,
      driver: driver.name,
      time: bookingTime,
    };

    console.log(
      "SAVING RIDE:",
      rideData
    );

    dispatch(
      addRideToHistory(
        rideData
      )
    );

    navigation.navigate(
      "RideHistory"
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapPreview}>
        <RideMap
          origin={origin}
          destination={destination}
          routeCoords={routeCoords}
          driver={driverCoord}
          interactive={false}
        />
      </View>

      <ScrollView
        contentContainerStyle={
          styles.scrollContent
        }
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() =>
            navigation.goBack()
          }
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            ← Back
          </Text>
        </TouchableOpacity>

        <Text style={styles.heading}>
          Ride Confirmed ✅
        </Text>

        <View style={styles.card}>
        <Text style={styles.label}>
          Vehicle
        </Text>

        <Text style={styles.value}>
          {selectedRide?.name}
        </Text>

        <Text style={styles.label}>
          Fare
        </Text>

        <Text style={styles.value}>
          ₹{selectedRide?.price}
        </Text>

        <Text style={styles.label}>
          Pickup
        </Text>

        <Text style={styles.value}>
          {origin?.location}
        </Text>

        <Text style={styles.label}>
          Destination
        </Text>

        <Text style={styles.value}>
          {destination?.location}
        </Text>

        <Text style={styles.label}>
          Driver
        </Text>

        <Text style={styles.value}>
          {driver.name} ⭐{" "}
          {driver.rating}
        </Text>

        <Text style={styles.label}>
          ETA
        </Text>

        <Text style={styles.value}>
          3 min away
        </Text>

        <Text style={styles.label}>
          Payment Method
        </Text>

        <View
          style={styles.paymentRow}
        >
          <TouchableOpacity
            onPress={() =>
              dispatch(
                setPaymentMethod(
                  "Cash"
                )
              )
            }
          >
            <Text
              style={
                styles.paymentBtn
              }
            >
              💵 Cash
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              dispatch(
                setPaymentMethod(
                  "UPI"
                )
              )
            }
          >
            <Text
              style={
                styles.paymentBtn
              }
            >
              📱 UPI
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              dispatch(
                setPaymentMethod(
                  "Card"
                )
              )
            }
          >
            <Text
              style={
                styles.paymentBtn
              }
            >
              💳 Card
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.value}>
          Selected:{" "}
          {paymentMethod}
        </Text>

        <Text style={styles.label}>
          Booking Time
        </Text>

        <Text style={styles.value}>
          {bookingTime}
        </Text>
      </View>

        <TouchableOpacity
          style={styles.button}
          onPress={
            handleBookAnotherRide
          }
        >
          <Text style={styles.buttonText}>
            Save & View History
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor:
        "#fff",
    },

    mapPreview: {
      height: 240,
      width: "100%",
    },

    scrollContent: {
      padding: 20,
    },

    backButton: {
      marginBottom: 15,
    },

    backText: {
      fontSize: 18,
      fontWeight: "bold",
    },

    heading: {
      fontSize: 32,
      fontWeight: "bold",
      textAlign: "center",
      marginBottom: 20,
    },

    card: {
      backgroundColor:
        "#f3f3f3",
      padding: 20,
      borderRadius: 12,
    },

    label: {
      color: "gray",
      marginTop: 10,
    },

    value: {
      fontSize: 20,
      fontWeight: "bold",
    },

    paymentRow: {
      flexDirection: "row",
      gap: 15,
      marginTop: 10,
    },

    paymentBtn: {
      fontSize: 18,
    },

    button: {
      backgroundColor:
        "black",
      padding: 18,
      borderRadius: 10,
      marginTop: 20,
    },

    buttonText: {
      color: "white",
      textAlign: "center",
      fontWeight: "bold",
      fontSize: 18,
    },
  });