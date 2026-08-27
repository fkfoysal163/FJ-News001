import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// আপনার ফায়ারবেস কনসোল (Project Settings) থেকে পাওয়া আসল মানগুলো বসান:
const firebaseConfig = {
    apiKey: "AIzaSyDlTdZ5Sy3xCf46_3EKvACzlMxKwhA4L6M", // আপনার আসল API Key
    authDomain: "bangla-news-job-portal.firebaseapp.com",
    projectId: "bangla-news-job-portal", // আপনার আসল Project ID
    storageBucket: "bangla-news-job-portal.firebasestorage.app",
    messagingSenderId: "607413665791",
    appId: "1:607413665791:web:c7323e3aee68b1ab05b1ca"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };