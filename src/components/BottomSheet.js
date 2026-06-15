import React, { useRef } from "react";

import {
  Animated,
  PanResponder,
  StyleSheet,
  View,
  Dimensions,
} from "react-native";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// A lightweight Uber-style draggable bottom sheet.
// Starts collapsed (showing `minHeight`) and can be dragged up to `maxHeight`.
export default function BottomSheet({
  children,
  minHeight = 250,
  maxHeight = SCREEN_HEIGHT * 0.62,
}) {
  const range = Math.max(maxHeight - minHeight, 0);

  // translateY moves between 0 (fully expanded) and `range` (collapsed).
  const translateY = useRef(
    new Animated.Value(range)
  ).current;

  const lastOffset = useRef(range);

  const clamp = (value) =>
    Math.min(Math.max(value, 0), range);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dy) > 6,

      onPanResponderMove: (_, gesture) => {
        translateY.setValue(
          clamp(lastOffset.current + gesture.dy)
        );
      },

      onPanResponderRelease: (_, gesture) => {
        const next = clamp(lastOffset.current + gesture.dy);
        const target = next < range / 2 ? 0 : range;

        lastOffset.current = target;

        Animated.spring(translateY, {
          toValue: target,
          useNativeDriver: true,
          bounciness: 2,
        }).start();
      },
    })
  ).current;

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          height: maxHeight,
          transform: [{ translateY }],
        },
      ]}
    >
      <View
        style={styles.handleArea}
        {...panResponder.panHandlers}
      >
        <View style={styles.handle} />
      </View>

      <View style={styles.content}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 12,
  },

  handleArea: {
    paddingVertical: 12,
    alignItems: "center",
  },

  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#D0D0D0",
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});
