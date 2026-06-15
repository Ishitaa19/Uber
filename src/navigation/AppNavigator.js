import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import MapScreen from "../screens/MapScreen";
import RideOptionsScreen from "../screens/RideOptionsScreen";
import ConfirmRideScreen from "../screens/ConfirmRideScreen";
import RideHistoryScreen from "../screens/RideHistoryScreen";
import AIAssistantScreen from "../screens/AIAssistantScreen";
import ChatbotScreen from "../screens/ChatbotScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
        />

        <Stack.Screen
          name="MapScreen"
          component={MapScreen}
        />

        <Stack.Screen
          name="RideOptions"
          component={RideOptionsScreen}
        />

        <Stack.Screen
          name="ConfirmRide"
          component={ConfirmRideScreen}
        />

        <Stack.Screen
          name="RideHistory"
          component={RideHistoryScreen}
        />

        <Stack.Screen
          name="AIAssistant"
          component={AIAssistantScreen}
        />

        <Stack.Screen
          name="Chatbot"
          component={ChatbotScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}