import { db } from './firebase-config.js';
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const jobForm = document.getElementById('job-post-form');
const jobListTable = document.getElementById('job-list-table');

// ImgBB API-তে গ্যালারির ছবি আপলোড করার হেল্পার ফাংশন
async function uploadImageToImgBB(file) {
    const apiKey = "2f0f5ccc79557e70b1bed84c13148b6b"; // আপনার ImgBB API Key এখানে দিন
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData
    });

    const data = await response.json();
    if (data.success) {
        return data.data.url; // ছবি আপলোড শেষে প্রাপ্ত সরাসরি URL
    } else {
        throw new Error("ImgBB Upload Failed");
    }
}

// ১. নতুন পোস্ট সাবমিট লজিক
if (jobForm) {
    jobForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btnSubmit = document.getElementById('btn-submit');
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>আপলোড ও সেভ হচ্ছে...';

        try {
            let finalImageUrl = "";
            const imageFileInput = document.getElementById('imageFile');

            // গ্যালারি থেকে ছবি সিলেক্ট করা থাকলে ImgBB-তে আপলোড হবে
            if (imageFileInput && imageFileInput.files.length > 0) {
                finalImageUrl = await uploadImageToImgBB(imageFileInput.files[0]);
            }

            const isFeaturedCheckbox = document.getElementById('isFeatured');

            const newJobData = {
                title: document.getElementById('title').value.trim(),
                categoryName: document.getElementById('categoryName').value,
                company: document.getElementById('company').value.trim(),
                publishedDate: document.getElementById('publishedDate').value.trim(),
                updatedDate: document.getElementById('updatedDate').value.trim(),
                deadline: document.getElementById('deadline').value.trim(),
                vacancy: document.getElementById('vacancy').value.trim(),
                salary: document.getElementById('salary').value.trim(),
                jobType: document.getElementById('jobType').value.trim(),
                location: document.getElementById('location').value.trim(),
                education: document.getElementById('education').value.trim(),
                experience: document.getElementById('experience').value.trim(),
                imageUrl: finalImageUrl, // ImgBB এর ছবি লিংক
                isFeatured: isFeaturedCheckbox ? isFeaturedCheckbox.checked : false, // প্রধান খবর চেক-স্ট্যাটাস
                description: document.getElementById('description').value.trim(),
                responsibilities: document.getElementById('responsibilities').value.trim(),
                requirements: document.getElementById('requirements').value.trim(),
                benefits: document.getElementById('benefits').value.trim(),
                applicationProcess: document.getElementById('applicationProcess').value.trim(),
                applyLink: document.getElementById('applyLink').value.trim(),
                sourceLink: document.getElementById('sourceLink').value.trim(),
                isJob: true,
                createdAt: serverTimestamp()
            };

            await addDoc(collection(db, "posts"), newJobData);
            alert("চাকরির খবর সফলভাবে পোস্ট হয়েছে!");
            jobForm.reset();
            loadAdminJobList();

        } catch (error) {
            console.error("Post Error: ", error);
            alert("পোস্ট করতে ব্যর্থ হয়েছে! ImgBB Key অথবা কানেকশন চেক করুন।");
        } finally {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = '<i class="fas fa-paper-plane me-2"></i>পাবলিশ করুন';
        }
    });
}

// ২. ডাটাবেজ থেকে সব জবের লিস্ট আনবে ও ডিলিট বাটন শো করবে
async function loadAdminJobList() {
    if (!jobListTable) return;

    try {
        const postsRef = collection(db, "posts");
        const q = query(postsRef, orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            jobListTable.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">কোনো চাকরির পোস্ট পাওয়া যায়নি।</td></tr>';
            return;
        }

        let tableRows = '';
        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const id = docSnap.id;

            tableRows += `
                <tr>
                    <td class="fw-bold">${data.title || 'শিরোনাম নেই'}</td>
                    <td>${data.company || '-'}</td>
                    <td><span class="badge bg-info text-dark">${data.categoryName || 'চাকরি'}</span></td>
                    <td class="text-end">
                        <button class="btn btn-sm btn-danger delete-btn" data-id="${id}">
                            <i class="fas fa-trash me-1"></i>ডিলিট
                        </button>
                    </td>
                </tr>
            `;
        });

        jobListTable.innerHTML = tableRows;

        // ডিলিট বাটনে ক্লিক ইভেন্ট অ্যাড করা
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const docId = e.target.closest('.delete-btn').getAttribute('data-id');
                if (confirm("আপনি কি নিশ্চিত যে এই পোস্টটি ডিলিট করতে চান?")) {
                    await deleteJobPost(docId);
                }
            });
        });

    } catch (error) {
        console.error("Fetch Admin List Error:", error);
    }
}

// ৩. পোস্ট ডিলিট করার ফাংশন
async function deleteJobPost(id) {
    try {
        await deleteDoc(doc(db, "posts", id));
        alert("পোস্ট ডিলিট করা হয়েছে!");
        loadAdminJobList();
    } catch (error) {
        console.error("Delete Error:", error);
        alert("ডিলিট করতে সমস্যা হয়েছে!");
    }
}

document.addEventListener('DOMContentLoaded', loadAdminJobList);
