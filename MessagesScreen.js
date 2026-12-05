import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, TextInput, Image, StyleSheet } from "react-native";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  getDocs,
  doc,
  setDoc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

// Conversation id is a deterministic combination of both user ids, sorted,
// so two users always land in the same conversation doc no matter who starts it.
function conversationId(uidA, uidB) {
  return [uidA, uidB].sort().join("_");
}

export default function MessagesScreen({ navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, "conversations"),
      where("participants", "array-contains", user.uid),
      orderBy("lastMessageAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setConversations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  async function runSearch(text) {
    setSearch(text);
    if (!text.trim()) return setResults([]);
    const snap = await getDocs(collection(db, "users"));
    const all = snap.docs.map((d) => d.data());
    setResults(
      all.filter(
        (u) => u.uid !== user.uid && u.username?.toLowerCase().includes(text.toLowerCase())
      )
    );
  }

  async function openChat(otherUser) {
    const convoId = conversationId(user.uid, otherUser.uid);
    const convoRef = doc(db, "conversations", convoId);
    const existing = await getDoc(convoRef);
    if (!existing.exists()) {
      await setDoc(convoRef, {
        participants: [user.uid, otherUser.uid],
        participantNames: { [user.uid]: user.displayName, [otherUser.uid]: otherUser.username },
        lastMessage: "",
        lastMessageAt: new Date(),
      });
    }
    setSearch("");
    setResults([]);
    navigation.navigate("Chat", { convoId, otherUsername: otherUser.username });
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <TextInput
        style={styles.search}
        placeholder="Search users to message"
        value={search}
        onChangeText={runSearch}
      />
      {results.length > 0 && (
        <FlatList
          data={results}
          keyExtractor={(item) => item.uid}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.row} onPress={() => openChat(item)}>
              <Image source={{ uri: item.avatarUrl || "https://placehold.co/60x60" }} style={styles.avatar} />
              <Text style={styles.username}>{item.username}</Text>
            </TouchableOpacity>
          )}
        />
      )}
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const otherUid = item.participants.find((p) => p !== user.uid);
          const otherName = item.participantNames?.[otherUid] || "User";
          return (
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate("Chat", { convoId: item.id, otherUsername: otherName })}
            >
              <View style={styles.avatarPlaceholder} />
              <View>
                <Text style={styles.username}>{otherName}</Text>
                <Text style={{ color: "#8e8e8e" }} numberOfLines={1}>
                  {item.lastMessage || "Say hi 👋"}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={<Text style={{ padding: 20, color: "#8e8e8e" }}>No conversations yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { margin: 12, borderWidth: 1, borderColor: "#dbdbdb", borderRadius: 8, padding: 10 },
  row: { flexDirection: "row", alignItems: "center", padding: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12, backgroundColor: "#eee" },
  avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, marginRight: 12, backgroundColor: "#eee" },
  username: { fontWeight: "600" },
});
