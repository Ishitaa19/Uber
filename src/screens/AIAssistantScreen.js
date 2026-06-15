import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { useDispatch, useSelector } from "react-redux";

import { setTravelPreferences } from "../redux/navSlice";
import {
  recommendRide,
  buildRecommendationPrompt,
  ROUTE_COMFORT,
} from "../utils/recommend";
import { askGemini, isGeminiConfigured } from "../utils/gemini";

export default function AIAssistantScreen({ navigation }) {
  const dispatch = useDispatch();

  const origin = useSelector((state) => state.nav.origin);
  const destination = useSelector(
    (state) => state.nav.destination
  );

  const [count, setCount] = useState(1);
  const [ages, setAges] = useState([""]);

  const [recommendation, setRecommendation] = useState(null);
  const [explanation, setExplanation] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);

  const updateCount = (next) => {
    const clamped = Math.min(Math.max(next, 1), 8);
    setCount(clamped);

    setAges((prev) => {
      const copy = [...prev];
      if (clamped > copy.length) {
        while (copy.length < clamped) copy.push("");
      } else {
        copy.length = clamped;
      }
      return copy;
    });
  };

  const setAgeAt = (index, value) => {
    const cleaned = value.replace(/[^0-9]/g, "");
    setAges((prev) => {
      const copy = [...prev];
      copy[index] = cleaned;
      return copy;
    });
  };

  const handleRecommend = async () => {
    const rec = recommendRide(count, ages);
    setRecommendation(rec);

    
    dispatch(
      setTravelPreferences({
        travellers: rec.count,
        ages: rec.ages,
        routePreference: rec.routePreference,
        recommendedRide: rec.recommendedRide,
      })
    );

    setExplanation("");

    
    if (isGeminiConfigured()) {
      try {
        setLoadingAI(true);
        const prompt = buildRecommendationPrompt(
          rec,
          origin?.location,
          destination?.location
        );
        const text = await askGemini(prompt);
        setExplanation(text);
      } catch (error) {
        setExplanation("");
      } finally {
        setLoadingAI(false);
      }
    }
  };

  const handleSeeRides = () => {
    if (!origin || !destination) {
      navigation.navigate("Home");
      return;
    }
    navigation.navigate("RideOptions");
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>← Back</Text>
      </TouchableOpacity>

      <Text style={styles.heading}>🤖 AI Ride Assistant</Text>
      <Text style={styles.subtitle}>
        Tell me who's travelling and I'll suggest the best vehicle
        and route.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>How many people?</Text>

        <View style={styles.stepperRow}>
          <TouchableOpacity
            style={styles.stepBtn}
            onPress={() => updateCount(count - 1)}
          >
            <Text style={styles.stepText}>−</Text>
          </TouchableOpacity>

          <Text style={styles.countText}>{count}</Text>

          <TouchableOpacity
            style={styles.stepBtn}
            onPress={() => updateCount(count + 1)}
          >
            <Text style={styles.stepText}>+</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { marginTop: 16 }]}>
          Age of each traveller
        </Text>

        {ages.map((age, index) => (
          <View key={index} style={styles.ageRow}>
            <Text style={styles.ageLabel}>
              Traveller {index + 1}
            </Text>
            <TextInput
              style={styles.ageInput}
              placeholder="Age"
              keyboardType="number-pad"
              value={age}
              onChangeText={(v) => setAgeAt(index, v)}
              maxLength={3}
            />
          </View>
        ))}

        <TouchableOpacity
          style={styles.recommendBtn}
          onPress={handleRecommend}
        >
          <Text style={styles.recommendText}>
            Get Recommendation
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.skipBtn}
        onPress={handleSeeRides}
      >
        <Text style={styles.skipText}>
          Skip — see all rides →
        </Text>
      </TouchableOpacity>

      {recommendation && (
        <View style={styles.resultCard}>
          <Text style={styles.resultHeadline}>
            {recommendation.headline}
          </Text>

          <View style={styles.resultRow}>
            <Text style={styles.resultKey}>Vehicle</Text>
            <Text style={styles.resultValue}>
              {recommendation.recommendedRide}
            </Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultKey}>Route</Text>
            <Text style={styles.resultValue}>
              {recommendation.routePreference === ROUTE_COMFORT
                ? "Smooth & low-traffic"
                : "Shortest / fastest"}
            </Text>
          </View>

          <View style={styles.divider} />

          {recommendation.reasons.map((reason, i) => (
            <Text key={i} style={styles.reason}>
              • {reason}
            </Text>
          ))}

          {loadingAI && (
            <View style={styles.aiLoading}>
              <ActivityIndicator size="small" color="#0a84ff" />
              <Text style={styles.aiLoadingText}>
                Gemini is personalising your tip…
              </Text>
            </View>
          )}

          {!!explanation && (
            <View style={styles.geminiBox}>
              <Text style={styles.geminiLabel}>
                ✨ Gemini says
              </Text>
              <Text style={styles.geminiText}>
                {explanation}
              </Text>
            </View>
          )}

          {!isGeminiConfigured() && (
            <Text style={styles.hint}>
              Tip: add your Gemini API key in the .env file for a
              personalised explanation.
            </Text>
          )}

          <TouchableOpacity
            style={styles.seeRidesBtn}
            onPress={handleSeeRides}
          >
            <Text style={styles.seeRidesText}>
              {origin && destination
                ? "See Matching Rides"
                : "Set Pickup & Drop First"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#F7F8FA",
  },

  back: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },

  heading: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 6,
  },

  subtitle: {
    color: "#666",
    fontSize: 14,
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    marginBottom: 20,
  },

  label: {
    fontWeight: "bold",
    fontSize: 15,
    marginBottom: 10,
  },

  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },

  stepText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },

  countText: {
    fontSize: 24,
    fontWeight: "bold",
    marginHorizontal: 24,
    minWidth: 30,
    textAlign: "center",
  },

  ageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  ageLabel: {
    fontSize: 14,
    color: "#444",
  },

  ageInput: {
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    width: 90,
    textAlign: "center",
    fontSize: 15,
  },

  recommendBtn: {
    backgroundColor: "#0a84ff",
    padding: 16,
    borderRadius: 14,
    marginTop: 14,
  },

  recommendText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },

  skipBtn: {
    paddingVertical: 12,
    marginBottom: 10,
  },

  skipText: {
    textAlign: "center",
    color: "#0a84ff",
    fontWeight: "600",
    fontSize: 15,
  },

  resultCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    marginBottom: 30,
  },

  resultHeadline: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
  },

  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  resultKey: {
    color: "#777",
    fontSize: 14,
  },

  resultValue: {
    fontSize: 16,
    fontWeight: "bold",
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#DDD",
    marginVertical: 12,
  },

  reason: {
    color: "#444",
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },

  aiLoading: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  aiLoadingText: {
    marginLeft: 8,
    color: "#666",
    fontSize: 13,
  },

  geminiBox: {
    backgroundColor: "#F0F7FF",
    borderRadius: 14,
    padding: 14,
    marginTop: 12,
  },

  geminiLabel: {
    fontWeight: "bold",
    color: "#0a84ff",
    marginBottom: 6,
  },

  geminiText: {
    color: "#333",
    fontSize: 14,
    lineHeight: 20,
  },

  hint: {
    color: "#999",
    fontSize: 12,
    marginTop: 12,
    fontStyle: "italic",
  },

  seeRidesBtn: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 14,
    marginTop: 18,
  },

  seeRidesText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
});
