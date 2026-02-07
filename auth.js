import { auth } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Match these to your HTML IDs
const userDisplay = document.getElementById('user-display');
const logoutBtn = document.getElementById('logout-btn');

// Observe user state (Login/Logout)
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in - show their email (or just the part before the @)
        if(userDisplay) userDisplay.innerText = user.email.split('@')[0].toUpperCase();
        if(logoutBtn) logoutBtn.style.display = "inline-block";
    } else {
        // User is signed out
        if(userDisplay) userDisplay.innerText = "Guest";
        if(logoutBtn) logoutBtn.style.display = "none";
    }
});

// Logout function - made global so the button can see it
window.logout = () => {
    signOut(auth).then(() => {
        alert("Logged out successfully");
        window.location.href = "index.html";
    }).catch((error) => {
        console.error("Logout Error:", error);
    });
};