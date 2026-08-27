import { db } from './firebase-config.js';
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const postsContainer = document.getElementById('category-posts-container');
const loadingSpinner = document.getElementById('loading-spinner');
const noPostsFound = document.getElementById('no-posts-found');
const categoryTitleElem = document.getElementById('category-page-title');
const resultCountElem = document.getElementById('result-count');

const searchInput = document.getElementById('search-input');
const btnSearch = document.getElementById('btn-search');

let allPosts = [];

// URL থেকে ক্যাটাগরি বা সার্চ প্যারামিটার পড়া
function getURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    return {
        cat: urlParams.get('cat'),
        search: urlParams.get('q')
    };
}

// ফায়ারবেস থেকে ডাটা নিয়ে ফিল্টার করা
async function loadAndFilterPosts() {
    const { cat, search } = getURLParams();

    try {
        const postsRef = collection(db, "posts");
        const q = query(postsRef, orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);

        allPosts = [];
        querySnapshot.forEach(doc => {
            const data = doc.data();
            data.id = doc.id;
            allPosts.push(data);
        });

        // ফিল্টারিং লজিক
        let filtered = allPosts;

        if (cat) {
            categoryTitleElem.textContent = `ক্যাটাগরি: ${cat}`;
            filtered = allPosts.filter(p => 
                (p.categoryName && p.categoryName.toLowerCase() === cat.toLowerCase()) || 
                (p.category && p.category.toLowerCase() === cat.toLowerCase())
            );
        } else if (search) {
            categoryTitleElem.textContent = `অনুসন্ধান: "${search}"`;
            searchInput.value = search;
            filtered = allPosts.filter(p => 
                p.title && p.title.toLowerCase().includes(search.toLowerCase())
            );
        } else {
            categoryTitleElem.textContent = "সকল সংবাদ ও চাকরির খবর";
        }

        renderPosts(filtered);

    } catch (error) {
        console.error("Filtering Error:", error);
        loadingSpinner.classList.add('d-none');
        noPostsFound.classList.remove('d-none');
    }
}

// পোস্ট কার্ড প্রিন্ট করা
function renderPosts(posts) {
    loadingSpinner.classList.add('d-none');
    resultCountElem.textContent = `${posts.length}টি পাওয়া গেছে`;

    if (posts.length === 0) {
        postsContainer.classList.add('d-none');
        noPostsFound.classList.remove('d-none');
        return;
    }

    noPostsFound.classList.add('d-none');
    postsContainer.classList.remove('d-none');

    let html = '';
    posts.forEach(post => {
        const catName = post.categoryName || post.category || 'সংবাদ';
        const img = post.imageUrl || 'https://via.placeholder.com/400x250';
        const company = post.company ? `<div class="text-primary small mb-1"><i class="fas fa-building me-1"></i>${post.company}</div>` : '';

        html += `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 border-0 shadow-sm rounded overflow-hidden">
                    <img src="${img}" class="card-img-top object-fit-cover" style="height: 180px;" alt="${post.title}">
                    <div class="card-body d-flex flex-column">
                        <span class="badge bg-danger mb-2 align-self-start">${catName}</span>
                        ${company}
                        <h5 class="card-title h6 fw-bold">
                            <a href="single.html?id=${post.id}" class="text-dark text-decoration-none">${post.title}</a>
                        </h5>
                        <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                            <small class="text-muted"><i class="far fa-calendar-alt me-1"></i>${post.publishedDate || 'আজ'}</small>
                            <a href="single.html?id=${post.id}" class="btn btn-sm btn-outline-danger">বিস্তারিত</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    postsContainer.innerHTML = html;
}

// সার্চ বাটনে ক্লিক লজিক
if (btnSearch) {
    btnSearch.addEventListener('click', () => {
        const queryVal = searchInput.value.trim();
        if (queryVal) {
            window.location.href = `category.html?q=${encodeURIComponent(queryVal)}`;
        }
    });
}

document.addEventListener('DOMContentLoaded', loadAndFilterPosts);