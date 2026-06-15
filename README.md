# Uber
# Uber Clone - React Native + Expo

A full-featured ride-hailing app clone built with React Native and Expo SDK 56. Includes interactive maps, real-time route drawing, AI-powered ride recommendations, and a Gemini-powered chatbot.

## Features

- **Location Search** - Type-ahead autocomplete with live suggestions (Photon/OpenStreetMap)
- **Interactive Map** - Tap-to-select pickup and destination on a Leaflet/OSM map (no API key required)
- **Route Drawing** - Road-following polyline between pickup and destination via OSRM
- **AI Ride Assistant** - Enter traveller count and ages to get personalized vehicle and route recommendations
- **Gemini Chatbot** - Free-form AI chat for ride queries, safety tips, and travel advice
- **Dynamic Pricing** - Distance-based fare calculation with surge pricing
- **Animated Driver** - Car marker animates along the route on the confirmation screen
- **Ride History** - View and clear past bookings
- **Draggable Bottom Sheet** - Uber-style pull-up panel on the map screen
- **Cross-Platform** - Runs on Android, iOS (Expo Go), and web (map placeholder on web)

## Screenshots

> Run the app and navigate through: Home → Map → AI Assistant → Ride Options → Confirm → History

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.85 + Expo SDK 56 |
| Navigation | @react-navigation/native-stack |
| State Management | Redux Toolkit (createSlice) |
| Maps | Leaflet.js inside react-native-webview |
| Geocoding | Photon (komoot) API |
| Routing | OSRM public API |
| AI | Gemini 2.5 Flash (Google Generative AI) |
| Location | expo-location |

## Project Structure


uber/
├── App.js                        # Entry point: Redux Provider + Navigator
├── index.js                      # Expo entry (registerRootComponent)
├── app.json                      # Expo config + location permissions
├── .env                          # Gemini API key (not committed)
├── package.json                  # Dependencies + scripts
│
└── src/
    ├── navigation/
    │   └── AppNavigator.js       # Stack navigator (7 screens)
    │
    ├── screens/
    │   ├── HomeScreen.js         # Search pickup/drop + entry point
    │   ├── MapScreen.js          # Tap-to-select on interactive map
    │   ├── AIAssistantScreen.js  # Traveller ages → ride recommendation
    │   ├── RideOptionsScreen.js  # Vehicle cards + pricing + route preview
    │   ├── ConfirmRideScreen.js  # Booking summary + animated driver
    │   ├── RideHistoryScreen.js  # Past rides list
    │   └── ChatbotScreen.js      # Free-form Gemini chat
    │
    ├── components/
    │   ├── RideMap.js            # Leaflet WebView map (iOS/Android)
    │   ├── RideMap.web.js        # Web fallback placeholder
    │   ├── PlaceSearchInput.js   # Autocomplete search input
    │   └── BottomSheet.js        # Draggable bottom sheet
    │
    ├── redux/
    │   ├── store.js              # configureStore
    │   └── navSlice.js           # 15 actions, 12 state fields
    │
    └── utils/
        ├── maps.js               # Route fetching, geocoding, location
        ├── gemini.js             # Gemini API client
        └── recommend.js          # Rule-based ride recommender


## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- npm (comes with Node)
- [Expo Go](https://expo.dev/go) app on your phone (latest version)

### Installation



### Environment Setup

Create a `.env` file in the project root:


EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
EXPO_PUBLIC_GEMINI_MODEL=gemini-2.5-flash


Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

> The app works without the API key — the AI assistant uses its built-in rule engine, and the chatbot shows a message asking for the key. Maps, search, routing, and all other features work independently.

### Running the App


# Start the dev server
npx expo start --tunnel -c

# Or target a specific platform
npx expo start --android
npx expo start --ios


Scan the QR code with Expo Go on your phone.

> **Note:** Use `--tunnel` if your phone and computer are on different networks or if LAN mode fails.

## User Flow

```
Home Screen
├── Search pickup + destination → Continue
│   └── AI Assistant (traveller count + ages)
│       ├── Get Recommendation → See Matching Rides
│       │   └── Ride Options (vehicle cards + pricing)
│       │       └── Confirm Ride (driver + payment + animated map)
│       │           └── Save & View History
│       └── Skip → Ride Options (no pre-selection)
│
├── Select Location On Map → MapScreen
│   └── Tap pickup → Tap destination → Continue → Ride Options
│
├── AI Ride Assistant → (direct access)
├── Chat Assistant → Gemini chatbot
└── View Ride History → past rides
```

## AI Recommendation Logic

The AI assistant uses a two-layer system:

**Layer 1 — Rule Engine** (always works, no network needed):

| Condition | Vehicle | Route |
|-----------|---------|-------|
| Any passenger aged 60+ | Premier | Smooth, low-traffic roads |
| Any passenger aged 5 or under | UberX | Comfort route |
| All passengers 35 or under | UberGo | Shortest/fastest path |
| 4+ travellers | Upgrade to UberX | Based on age profile |

**Layer 2 — Gemini NLP** (when API key is configured):

Takes the rule engine output and generates a warm, personalized explanation of why the recommended vehicle and route suit the travellers.

## Pricing

| Vehicle | Base Fare | Per km | Use Case |
|---------|-----------|--------|----------|
| UberGo | ₹40 | ₹11/km | Affordable rides |
| UberX | ₹70 | ₹16/km | Comfort rides |
| Premier | ₹120 | ₹24/km | Premium rides |

**Surge pricing:** 1.2x for 10–20 km, 1.5x for 20+ km.

## API Dependencies (Free, No Keys Required)

| Service | Used For | Rate Limits |
|---------|----------|-------------|
| [Photon (komoot)](https://photon.komoot.io) | Forward + reverse geocoding | Fair use, no auth |
| [OSRM](https://router.project-osrm.org) | Road-following routes + distance | Public demo server |
| [OpenStreetMap Tiles](https://tile.openstreetmap.org) | Map rendering in Leaflet | [Tile usage policy](https://operations.osmfoundation.org/policies/tiles/) |

> These are free public APIs suitable for demo/development. For production, host your own instances or use commercial alternatives.

## Key Design Decisions

- **Leaflet WebView over react-native-maps** — Google Maps requires an API key and renders a black screen without one in Expo Go. Leaflet uses OpenStreetMap tiles inside a WebView with zero configuration.
- **Photon over Nominatim** — Nominatim's public instance blocks app clients and returns HTML error pages. Photon (by komoot) returns clean JSON and allows app traffic.
- **Rule engine + Gemini** — The ride recommender works offline via deterministic rules. Gemini is layered on top only for natural language, so the app never breaks if the AI is unavailable.
- **Platform-specific map files** — `RideMap.web.js` is auto-picked by Metro on web, preventing the `codegenNativeComponent` crash from react-native-maps.



