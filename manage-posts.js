import { checkAdminAuth, logoutAdmin } from './auth.js';
import { db } from './firebase-config.js';
import { collection, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// ১. সিকিউরিটি চেক
checkAdminAuth();

// ২. লগআউট
const logoutBtn = document.getElementById('btn-logout');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        logoutAdmin();
    });
}

const tableBody = document.getElementById('posts-table-body');
const manageAlert = document.getElementById('manage-alert');

// ৩. পোস্ট তালিকা ফায়ারস্টোর থেকে লোড করা
async function fetchAllPosts() {
    try {
        const querySnapshot = await getDocs(collection(db, "posts"));
        
        if (querySnapshot.empty) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center py-4 text-muted">কোনো পোস্ট পাওয়া যায়নি।</td>
                </tr>`;
            return;
        }

        let htmlContent = '';
        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const id = docSnap.id;

            htmlContent += `
                <tr>
                    <td>
                        <img src="${data.imageUrl || 'https://placehold.co/80x50'}" alt="Thumb" class="rounded" style="width: 60px; height: 40px; object-fit: cover;">
                    </td>
                    <td class="fw-bold">${data.title}</td>
                    <td><span class="badge bg-secondary">${data.category}</span></td>
                    <td>${data.isBreaking ? '<span class="badge bg-danger">ব্রেকিং</span>' : '<span class="badge bg-light text-dark">সাধারণ</span>'}</td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${id}">
                            <i class="fas fa-trash-alt me-1"></i> মুছে ফেলুন
                        </button>
                    </td>
                </tr>
            `;
        });

        tableBody.innerHTML = htmlContent;

        // ডিলিট বোতামে ক্লিক ইভেন্ট দেওয়া
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const docId = e.currentTarget.getAttribute('data-id');
                deletePost(docId);
            });
        });

    } catch (error) {
        console.error("Fetch Posts Error:", error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-4 text-danger">ডাটা লোড করতে সমস্যা হয়েছে।</td>
            </tr>`;
    }
}

// ৪. পোস্ট ডিলিট ফাংশন
async function deletePost(docId) {
    if (confirm("আপনি কি নিশ্চিত যে এই পোস্টটি মুছে ফেলতে চান?")) {
        try {
            await deleteDoc(doc(db, "posts", docId));
            
            manageAlert.className = "alert alert-success small mb-3";
            manageAlert.textContent = "পোস্টটি সফলভাবে মুছে ফেলা হয়েছে!";
            manageAlert.classList.remove('d-none');

            // টেবিল রিফ্রেশ করা
            fetchAllPosts();

        } catch (error) {
            console.error("Delete Post Error:", error);
            manageAlert.className = "alert alert-danger small mb-3";
            manageAlert.textContent = "পোস্টটি ডিলিট করতে সমস্যা হয়েছে।";
            manageAlert.classList.remove('d-none');
        }
    }
}

// পেজ লোড হলে তালিকা আনবে
document.addEventListener('DOMContentLoaded', fetchAllPosts);