import { loginAdmin, checkAdminAuth } from './auth.js';

// পেজ লোড হলে সিকিউরিটি চেক
checkAdminAuth();

const loginForm = document.getElementById('admin-login-form');
const loginAlert = document.getElementById('login-alert');
const btnText = document.getElementById('btn-text');
const btnSpinner = document.getElementById('btn-spinner');
const btnLogin = document.getElementById('btn-login');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        loginAlert.classList.add('d-none');
        btnLogin.disabled = true;
        btnText.textContent = "যাচাই করা হচ্ছে...";
        btnSpinner.classList.remove('d-none');

        const result = await loginAdmin(email, password);

        if (result.success) {
            window.location.href = 'dashboard.html';
        } else {
            loginAlert.textContent = "লগইন ব্যর্থ হয়েছে! সঠিক ইমেইল এবং পাসওয়ার্ড প্রদান করুন।";
            loginAlert.classList.remove('d-none');
            
            btnLogin.disabled = false;
            btnText.textContent = "লগইন করুন";
            btnSpinner.classList.add('d-none');
        }
    });
}