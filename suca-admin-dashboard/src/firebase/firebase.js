
// // import { initializeApp } from 'firebase/app';
// // import { getAuth } from 'firebase/auth';
// // import { getFirestore } from 'firebase/firestore';
// import { initializeApp, getApps, getApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";
// import { getStorage } from "firebase/storage";

// // ✅ Your Firebase config
// const firebaseConfig = {
//   apiKey: "AIzaSyBYL_zC3nMxe-Af43GmrqbB4xDL80TO6_k",
//   authDomain: "suca-dashboard.firebaseapp.com",
//   projectId: "suca-dashboard",
//   storageBucket: "suca-dashboard.firebasestorage.app",
//   messagingSenderId: "140569109936",
//   appId: "1:140569109936:web:276d8748d44b38a429e275"
// };
// // const firebaseConfig = {
// //   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
// //   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
// //   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
// //   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
// //   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
// //   appId: import.meta.env.VITE_FIREBASE_APP_ID
// // };
// // ✅ Initialize Firebase
// // const app = initializeApp(firebaseConfig);

// // // ✅ Export Auth and Firestore
// // const auth = getAuth(app);
// // const db = getFirestore(app);

// // export { auth, db };

// const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// // --- Export shared instances ---
// const auth = getAuth(app);
// const db = getFirestore(app);
// const storage = getStorage(app);

// export { app, auth, db, storage };
// src/firebase/js/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
   apiKey: "AIzaSyBYL_zC3nMxe-Af43GmrqbB4xDL80TO6_k",
  authDomain: "suca-dashboard.firebaseapp.com",
  projectId: "suca-dashboard",
  storageBucket: "suca-dashboard.firebasestorage.app",
  messagingSenderId: "140569109936",
  appId: "1:140569109936:web:276d8748d44b38a429e275"
};
// ✅ Initialize Firebase
// const app = initializeApp(firebaseConfig);


const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };