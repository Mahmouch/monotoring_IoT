// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase , ref, onValue  } from "firebase/database";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAK9zEZObJMds1yVKPUz9V6cVUxP_lfjlk",
  authDomain: "stage-c290d.firebaseapp.com",
  databaseURL: "https://stage-c290d-default-rtdb.firebaseio.com",
  projectId: "stage-c290d",
  storageBucket: "stage-c290d.appspot.com", // ← petite correction ici : "app" → ".com"
  messagingSenderId: "637547168873",
  appId: "1:637547168873:web:3ea81326f2e4fb04db8ef8",
  measurementId: "G-HLF1SR311G"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const analytics = getAnalytics(app);


export { database, ref, onValue };