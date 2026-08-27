import { db } from './firebase-config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// ফায়ারস্টোর কানেকশন টেস্ট
async function testFirestoreConnection() {
    try {
        const querySnapshot = await getDocs(collection(db, "posts"));
        console.log("Firebase Firestore Connection Successful! Total posts:", querySnapshot.size);
    } catch (error) {
        console.error("Firebase Firestore Connection Error:", error);
    }
}

// পেজ লোড হলে টেস্ট ফাংশন কল হবে
document.addEventListener('DOMContentLoaded', () => {
    testFirestoreConnection();
});