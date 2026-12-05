import React, { useEffect, useState } from "react";
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { collection, query, where, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

const screenWidth = require("react-native").Dimensions.get("window").width;

export default function ProfileScreen({ route }) {
  const { user, profile: myProfile, logout } = useAuth();
  const viewingUserId = route?.params?.userId || user.uid;
  const isMe = viewingUserId === user.uid;

  const [posts, setPosts] = useState([]);
  const [viewedProfile, setViewedProfile] = useState(isMe ? myProfile : null);

  useEffect(() => {
    const q = query(collection(db, "posts"), where("authorId", "==", viewingUserId));
    const unsub = onSnapshot(q, (snap) => setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return unsub;
  }, [viewingUserId]);

  useEffect(() => {
    if (!isMe) {
      getDoc(doc(db, "users", viewingUserId)).then((snap) => {
        if (snap.exists()) setViewedProfile(snap.data());
      });
    } else {
      setViewedProfile(myProfile);
    }
  }, [viewingUserId, myProfile]);

  async function toggleFollow() {
    const iFollow = viewedProfile?.followers?.includes(user.uid);
    await updateDoc(doc(db, "users", viewingUserId), {
      followers: iFollow ? arrayRemove(user.uid) : arrayUnion(user.uid),
    });
    await updateDoc(doc(db, "users", user.uid), {
      following: iFollow ? arrayRemove(viewingUserId) : arrayUnion(viewingUserId),
    });
  }

  if (!viewedProfile) return null;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.header}>
        <Image
          source={{ uri: viewedProfile.avatarUrl || "https://placehold.co/150x150" }}
          style={styles.avatar}
        />
        <View style={styles.stats}>
          <Stat label="Posts" value={posts.length} />
          <Stat label="Followers" value={viewedProfile.followers?.length || 0} />
          <Stat label="Following" value={viewedProfile.following?.length || 0} />
        </View>
      </View>
      <Text style={styles.username}>{viewedProfile.username}</Text>
      {!!viewedProfile.bio && <Text style={styles.bio}>{viewedProfile.bio}</Text>}

      {isMe ? (
        <TouchableOpacity style={styles.button} onPress={logout}>
          <Text style={styles.buttonText}>Log Out</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.button} onPress={toggleFollow}>
          <Text style={styles.buttonText}>
            {viewedProfile.followers?.includes(user.uid) ? "Unfollow" : "Follow"}
          </Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        numColumns={3}
        renderItem={({ item }) => (
          <Image source={{ uri: item.imageUrl }} style={styles.gridImage} />
        )}
      />
    </View>
  );
}

function Stat({ label, value }) {
  return (
    <View style={{ alignItems: "center" }}>
      <Text style={{ fontWeight: "700", fontSize: 16 }}>{value}</Text>
      <Text style={{ color: "#8e8e8e" }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", padding: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#eee", marginRight: 20 },
  stats: { flex: 1, flexDirection: "row", justifyContent: "space-around" },
  username: { fontWeight: "600", paddingHorizontal: 16 },
  bio: { paddingHorizontal: 16, paddingTop: 4, color: "#444" },
  button: {
    margin: 16,
    padding: 8,
    borderWidth: 1,
    borderColor: "#dbdbdb",
    borderRadius: 6,
    alignItems: "center",
  },
  buttonText: { fontWeight: "600" },
  gridImage: { width: screenWidth / 3 - 2, height: screenWidth / 3 - 2, margin: 1, backgroundColor: "#eee" },
});
