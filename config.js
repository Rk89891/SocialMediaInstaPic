import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
    apiKey: "your_api_key",
    authDomain: "your_authdomain",
    projectId: "instapic-797f0",
    storageBucket: "instapic-797f0.firebasestorage.app",
    messagingSenderId: "messagingsenderid",
    appId: "1:484210817522:web:07606912a70e0de1add36b",
};

export const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
