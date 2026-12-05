import React, { useState } from "react";
import { View, Image, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

// Firestore documents have a 1MB size limit, so we keep images small:
// low quality + resized dimensions keeps a typical photo's base64 string
// well under that, without needing Firebase Storage (which now requires
// the paid Blaze plan).
export default function UploadScreen({ navigation }) {
  const [image, setImage] = useState(null); // local preview uri
  const [base64Image, setBase64Image] = useState(null); // what actually gets saved
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const { user, profile } = useAuth();

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.3,
      base64: true,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      setImage(asset.uri);
      setBase64Image(`data:image/jpeg;base64,${asset.base64}`);
    }
  }

  async function handlePost() {
    if (!base64Image) return Alert.alert("Pick a photo first");
    // ~900KB of base64 text keeps the doc comfortably under Firestore's 1MB limit.
    if (base64Image.length > 900000) {
      return Alert.alert(
        "Photo too large",
        "Try picking a smaller photo, or crop it tighter — it needs to fit in a single Firestore document."
      );
    }

    setBusy(true);
    try {
      await addDoc(collection(db, "posts"), {
        authorId: user.uid,
        authorUsername: profile?.username || user.displayName,
        authorAvatar: profile?.avatarUrl || "",
        imageUrl: base64Image,
        caption,
        likes: [],
        createdAt: serverTimestamp(),
      });

      setImage(null);
      setBase64Image(null);
      setCaption("");
      navigation.navigate("Feed");
    } catch (e) {
      Alert.alert("Post failed", e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.picker} onPress={pickImage}>
        {image ? (
          <Image source={{ uri: image }} style={styles.preview} />
        ) : (
          <Text style={{ color: "#8e8e8e" }}>Tap to choose a photo</Text>
        )}
      </TouchableOpacity>
      <TextInput
        style={styles.captionInput}
        placeholder="Write a caption..."
        value={caption}
        onChangeText={setCaption}
        multiline
      />
      <TouchableOpacity style={styles.button} onPress={handlePost} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Share</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  picker: {
    height: 300,
    borderWidth: 1,
    borderColor: "#dbdbdb",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    overflow: "hidden",
  },
  preview: { width: "100%", height: "100%" },
  captionInput: {
    borderWidth: 1,
    borderColor: "#dbdbdb",
    borderRadius: 8,
    padding: 12,
    minHeight: 60,
    marginBottom: 16,
  },
  button: { backgroundColor: "#0095f6", borderRadius: 6, padding: 14, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
});
