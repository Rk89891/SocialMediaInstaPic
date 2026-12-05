import React, { useEffect, useState } from "react";
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/config";
import PostCard from "../components/PostCard";
import { useAuth } from "../context/AuthContext";

export default function FeedScreen({ navigation }) {
  const [posts, setPosts] = useState([]);
  const { profile } = useAuth();

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.topBar}>
        <Text style={styles.logo}>InstaPic</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Messages")}>
          <Ionicons name="paper-plane-outline" size={26} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<StoryBar profile={profile} />}
        renderItem={({ item }) => <PostCard post={item} navigation={navigation} />}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40, color: "#8e8e8e" }}>
            No posts yet — be the first to share something!
          </Text>
        }
      />
    </View>
  );
}

function StoryBar({ profile }) {
  // Placeholder story bar - shows your own avatar as an "add story" bubble.
  // Wire this up to a `stories` collection the same way posts are wired, if you want full story support.
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storyBar}>
      <View style={styles.storyItem}>
        <View style={styles.storyRing}>
          <Image
            source={{ uri: profile?.avatarUrl || "https://placehold.co/80x80" }}
            style={styles.storyAvatar}
          />
        </View>
        <Text style={styles.storyLabel}>Your story</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#dbdbdb",
  },
  logo: { fontSize: 26, fontWeight: "600" },
  storyBar: { paddingVertical: 10, paddingLeft: 10, borderBottomWidth: 1, borderColor: "#f0f0f0" },
  storyItem: { alignItems: "center", marginRight: 14 },
  storyRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
    borderColor: "#0095f6",
    alignItems: "center",
    justifyContent: "center",
  },
  storyAvatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: "#eee" },
  storyLabel: { fontSize: 12, marginTop: 4 },
});
