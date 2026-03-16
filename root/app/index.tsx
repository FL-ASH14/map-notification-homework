import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import getDistance from "geolib/es/getPreciseDistance";
import React, { useRef, useState } from "react";
import { Alert, Button, Linking, StyleSheet, Text, View } from "react-native";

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

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false, 
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function Index() {
  const router = useRouter();
  
  const [isTracking, setIsTracking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const notifiedEvents = useRef<string[]>([]);

  const handleStartTracking = async () => {
  
    const locStatus = await Location.requestForegroundPermissionsAsync();
    if (locStatus.status !== "granted") {
      setErrorMsg("Foreground location permission is required.");
      Alert.alert("Location Permission Denied", "Please allow tracking", [
        { text: "Cancel", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]);
      return;
    }

    const notifStatus = await Notifications.requestPermissionsAsync();
    if (notifStatus.status !== "granted") {
      setErrorMsg("Notification permissions are required.");
      Alert.alert(
        "Notifications Permission Denied",
        "Please allow notifications",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }

    await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 5, 
      },
      (newLocation) => {
        const userLat = newLocation.coords.latitude;
        const userLng = newLocation.coords.longitude;

        campusEvents.forEach((event) => {
          const distance = getDistance(
            { latitude: userLat, longitude: userLng },
            { latitude: event.latitude, longitude: event.longitude }
          );

          if (distance <= 100) {
            if (!notifiedEvents.current.includes(event.id)) {
              console.log(`Crossed into ${event.name} zone! Triggering notification...`);

              Notifications.scheduleNotificationAsync({
                content: {
                  title: "Campus Event Nearby!",
                  body: event.name,
                  sound: true,
                  data: { latitude: event.latitude, longitude: event.longitude },
                },
                trigger: null, 
              });

            
              notifiedEvents.current.push(event.id);
            }
          }
        });
      }
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>Welcome to Campus Events!</Text>

      {errorMsg && (
        <Text style={styles.errorText}>{errorMsg}</Text>
      )}

      <Button
        title={isTracking ? "Tracking Active " : "Request Location Permissions"}
        onPress={handleStartTracking}
        disabled={isTracking}
      />

      <View style={styles.spacer} />

      <Button
        title="View Campus Map"
        onPress={() => router.push("/map")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  errorText: {
    color: "red",
    marginBottom: 20,
    textAlign: "center",
  },
  spacer: {
    height: 20,
  }
});