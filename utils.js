/* ==========================================================
   UTILITY & HELPER FUNCTIONS
   ========================================================== */

// ১. বাংলা সংখ্যার কনভার্টার
function convertToBanglaDigit(number) {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return number.toString().replace(/\d/g, (digit) => banglaDigits[digit]);
}

// ২. বাংলা তারিখ ফরম্যাট করা
function getBanglaFormattedDate() {
    const days = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    const months = [
        'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
        'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];

    const now = new Date();
    const dayName = days[now.getDay()];
    const dateNum = convertToBanglaDigit(now.getDate());
    const monthName = months[now.getMonth()];
    const yearNum = convertToBanglaDigit(now.getFullYear());

    return `${dayName}, ${dateNum} ${monthName} ${yearNum}`;
}

// ৩. পৃষ্ঠা লোড হলে তারিখ সেট করা এবং অ্যাক্টিভ মেনু হাইলাইট করা
document.addEventListener('DOMContentLoaded', () => {
    // তারিখ আপডেট
    const liveDateEl = document.getElementById('live-date');
    if (liveDateEl) {
        liveDateEl.textContent = getBanglaFormattedDate();
    }

    // বর্তমানে যে পেজে আছে তার সাথে মেনুর লিংক মিলিয়ে Active ক্লাস সেট করা
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link, .dropdown-item');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath) {
            link.classList.add('active');
            // ড্রপডাউনের উপাদান হলে প্যারেন্ট ড্রপডাউনকেও Active রাখা
            const parentDropdown = link.closest('.dropdown');
            if (parentDropdown) {
                const toggleBtn = parentDropdown.querySelector('.dropdown-toggle');
                if (toggleBtn) toggleBtn.classList.add('active');
            }
        }
    });
});