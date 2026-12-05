import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

export default function ChatScreen({ route, navigation }) {
  const { convoId, otherUsername } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    navigation.setOptions({ title: otherUsername });
  }, []);

  useEffect(() => {
    const q = query(collection(db, "conversations", convoId, "messages"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [convoId]);

  async function sendMessage() {
    if (!text.trim()) return;
    const messageText = text;
    setText("");
    await addDoc(collection(db, "conversations", convoId, "messages"), {
      text: messageText,
      senderId: user.uid,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, "conversations", convoId), {
      lastMessage: messageText,
      lastMessageAt: new Date(),
    });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: "#fff" }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.senderId === user.uid ? styles.myBubble : styles.theirBubble,
            ]}
          >
            <Text style={item.senderId === user.uid ? { color: "#fff" } : { color: "#000" }}>
              {item.text}
            </Text>
          </View>
        )}
      />
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Message..."
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity onPress={sendMessage}>
          <Text style={styles.send}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bubble: { maxWidth: "75%", padding: 10, borderRadius: 18, marginBottom: 8 },
  myBubble: { backgroundColor: "#0095f6", alignSelf: "flex-end" },
  theirBubble: { backgroundColor: "#efefef", alignSelf: "flex-start" },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#dbdbdb",
    padding: 10,
  },
  input: { flex: 1, borderWidth: 1, borderColor: "#dbdbdb", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  send: { color: "#0095f6", fontWeight: "600", marginLeft: 10 },
});
