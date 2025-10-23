// Sample menu data with flavors and images
const menuData = [
  { 
    id: 1, 
    name: "Cheeseburger", 
    price: 120,
    flavors: ["Regular", "Double", "Bacon", "Spicy"],
    image: "depositphotos_15890699-stock-photo-big-hamburger.jpg"
  },
  { 
    id: 2, 
    name: "Fries", 
    price: 50,
    flavors: ["Regular", "Medium", "Large"],
    image: "Medium-Fries-Mcdo.jpg"
  },
  { 
    id: 3, 
    name: "Soda", 
    price: 30,
    flavors: ["Coke", "Sprite", "Royal", "Iced Tea"],
    image: "DC_202402_0521_MediumCoke_ContourGlassv1_1564x1564_product-header-mobile.avif"
  },
  { 
    id: 4, 
    name: "Fried Chicken", 
    price: 150,
    flavors: ["Original", "Spicy", "Crispy"],
    image: "1pc.-Chicken-Mcdo-Solo.jpg"
  },
  { 
    id: 5, 
    name: "Spaghetti", 
    price: 100,
    flavors: ["Classic", "Sweet Style", "Spicy", "Extra Cheese"],
    image: "Mcspaghetti-Solo.webp"
  }
];

const menuDiv = document.getElementById("menu");
const cartList = document.getElementById("cart");
const totalDisplay = document.getElementById("total");
const placeOrderBtn = document.getElementById("placeOrderBtn");
const orderSection = document.getElementById("order-section");
const orderStatus = document.getElementById("order-status");
const trackBtn = document.getElementById("trackBtn");

let cart = [];
let orderPlaced = false;

// Display menu
function loadMenu() {
  menuData.forEach(item => {
    const div = document.createElement("div");
    div.className = "menu-item";

    // Create flavor options
    const flavorOptions = item.flavors
      .map(flavor => `<option value="${flavor}">${flavor}</option>`)
      .join("");

    div.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="menu-img">
      <h3>${item.name}</h3>
      <p>Price: ₱${item.price.toFixed(2)}</p>
      <label for="flavor-${item.id}">Choose Flavor:</label>
      <select id="flavor-${item.id}">
        ${flavorOptions}
      </select>

      <label for="qty-${item.id}">Quantity:</label>
      <input type="number" id="qty-${item.id}" value="1" min="1" class="qty-input">

      <button onclick="addToCart(${item.id})">Add to Cart</button>
    `;
    menuDiv.appendChild(div);
  });
}

// Add item to cart
function addToCart(id) {
  const item = menuData.find(m => m.id === id);
  const flavorSelect = document.getElementById(`flavor-${id}`);
  const selectedFlavor = flavorSelect.value;
  const qtyInput = document.getElementById(`qty-${id}`);
  const quantity = parseInt(qtyInput.value) || 1;

  // Check if same item with same flavor already exists
  const existing = cart.find(c => c.id === id && c.flavor === selectedFlavor);
  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({ ...item, qty: quantity, flavor: selectedFlavor });
  }
  updateCart();
}

// Update cart display
function updateCart() {
  cartList.innerHTML = "";
  let total = 0;

  cart.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.name} (${item.flavor}) x${item.qty} — ₱${(item.price * item.qty).toFixed(2)}`;
    cartList.appendChild(li);
    total += item.price * item.qty;
  });

  totalDisplay.textContent = `Total: ₱${total.toFixed(2)}`;
}

// Track order status
trackBtn.addEventListener("click", () => {
  if (!orderPlaced) {
    alert("No order to track.");
    return;
  }

  const statuses = ["Pending", "Preparing", "Out for Delivery", "Delivered"];
  let currentIndex = 0;

  const interval = setInterval(() => {
    if (currentIndex < statuses.length) {
      orderStatus.innerHTML = `Order Status: <strong>${statuses[currentIndex]}</strong>`;
      currentIndex++;
    } else {
      clearInterval(interval);
    }
  }, 2000);
});

// Place order
placeOrderBtn.addEventListener("click", async () => {
  if (cart.length === 0) {
    alert("Cart is empty!");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cart })
    });

    const data = await response.json();

    if (response.ok) {
      alert(`✅ ${data.message}\nYour Order ID: ${data.orderId}`);
      orderPlaced = true;
      orderSection.classList.remove("hidden");
      cart = [];
      updateCart();
    } else {
      alert("❌ Failed to place order: " + data.message);
    }
  } catch (err) {
    console.error(err);
    alert("⚠️ Error connecting to server. Is it running?");
  }
});

loadMenu();
// Show or hide card details depending on payment method
const paymentOptions = document.getElementsByName("payment");
const cardDetails = document.getElementById("card-details");

paymentOptions.forEach(option => {
  option.addEventListener("change", () => {
    if (option.value === "card" && option.checked) {
      cardDetails.classList.remove("hidden");
    } else if (option.value === "cash" && option.checked) {
      cardDetails.classList.add("hidden");
    }
  });
});
placeOrderBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("🛒 Cart is empty!");
    return;
  }

  // Get selected payment method
  const selectedPayment = document.querySelector('input[name="payment"]:checked').value;

  if (selectedPayment === "card") {
    // Validate card inputs
    const cardNumber = document.getElementById("cardNumber").value.trim();
    const expiryDate = document.getElementById("expiryDate").value;
    const cvv = document.getElementById("cvv").value.trim();

    if (cardNumber.length !== 16 || !/^\d{16}$/.test(cardNumber)) {
      alert("⚠️ Please enter a valid 16-digit card number.");
      return;
    }
    if (!expiryDate) {
      alert("⚠️ Please select your card's expiry date.");
      return;
    }
    if (cvv.length !== 3 || !/^\d{3}$/.test(cvv)) {
      alert("⚠️ Please enter a valid 3-digit CVV.");
      return;
    }
  }

  // If validation passes or payment is cash
  alert(`✅ Order placed successfully using ${selectedPayment === "cash" ? "Cash on Delivery" : "Card Payment"}!`);

  orderSection.classList.remove("hidden");
  cart = [];
  updateCart();

  // Optionally reset payment form
  document.getElementById("cardNumber").value = "";
  document.getElementById("expiryDate").value = "";
  document.getElementById("cvv").value = "";
  cardDetails.classList.add("hidden");
  document.querySelector('input[name="payment"][value="cash"]').checked = true;
});
