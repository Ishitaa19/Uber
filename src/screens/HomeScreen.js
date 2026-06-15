import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";

import { useDispatch } from "react-redux";
import {
  setOrigin as setOriginAction,
  setDestination as setDestinationAction,
} from "../redux/navSlice";

import PlaceSearchInput from "../components/PlaceSearchInput";
import { searchPlaces } from "../utils/maps";

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");

  
  const [pickupData, setPickupData] = useState(null);
  const [destinationData, setDestinationData] = useState(null);

  const [loading, setLoading] = useState(false);


  const resolvePlace = async (text, preset) => {
    if (preset) return preset;
    const matches = await searchPlaces(text, 1);
    if (!matches.length) return null;
    return {
      location: matches[0].label,
      lat: matches[0].lat,
      lon: matches[0].lon,
    };
  };

  const handleSeePrices = async () => {
    if (!pickup || !destination) {
      Alert.alert(
        "Missing Fields",
        "Please search and select pickup and destination"
      );
      return;
    }

    try {
      setLoading(true);

      const pickupResolved = await resolvePlace(pickup, pickupData);
      const destinationResolved = await resolvePlace(
        destination,
        destinationData
      );

      setLoading(false);

      if (!pickupResolved || !destinationResolved) {
        Alert.alert(
          "Location Error",
          "Location not found. Try selecting a suggestion from the list."
        );
        return;
      }

      dispatch(setOriginAction(pickupResolved));
      dispatch(setDestinationAction(destinationResolved));

      

      navigation.navigate("AIAssistant");
    } catch (error) {
      setLoading(false);
      Alert.alert("Error", error.message);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.logo}>🚖 Uber</Text>

      <Text style={styles.subtitle}>
        Where would you like to go today?
      </Text>

      <View style={styles.card}>
        <PlaceSearchInput
          placeholder="📍 Search pickup location"
          value={pickup}
          onChangeText={(t) => {
            setPickup(t);
            setPickupData(null);
          }}
          onSelect={(place) =>
            setPickupData({
              location: place.label,
              lat: place.lat,
              lon: place.lon,
            })
          }
          zIndex={3}
        />

        <PlaceSearchInput
          placeholder="🎯 Search destination"
          value={destination}
          onChangeText={(t) => {
            setDestination(t);
            setDestinationData(null);
          }}
          onSelect={(place) =>
            setDestinationData({
              location: place.label,
              lat: place.lat,
              lon: place.lon,
            })
          }
          zIndex={2}
        />
      </View>

      <TouchableOpacity
        style={styles.aiButton}
        onPress={() => navigation.navigate("AIAssistant")}
      >
        <Text style={styles.aiText}>
          🤖 AI Ride Assistant
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.mapButton}
        onPress={() => navigation.navigate("MapScreen")}
      >
        <Text style={styles.mapText}>
          🗺️ Select Location On Map
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.chatButton}
        onPress={() => navigation.navigate("Chatbot")}
      >
        <Text style={styles.chatText}>💬 Chat Assistant</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => navigation.navigate("RideHistory")}
      >
        <Text style={styles.historyText}>
          📋 View Ride History
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={handleSeePrices}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Loading..." : "Continue"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F7F8FA",
  },

  logo: {
    fontSize: 42,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },

  subtitle: {
    textAlign: "center",
    color: "#666",
    fontSize: 16,
    marginBottom: 30,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    marginBottom: 20,
    zIndex: 5,
  },

  aiButton: {
    backgroundColor: "#0a84ff",
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 2,
  },

  aiText: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
    color: "#fff",
  },

  mapButton: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 2,
  },

  mapText: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
  },

  chatButton: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 2,
  },

  chatText: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
  },

  historyButton: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 2,
  },

  historyText: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
  },

  button: {
    backgroundColor: "#000",
    padding: 18,
    borderRadius: 15,
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 18,
  },
});
