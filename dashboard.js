import { checkAdminAuth, logoutAdmin } from './auth.js';
import { db } from './firebase-config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// ১. সিকিউরিটি চেক
checkAdminAuth();

// ২. লগআউট ইভেন্ট
const logoutBtn = document.getElementById('btn-logout');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logoutAdmin();
    });
}

// ৩. ড্যাশবোর্ড স্ট্যাটস লোড
async function loadDashboardStats() {
    try {
        const querySnapshot = await getDocs(collection(db, "posts"));
        let totalPosts = 0;
        let totalJobs = 0;
        let totalBreaking = 0;

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            totalPosts++;
            if (data.category && data.category.includes('job')) {
                totalJobs++;
            }
            if (data.isBreaking) {
                totalBreaking++;
            }
        });

        const postsEl = document.getElementById('total-posts-count');
        const jobsEl = document.getElementById('total-jobs-count');
        const breakingEl = document.getElementById('total-breaking-count');

        if (postsEl) postsEl.textContent = totalPosts;
        if (jobsEl) jobsEl.textContent = totalJobs;
        if (breakingEl) breakingEl.textContent = totalBreaking;

    } catch (error) {
        console.error("Dashboard Stats Load Error:", error);
    }
}

document.addEventListener('DOMContentLoaded', loadDashboardStats);