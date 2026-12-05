import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

export default function CommentsScreen({ route }) {
  const { postId } = route.params;
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const { user, profile } = useAuth();

  useEffect(() => {
    const q = query(
      collection(db, "posts", postId, "comments"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [postId]);

  async function sendComment() {
    if (!text.trim()) return;
    await addDoc(collection(db, "posts", postId, "comments"), {
      text,
      authorId: user.uid,
      authorUsername: profile?.username || user.displayName,
      createdAt: serverTimestamp(),
    });
    setText("");
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FlatList
        data={comments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <Text style={{ marginBottom: 10 }}>
            <Text style={{ fontWeight: "600" }}>{item.authorUsername} </Text>
            {item.text}
          </Text>
        )}
        ListEmptyComponent={<Text style={{ color: "#8e8e8e" }}>No comments yet.</Text>}
      />
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Add a comment..."
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity onPress={sendComment}>
          <Text style={styles.post}>Post</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#dbdbdb",
    padding: 10,
  },
  input: { flex: 1, borderWidth: 1, borderColor: "#dbdbdb", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  post: { color: "#0095f6", fontWeight: "600", marginLeft: 10 },
});
