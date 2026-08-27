import { db } from './firebase-config.js';
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// DOM Elements
const breakingNewsTicker = document.getElementById('breaking-news-ticker');
const featuredMainContainer = document.getElementById('featured-main-container');
const featuredSubContainer = document.getElementById('featured-sub-container');
const homeEducationContainer = document.getElementById('home-education-container');
const homeTechContainer = document.getElementById('home-tech-container');

// ফায়ারস্টোর থেকে পোস্ট ফেচ করার ফাংশন
async function loadHomePagePosts() {
    try {
        const postsRef = collection(db, "posts");
        const q = query(postsRef, orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            if (featuredMainContainer) {
                featuredMainContainer.innerHTML = '<div class="text-center py-4 text-muted">কোনো সংবাদ পাওয়া যায়নি।</div>';
            }
            return;
        }

        let posts = [];
        let breakingTitles = [];

        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            data.id = docSnap.id;
            posts.push(data);

            if (data.isBreaking) {
                breakingTitles.push(data.title);
            }
        });

        // ১. ব্রেকিং নিউজ আপডেট
        if (breakingNewsTicker && breakingTitles.length > 0) {
            breakingNewsTicker.innerHTML = breakingTitles.map(title => `<span class="me-4"><i class="fas fa-bolt me-1 text-warning"></i> ${title}</span>`).join(' | ');
        }

        // ২. প্রধান খবর (Featured Main - ১টি পোস্ট)
        if (featuredMainContainer && posts.length > 0) {
            const mainPost = posts[0];
            featuredMainContainer.innerHTML = `
                <div class="card news-card h-100 border-0 shadow-sm">
                    <div class="news-card-img-wrapper" style="height: 320px; overflow: hidden;">
                        <span class="category-badge bg-danger text-white px-2 py-1 rounded position-absolute top-0 start-0 m-2 small">${mainPost.category || 'প্রধান খবর'}</span>
                        <img src="${mainPost.imageUrl || 'https://via.placeholder.com/700x400'}" class="img-fluid w-100 h-100 object-fit-cover" alt="${mainPost.title}">
                    </div>
                    <div class="news-card-body p-3">
                        <h2 class="news-card-title h4 fw-bold">
                            <a href="single.html?id=${mainPost.id}" class="text-dark text-decoration-none">${mainPost.title}</a>
                        </h2>
                        <p class="news-card-excerpt text-muted small">
                            ${mainPost.content ? mainPost.content.substring(0, 120) + '...' : ''}
                        </p>
                        <div class="news-card-meta d-flex justify-content-between align-items-center text-muted small pt-2 border-top">
                            <span><i class="far fa-user me-1"></i> অ্যাডমিন</span>
                            <a href="single.html?id=${mainPost.id}" class="btn btn-sm btn-outline-danger">বিস্তারিত পড়ুন</a>
                        </div>
                    </div>
                </div>
            `;
        }

        // ৩. বিশেষ সংবাদ (Featured Sub - পরবর্তী পোস্টগুলো)
        if (featuredSubContainer) {
            let subHTML = '';
            const subPosts = posts.slice(1, 4); // পরবর্তী ৩টি পোস্ট

            if (subPosts.length === 0) {
                subHTML = '<p class="text-muted small">কোনো খবর নেই</p>';
            } else {
                subPosts.forEach(post => {
                    subHTML += `
                        <div class="col-12">
                            <div class="d-flex gap-3 bg-white p-2 rounded border align-items-center">
                                <img src="${post.imageUrl || 'https://via.placeholder.com/120x90'}" class="rounded object-fit-cover" width="100" height="75" alt="${post.title}">
                                <div>
                                    <span class="badge bg-secondary mb-1">${post.category || 'সংবাদ'}</span>
                                    <h6 class="fw-bold mb-1 fs-6"><a href="single.html?id=${post.id}" class="text-dark text-decoration-none">${post.title}</a></h6>
                                </div>
                            </div>
                        </div>
                    `;
                });
            }
            featuredSubContainer.innerHTML = subHTML;
        }

        // ৪. শিক্ষা ক্যাটাগরি ফিল্টার
        if (homeEducationContainer) {
            const eduPosts = posts.filter(p => p.category === 'education' || p.category === 'শিক্ষা').slice(0, 2);
            if (eduPosts.length > 0) {
                homeEducationContainer.innerHTML = eduPosts.map(post => `
                    <div class="col-12">
                        <div class="p-2 border rounded bg-white">
                            <h6 class="fw-bold m-0"><a href="single.html?id=${post.id}" class="text-dark text-decoration-none">${post.title}</a></h6>
                        </div>
                    </div>
                `).join('');
            }
        }

        // ৫. প্রযুক্তি ক্যাটাগরি ফিল্টার
        if (homeTechContainer) {
            const techPosts = posts.filter(p => p.category === 'tech' || p.category === 'প্রযুক্তি').slice(0, 2);
            if (techPosts.length > 0) {
                homeTechContainer.innerHTML = techPosts.map(post => `
                    <div class="col-12">
                        <div class="p-2 border rounded bg-white">
                            <h6 class="fw-bold m-0"><a href="single.html?id=${post.id}" class="text-dark text-decoration-none">${post.title}</a></h6>
                        </div>
                    </div>
                `).join('');
            }
        }

    } catch (error) {
        console.error("Home Page Data Fetch Error:", error);
    }
}

document.addEventListener('DOMContentLoaded', loadHomePagePosts);

// ডায়নামিক কপিরাইট বছর সেট
const yearElement = document.getElementById('current-year');
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}