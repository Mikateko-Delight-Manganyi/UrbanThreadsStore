import { db, auth } from './firebase-config.js';
import { collection, getDocs, addDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const productContainer = document.getElementById('product-container');

// --- 1. THE PRODUCT LOADING LOGIC ---
window.filterProducts = async (category) => {
    try {
        console.log("Fetching from Firestore...");
        const querySnapshot = await getDocs(collection(db, "products"));
        productContainer.innerHTML = ""; 

        if (querySnapshot.empty) {
            console.warn("Firestore collection empty. Loading sample items.");
            showSampleItems(); 
            return;
        }

        querySnapshot.forEach((doc) => {
            const product = doc.data();
            // Filter logic
            if (category === 'All' || product.category === category) {
                renderProduct(doc.id, product);
            }
        });
    } catch (error) {
        console.error("FIREBASE ERROR:", error);
        // If Firebase fails (Rules/Permissions), we force the creativity here:
        showSampleItems(); 
    }
};

// --- 2. THE RENDER FUNCTION (The Creative Part) ---
function renderProduct(id, product) {
    // We use a high-quality placeholder if the link in Firestore is empty
    const img = product.imageURL || "https://images.unsplash.com/photo-1552066344-2464c973b062?q=80&w=800";
    
    productContainer.innerHTML += `
        <div class="product-card">
            <img src="${img}" class="product-image" style="width:100%; height:350px; object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=800'">
            <div class="product-info" style="padding:20px;">
                <span class="category-tag" style="color:#666; font-size:12px;">${product.category || 'New Arrival'}</span>
                <h3 style="font-family:'Oswald'; margin: 10px 0;">${product.name}</h3>
                <p class="price" style="color:#ff3e00; font-weight:bold; font-size:1.2rem;">$${Number(product.price).toFixed(2)}</p>
                <button class="add-btn" onclick="addToCart('${id}', '${product.name}', ${product.price})" 
                    style="width:100%; background:black; color:white; padding:10px; cursor:pointer; margin-top:10px;">
                    Add to Bag
                </button>
            </div>
        </div>`;
}

// --- 3. THE ADD TO CART LOGIC ---
window.addToCart = async (id, name, price) => {
    const user = auth.currentUser;
    if (!user) {
        alert("Please login to add items to your cart!");
        window.location.href = "login.html";
        return;
    }

    try {
        await addDoc(collection(db, `users/${user.uid}/cart`), {
            productId: id,
            name: name,
            price: Number(price),
            quantity: 1,
            dateAdded: new Date()
        });
        alert(`${name} added to cart!`);
    } catch (err) {
        console.error("Cart Error:", err);
        alert("Action failed. Check Firestore Rules!");
    }
};

// --- 4. FALLBACK ITEMS (Creativity Insurance) ---
function showSampleItems() {
    const samples = [
        { id: 's1', name: 'Premium Tee', price: 35.00, category: 'T-shirts', imageURL: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800' },
        { id: 's2', name: 'Cyber Hoodie', price: 85.00, category: 'Hoodies', imageURL: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800' }
    ];
    samples.forEach(s => renderProduct(s.id, s));
}

// --- 5. INITIALIZE ---
onAuthStateChanged(auth, (user) => {
    const userDisplay = document.getElementById('user-display');
    if (user) {
        userDisplay.innerText = user.email.split('@')[0];
    } else {
        userDisplay.innerText = "Guest";
    }
    window.filterProducts('All');
});