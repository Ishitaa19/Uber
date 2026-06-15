import React, {
  useState,
  useRef,
  useEffect,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { useSelector, useDispatch } from "react-redux";

import {
  addChatMessage,
  clearChatMessages,
} from "../redux/navSlice";

import { askGemini, isGeminiConfigured } from "../utils/gemini";

const SYSTEM_PROMPT =
  "You are a friendly in-app assistant for an Uber-like ride-hailing app. " +
  "Help users with choosing rides, estimating travel, routes, safety, " +
  "payments and general travel questions. Keep answers concise and helpful.";

export default function ChatbotScreen({ navigation }) {
  const dispatch = useDispatch();

  const messages = useSelector(
    (state) => state.nav.chatbotMessages
  );

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const scrollRef = useRef(null);
  const configured = isGeminiConfigured();

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, loading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", text };
    dispatch(addChatMessage(userMsg));
    setInput("");

    if (!configured) {
      dispatch(
        addChatMessage({
          role: "model",
          text:
            "I'm not connected yet. Add your Gemini API key to the .env file (EXPO_PUBLIC_GEMINI_API_KEY) and restart the app.",
        })
      );
      return;
    }

    try {
      setLoading(true);
      const history = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const reply = await askGemini(text, history, SYSTEM_PROMPT);
      dispatch(addChatMessage({ role: "model", text: reply }));
    } catch (error) {
      dispatch(
        addChatMessage({
          role: "model",
          text: `⚠️ ${error.message}`,
        })
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>

        <Text style={styles.title}>💬 Chat Assistant</Text>

        <TouchableOpacity
          onPress={() => dispatch(clearChatMessages())}
        >
          <Text style={styles.clear}>Clear</Text>
        </TouchableOpacity>
      </View>

      {!configured && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Add your Gemini API key in .env to enable AI replies.
          </Text>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        keyboardShouldPersistTaps="handled"
      >
        {messages.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🤖</Text>
            <Text style={styles.emptyText}>
              Ask me anything about your ride — fares, routes,
              safety, or travel tips.
            </Text>
          </View>
        )}

        {messages.map((msg, index) => (
          <View
            key={index}
            style={[
              styles.bubble,
              msg.role === "user"
                ? styles.userBubble
                : styles.botBubble,
            ]}
          >
            <Text
              style={
                msg.role === "user"
                  ? styles.userText
                  : styles.botText
              }
            >
              {msg.text}
            </Text>
          </View>
        ))}

        {loading && (
          <View style={[styles.bubble, styles.botBubble]}>
            <ActivityIndicator size="small" color="#555" />
          </View>
        )}
      </ScrollView>

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type a message…"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        <TouchableOpacity
          style={styles.sendBtn}
          onPress={handleSend}
          disabled={loading}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FA",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: "#fff",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
  },

  back: {
    fontSize: 24,
    fontWeight: "600",
    width: 40,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
  },

  clear: {
    color: "#E53935",
    fontWeight: "600",
    width: 40,
    textAlign: "right",
  },

  banner: {
    backgroundColor: "#FFF4E5",
    padding: 10,
    paddingHorizontal: 20,
  },

  bannerText: {
    color: "#8a5a00",
    fontSize: 12,
  },

  messages: {
    flex: 1,
  },

  messagesContent: {
    padding: 16,
  },

  empty: {
    alignItems: "center",
    marginTop: 80,
    paddingHorizontal: 30,
  },

  emptyIcon: {
    fontSize: 60,
    marginBottom: 16,
  },

  emptyText: {
    color: "#888",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
  },

  bubble: {
    maxWidth: "82%",
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
  },

  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#000",
    borderBottomRightRadius: 4,
  },

  botBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderBottomLeftRadius: 4,
    elevation: 1,
  },

  userText: {
    color: "#fff",
    fontSize: 15,
    lineHeight: 21,
  },

  botText: {
    color: "#222",
    fontSize: 15,
    lineHeight: 21,
  },

  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E5E7EB",
  },

  input: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 15,
    marginRight: 10,
  },

  sendBtn: {
    backgroundColor: "#0a84ff",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 22,
  },

  sendText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
});
