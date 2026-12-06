import { useState } from "react";
import {
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import "../../global.css";

export default function RootLayout() {
  const [text, setText] = useState("");
  const properties = [
    {
      id: "1",
      Name: "Hassan Jan",
      Section: "5C",
    },
    {
      id: "2",
      Name: "Ahmad Jan",
      Section: "5C",
    },
    {
      id: "3",
      Name: "Abdullah Jan",
      Section: "5C",
    },
  ];
  return (
    <SafeAreaView className="bg-white flex-1">
      <View style={{ padding: 16 }}>
        <Text>Root Layout</Text>
        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 16 }}
        >
          <TextInput
            placeholder="Enter text here"
            placeholderTextColor="gray"
            style={{
              borderWidth: 1,
              borderColor: "gray",
              padding: 8,
              marginTop: 8,
              marginRight: 8,
              borderRadius: 4,
              width: "70%",
            }}
            onChangeText={(newText) => setText(newText)}
          />
          <TouchableOpacity
            onPress={() => {
              alert(`You entered: ${text}`);
            }}
            style={{
              backgroundColor: "#007AFF",
              padding: 8,
              borderRadius: 4,
              marginTop: 8,
              width: "30%",
            }}
          >
            <Text style={{ color: "white", textAlign: "center" }}>
              Press me
            </Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={properties}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="border-b border-gray-300 py-4">
              <Text className="text-lg font-bold">Name: {item.Name}</Text>
              <Text>Section: {item.Section}</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
