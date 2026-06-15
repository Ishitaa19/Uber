import { createSlice } from "@reduxjs/toolkit";

const initialState = {
// Locations
origin: null,
destination: null,

// Ride Info
selectedRide: null,
distance: 0,

// AI travel preferences
travellers: 1,
ages: [],
routePreference: "shortest",
recommendedRide: null,

// Payment
paymentMethod: "Cash",

// Ride History
rideHistory: [],

// Saved Places
savedPlaces: [
{
id: 1,
name: "Home",
address: "",
},
{
id: 2,
name: "Work",
address: "",
},
],

// Driver Tracking
currentDriver: null,

// Chatbot
chatbotMessages: [],
};

export const navSlice = createSlice({
name: "nav",
initialState,

reducers: {
// Location
setOrigin: (state, action) => {
state.origin = action.payload;
},


setDestination: (state, action) => {
  state.destination = action.payload;
},

// Ride
setSelectedRide: (
  state,
  action
) => {
  state.selectedRide =
    action.payload;
},

setDistance: (
  state,
  action
) => {
  state.distance =
    action.payload;
},

// Payment
setPaymentMethod: (
  state,
  action
) => {
  state.paymentMethod =
    action.payload;
},

// AI travel preferences
setTravelPreferences: (
  state,
  action
) => {
  const {
    travellers,
    ages,
    routePreference,
    recommendedRide,
  } = action.payload || {};

  if (travellers !== undefined)
    state.travellers = travellers;
  if (ages !== undefined) state.ages = ages;
  if (routePreference !== undefined)
    state.routePreference = routePreference;
  if (recommendedRide !== undefined)
    state.recommendedRide = recommendedRide;
},

// Ride History
addRideToHistory: (
  state,
  action
) => {
  state.rideHistory.push(
    action.payload
  );
},

clearRideHistory: (
  state
) => {
  state.rideHistory = [];
},

// Saved Places
addSavedPlace: (
  state,
  action
) => {
  state.savedPlaces.push(
    action.payload
  );
},

removeSavedPlace: (
  state,
  action
) => {
  state.savedPlaces =
    state.savedPlaces.filter(
      (place) =>
        place.id !==
        action.payload
    );
},

// Driver
setCurrentDriver: (
  state,
  action
) => {
  state.currentDriver =
    action.payload;
},

clearCurrentDriver: (
  state
) => {
  state.currentDriver =
    null;
},

// Chatbot
addChatMessage: (
  state,
  action
) => {
  state.chatbotMessages.push(
    action.payload
  );
},

clearChatMessages: (
  state
) => {
  state.chatbotMessages =
    [];
},

// Reset Ride
resetRide: (state) => {
  state.origin = null;
  state.destination = null;
  state.selectedRide = null;
  state.distance = 0;
  state.currentDriver = null;
},


},
});

export const {
setOrigin,
setDestination,
setSelectedRide,
setDistance,

setPaymentMethod,

setTravelPreferences,

addRideToHistory,
clearRideHistory,

addSavedPlace,
removeSavedPlace,

setCurrentDriver,
clearCurrentDriver,

addChatMessage,
clearChatMessages,

resetRide,
} = navSlice.actions;

export default navSlice.reducer;
