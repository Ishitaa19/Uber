import React, {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";

import { searchPlaces } from "../utils/maps";

export default function PlaceSearchInput({
  placeholder,
  value,
  onChangeText,
  onSelect,
  zIndex = 1,
}) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);


  const justSelected = useRef(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (justSelected.current) {
      justSelected.current = false;
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const query = (value || "").trim();

    if (query.length < 3) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      return;
    }

    setLoading(true);

    debounceRef.current = setTimeout(async () => {
      const found = await searchPlaces(query);
      setResults(found);
      setOpen(found.length > 0);
      setLoading(false);
    }, 350);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [value]);

  const handleSelect = (place) => {
    justSelected.current = true;
    onChangeText(place.label);
    onSelect(place);
    setResults([]);
    setOpen(false);
  };

  return (
    <View style={[styles.wrapper, { zIndex }]}>
      <View style={styles.inputRow}>
        <TextInput
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          style={styles.input}
          autoCorrect={false}
        />
        {loading && (
          <ActivityIndicator
            size="small"
            color="#000"
            style={styles.spinner}
          />
        )}
      </View>

      {open && results.length > 0 && (
        <View style={styles.dropdown}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            style={styles.dropdownScroll}
          >
            {results.map((place, index) => (
              <TouchableOpacity
                key={`${place.lat}-${place.lon}-${index}`}
                style={[
                  styles.suggestion,
                  index === results.length - 1 &&
                    styles.suggestionLast,
                ]}
                onPress={() => handleSelect(place)}
              >
                <Text style={styles.pin}>📍</Text>
                <Text
                  style={styles.suggestionText}
                  numberOfLines={2}
                >
                  {place.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
    position: "relative",
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingRight: 12,
  },

  input: {
    flex: 1,
    padding: 16,
    fontSize: 15,
  },

  spinner: {
    marginLeft: 8,
  },

  dropdown: {
    position: "absolute",
    top: 56,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 4,
    maxHeight: 230,
    elevation: 12,
    zIndex: 999,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  dropdownScroll: {
    maxHeight: 222,
  },

  suggestion: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
  },

  suggestionLast: {
    borderBottomWidth: 0,
  },

  pin: {
    marginRight: 10,
    fontSize: 16,
  },

  suggestionText: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
});
