import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
    apiKey: "AIzaSyBbn1ULJ0iESdnnYvC15L3huwlowOb_kzg",
    authDomain: "instapic-797f0.firebaseapp.com",
    projectId: "instapic-797f0",
    storageBucket: "instapic-797f0.firebasestorage.app",
    messagingSenderId: "484210817522",
    appId: "1:484210817522:web:07606912a70e0de1add36b",
};

export const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);