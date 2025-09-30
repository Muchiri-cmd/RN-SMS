import React, { useEffect, useState } from "react";
import {
  FlatList,
  PermissionsAndroid,
  StyleSheet,
  Text,
  View,
} from "react-native";
import SmsAndroid from "react-native-get-sms-android";
import "react-native-reanimated";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const [smsList, setSmsList] = useState([]);

  // Get permissions
  async function requestSMSPermission() {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_SMS,
        {
          title: "SMS Permission",
          message: "This app needs access to your SMS messages",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  }

  useEffect(() => {
    (async () => {
      const hasPermission = await requestSMSPermission();
      console.log("SMS permission granted:", hasPermission);
      if (hasPermission) {
        SmsAndroid.list(
          JSON.stringify({
            box: "inbox",
          }),
          (fail) => {
            console.log("Failed with this error: " + fail);
          },
          (count, smsList) => {
            const messages = JSON.parse(smsList);
            console.log("Count: ", count);
            console.log("List: ", messages);
            setSmsList(messages);
          },
        );
      }
    })();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.smsCard}>
      {" "}
      <Text style={styles.address}>{item.address}</Text>{" "}
      <Text style={styles.body}>{item.body}</Text>{" "}
      <Text style={styles.date}>
        {new Date(item.date).toLocaleString()}
      </Text>{" "}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={smsList}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={
          <Text style={styles.empty}>No SMS messages found</Text>
        }
        contentContainerStyle={smsList.length === 0 && styles.centerList}
      />{" "}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f4f7",
    padding: 16,
    justifyContent: "center",
  },
  centerList: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  smsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginVertical: 8,
    elevation: 2,
  },
  address: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  body: {
    fontSize: 14,
    color: "#333",
    marginBottom: 6,
  },
  date: {
    fontSize: 12,
    color: "#888",
  },
  empty: {
    fontSize: 16,
    color: "#555",
  },
});
