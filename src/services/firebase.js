
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

// TODO: Replace the following with your app's Firebase project configuration
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "SENDER_ID",
    appId: "APP_ID"
};

let db = null;

try {
    // Only initialize if config is set
    if (firebaseConfig.projectId !== "YOUR_PROJECT_ID") {
        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
    } else {
        console.warn("Firebase config not set. Using local storage.");
    }
} catch (e) {
    console.error("Firebase initialization failed:", e);
}

const HIGHSCORE_COLLECTION = "tax_run_scores";
const HIGHSCORE_DOC = "global_highscore"; // Simple global high score for now, or per user? User asked for high score persistence.

export const saveHighScore = async (score) => {
    if (!db) {
        localStorage.setItem("taxRunHighScore", Math.max(score, getMaxLocalScore()).toString());
        return;
    }

    try {
        const currentHigh = await getHighScore();
        if (score > currentHigh) {
            await setDoc(doc(db, HIGHSCORE_COLLECTION, HIGHSCORE_DOC), {
                score: score,
                timestamp: Date.now()
            });
        }
    } catch (e) {
        console.error("Error saving score:", e);
    }
};

export const getHighScore = async () => {
    if (!db) {
        return getMaxLocalScore();
    }

    try {
        const docRef = doc(db, HIGHSCORE_COLLECTION, HIGHSCORE_DOC);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data().score;
        } else {
            return 0;
        }
    } catch (e) {
        console.error("Error getting score:", e);
        return getMaxLocalScore();
    }
};

const getMaxLocalScore = () => {
    return parseInt(localStorage.getItem("taxRunHighScore") || "0");
};
