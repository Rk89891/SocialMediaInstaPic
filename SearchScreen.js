import React, { useState, useEffect } from "react";
import { View, TextInput, FlatList, TouchableOpacity, Text, Image, StyleSheet } from "react-native";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";

export default function SearchScreen({ navigation }) {
  const [search, setSearch] = useState("");
  const [allUsers, setAllUsers] = useState([]);

  useEffect(() => {
    getDocs(collection(db, "users")).then((snap) => setAllUsers(snap.docs.map((d) => d.data())));
  }, []);

  const filtered = search
    ? allUsers.filter((u) => u.username?.toLowerCase().includes(search.toLowerCase()))
    : allUsers;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <TextInput
        style={styles.search}
        placeholder="Search"
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.uid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate("Profile", { userId: item.uid })}
          >
            <Image source={{ uri: item.avatarUrl || "https://placehold.co/60x60" }} style={styles.avatar} />
            <Text style={styles.username}>{item.username}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { margin: 12, borderWidth: 1, borderColor: "#dbdbdb", borderRadius: 8, padding: 10 },
  row: { flexDirection: "row", alignItems: "center", padding: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12, backgroundColor: "#eee" },
  username: { fontWeight: "600" },
});
