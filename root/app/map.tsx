import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";

const campusEvents = [
  {
    id: "1",
    name: " Basketball Game at TD Arena",
    description: "Come Cheer on the Cougars!.",
    latitude: 32.7828,
    longitude: -79.9383, 
  },
  {
    id: "2",
    name: "Guest Speaker",
    description: "Guest speaker giving a talk about AI!.",
    latitude: 32.7845,
    longitude: -79.9385, 
  },
  {
    id: "3",
    name: "Farmers Market",
    description: "Fresh Food at the Farmers Market!",
    latitude: 32.7838,
    longitude: -79.9361,
  }
];

const INITIAL_REGION = {
  latitude: 32.7833,
  longitude: -79.9370,
  latitudeDelta: 0.015,
  longitudeDelta: 0.015,
};

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);

  const params = useLocalSearchParams();

  useEffect(() => {
    
    if (params.lat && params.lng) {
      
      const targetLat = parseFloat(params.lat as string);
      const targetLng = parseFloat(params.lng as string);

      
      mapRef.current?.animateToRegion({
        latitude: targetLat,
        longitude: targetLng,
        latitudeDelta: 0.005, 
        longitudeDelta: 0.005,
      }, 1000); 
    }
  }, [params.lat, params.lng]);

  const handleFitAllEvents = () => {
    
    const eventCoordinates = campusEvents.map(event => ({
      latitude: event.latitude,
      longitude: event.longitude,
    }));

    mapRef.current?.fitToCoordinates(eventCoordinates, {
    });
  };

  return (
    <View style={styles.container}>
      
      <MapView 
        ref={mapRef} 
        style={styles.map}
        initialRegion={INITIAL_REGION}
        showsUserLocation={true} 
      >
        {campusEvents.map((event) => (
          <Marker
            key={event.id}
            coordinate={{ latitude: event.latitude, longitude: event.longitude }}
          >
            <Callout tooltip={true}>
              <View style={styles.callout}>
                <Text style={styles.name}>{event.name}</Text>
                <Text style={styles.description}>{event.description}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <TouchableOpacity 
        style={styles.floatingButton} 
        onPress={handleFitAllEvents}
      >
        <Text style={styles.floatingButtonText}>Fit All Events</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1, 
  },
  callout: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 10,
    width: 160,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4, 
  },
  name: {
    fontWeight: "bold",
    marginBottom: 4,
    color: '#333',
  },
  description: {
    fontSize: 12,
    color: '#666',
  },
  floatingButton: {
    position: 'absolute', 
    bottom: 40,
    alignSelf: 'center', 
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25, 
  },
  floatingButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  }
});