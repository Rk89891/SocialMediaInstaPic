import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

export default function PostCard({ post, navigation }) {
  const { user } = useAuth();
  const liked = post.likes?.includes(user.uid);

  async function toggleLike() {
    const ref = doc(db, "posts", post.id);
    await updateDoc(ref, {
      likes: liked ? arrayRemove(user.uid) : arrayUnion(user.uid),
    });
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Image
          source={{ uri: post.authorAvatar || "https://placehold.co/80x80" }}
          style={styles.avatar}
        />
        <Text style={styles.username}>{post.authorUsername}</Text>
      </View>

      <Image source={{ uri: post.imageUrl }} style={styles.postImage} resizeMode="cover" />

      <View style={styles.actions}>
        <TouchableOpacity onPress={toggleLike} style={{ marginRight: 16 }}>
          <Ionicons name={liked ? "heart" : "heart-outline"} size={26} color={liked ? "#ed4956" : "#000"} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("Comments", { postId: post.id })}>
          <Ionicons name="chatbubble-outline" size={24} />
        </TouchableOpacity>
      </View>

      <Text style={styles.likes}>{post.likes?.length || 0} likes</Text>
      {!!post.caption && (
        <Text style={styles.caption}>
          <Text style={styles.username}>{post.authorUsername} </Text>
          {post.caption}
        </Text>
      )}
      <TouchableOpacity onPress={() => navigation.navigate("Comments", { postId: post.id })}>
        <Text style={styles.viewComments}>View comments</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 18 },
  header: { flexDirection: "row", alignItems: "center", padding: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16, marginRight: 10, backgroundColor: "#eee" },
  username: { fontWeight: "600" },
  postImage: { width: "100%", height: 400, backgroundColor: "#eee" },
  actions: { flexDirection: "row", padding: 10 },
  likes: { fontWeight: "600", paddingHorizontal: 10 },
  caption: { paddingHorizontal: 10, paddingTop: 4 },
  viewComments: { color: "#8e8e8e", paddingHorizontal: 10, paddingTop: 4 },
});
