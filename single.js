import { db } from './firebase-config.js';
import { doc, getDoc, collection, query, where, limit, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const loadingSpinner = document.getElementById('loading-spinner');
const newsDetailsContainer = document.getElementById('news-details-container');
const newsError = document.getElementById('news-error');

function getPostIdFromURL() {
    return new URLSearchParams(window.location.search).get('id');
}

async function loadSingleDetails() {
    const postId = getPostIdFromURL();

    if (!postId) {
        showError();
        return;
    }

    try {
        const docRef = doc(db, "posts", postId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const data = docSnap.data();

            // ১. শিরোনাম ও ক্যাটাগরি সেট
            const category = data.categoryName || data.category || 'সরকারি চাকরি';
            document.getElementById('news-title').textContent = data.title || '';
            document.getElementById('news-category').textContent = category;
            
            if (data.publishedDate) {
                document.getElementById('news-date').textContent = data.publishedDate;
            }

            // ২. মেটা ফিল্ডস
            if (data.company) document.getElementById('meta-company').textContent = data.company;
            if (data.deadline) {
                document.getElementById('meta-deadline').textContent = data.deadline;
                document.getElementById('meta-deadline-wrapper').classList.remove('d-none');
            }

            // ৩. ছবি
            const newsImageContainer = document.getElementById('news-image-container');
            if (data.imageUrl && data.imageUrl.trim() !== "") {
                document.getElementById('news-image').src = data.imageUrl;
                newsImageContainer.classList.remove('d-none');
            } else {
                newsImageContainer.classList.add('d-none');
            }

            // ৪. টেবিল ডাটা
            document.getElementById('tbl-company').textContent = data.company || '-';
            document.getElementById('tbl-job-title').textContent = data.title || '-';
            document.getElementById('tbl-vacancy').textContent = data.vacancy || '-';
            document.getElementById('tbl-education').textContent = data.education || '-';
            document.getElementById('tbl-experience').textContent = data.experience || 'প্রযোজ্য নয়';
            document.getElementById('tbl-age').textContent = data.ageLimit || '১৮-৩২ বছর';
            document.getElementById('tbl-salary').textContent = data.salary || '-';
            document.getElementById('tbl-job-type').textContent = data.jobType || '-';
            document.getElementById('tbl-location').textContent = data.location || '-';

            // ৫. বিবরণ
            if (data.description) {
                document.getElementById('job-desc-text').textContent = data.description;
                document.getElementById('job-desc-section').classList.remove('d-none');
            }

            // ৬. বাটন
            const btnApplyOnline = document.getElementById('btn-apply-online');
            const btnCircularPdf = document.getElementById('btn-circular-pdf');

            if (data.applyLink) {
                btnApplyOnline.href = data.applyLink;
                btnApplyOnline.classList.remove('d-none');
            }
            if (data.sourceLink) {
                btnCircularPdf.href = data.sourceLink;
                btnCircularPdf.textContent = "অফিসিয়াল ওয়েবসাইট";
                btnCircularPdf.classList.remove('d-none');
            }

            // কনটেন্ট শো করা
            document.getElementById('job-details-wrapper').classList.remove('d-none');
            loadingSpinner.classList.add('d-none');
            newsDetailsContainer.classList.remove('d-none');

            // সোশ্যাল শেয়ার ও রিলেটেড নিউজ লোড
            setupSocialSharing(data.title);
            loadRelatedPosts(category, postId);

        } else {
            showError();
        }
    } catch (error) {
        console.error("Error loading details:", error);
        showError();
    }
}

// সম্পর্কিত পোস্ট লোড করার ফাংশন
async function loadRelatedPosts(category, currentPostId) {
    const container = document.getElementById('related-posts-container');
    if (!container) return;

    try {
        const q = query(
            collection(db, "posts"),
            where("category", "==", category),
            limit(4)
        );

        const querySnapshot = await getDocs(q);
        let html = '';

        querySnapshot.forEach((docSnap) => {
            if (docSnap.id !== currentPostId) {
                const item = docSnap.data();
                const imageSrc = item.imageUrl || 'https://via.placeholder.com/300x180';

                html += `
                    <div class="col-md-6">
                        <div class="card h-100 shadow-sm border-0">
                            <div class="row g-0 align-items-center">
                                <div class="col-4">
                                    <img src="${imageSrc}" class="img-fluid rounded-start h-100 object-fit-cover" style="min-height: 90px;" alt="${item.title}">
                                </div>
                                <div class="col-8">
                                    <div class="card-body p-2">
                                        <h6 class="card-title fw-bold text-dark small mb-1 text-truncate">${item.title}</h6>
                                        <p class="card-text text-muted extra-small mb-1"><i class="far fa-building me-1"></i>${item.company || 'ডেস্ক'}</p>
                                        <a href="single.html?id=${docSnap.id}" class="btn btn-sm btn-link text-danger p-0 fw-bold small text-decoration-none">বিস্তারিত পড়ুন &raquo;</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
        });

        container.innerHTML = html || '<p class="text-muted small">কোনো সম্পর্কিত খবর পাওয়া যায়নি।</p>';
    } catch (err) {
        console.error("Related posts error:", err);
    }
}

function showError() {
    loadingSpinner.classList.add('d-none');
    newsError.classList.remove('d-none');
}

function setupSocialSharing(postTitle) {
    const currentUrl = encodeURIComponent(window.location.href);
    const titleText = encodeURIComponent(postTitle || 'বাংলা নিউজ ২৪');

    const fbBtn = document.getElementById('share-facebook');
    const waBtn = document.getElementById('share-whatsapp');
    const twBtn = document.getElementById('share-twitter');
    const copyBtn = document.getElementById('share-copy');

    if (fbBtn) fbBtn.href = `https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`;
    if (waBtn) waBtn.href = `https://api.whatsapp.com/send?text=${titleText}%20${currentUrl}`;
    if (twBtn) twBtn.href = `https://twitter.com/intent/tweet?text=${titleText}&url=${currentUrl}`;

    if (copyBtn) {
        copyBtn.onclick = function() {
            navigator.clipboard.writeText(window.location.href).then(() => {
                alert('পোস্টের লিঙ্ক কপি করা হয়েছে!');
            });
        };
    }
}

document.addEventListener('DOMContentLoaded', loadSingleDetails);

// ডায়নামিক কপিরাইট বছর সেট
const yearElement = document.getElementById('current-year');
if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}