const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const header = document.querySelector(".header");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartPanel = document.getElementById("cartPanel");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const checkoutBtn = document.getElementById("checkoutBtn");
const modalBackdrop = document.getElementById("modalBackdrop");
const productModal = document.getElementById("productModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalTitle = document.getElementById("modalTitle");
const modalCategory = document.getElementById("modalCategory");
const modalDescription = document.getElementById("modalDescription");
const modalPrice = document.getElementById("modalPrice");
const modalAddBtn = document.getElementById("modalAddBtn");
const body = document.body;

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

window.addEventListener("scroll", () => {
  if (window.scrollY > 12) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
});

document.querySelectorAll(".nav-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

const filterButtons = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".card");
const toast = document.getElementById("cartToast");

const products = {};
document.querySelectorAll(".add-cart").forEach((btn) => {
  const item = {
    name: btn.dataset.name,
    price: Number(btn.dataset.price)
  };
  products[item.name] = item;
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;
    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.style.display = match ? "block" : "none";
    });
  });
});

const cart = new Map();

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function openCart() {
  cartPanel.classList.add("open");
  modalBackdrop.classList.add("show");
}

function closeCart() {
  cartPanel.classList.remove("open");
  if (!productModal.classList.contains("open")) {
    modalBackdrop.classList.remove("show");
  }
}

function renderCart() {
  cartItems.innerHTML = "";
  let total = 0;
  let count = 0;

  if (cart.size === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cart.forEach((value, key) => {
      total += value.price * value.qty;
      count += value.qty;

      const item = document.createElement("article");
      item.className = "cart-item";
      item.innerHTML = `
        <div class="cart-item-head">
          <strong>${key}</strong>
          <span>$${value.price * value.qty}</span>
        </div>
        <small>$${value.price} each</small>
        <div class="qty-controls">
          <button class="qty-btn" data-action="dec" data-name="${key}">-</button>
          <span>${value.qty}</span>
          <button class="qty-btn" data-action="inc" data-name="${key}">+</button>
          <button class="qty-btn" data-action="remove" data-name="${key}">x</button>
        </div>
      `;
      cartItems.appendChild(item);
    });
  }

  cartTotal.textContent = `$${total}`;
  cartCount.textContent = String(count);
}

function addToCart(name, price) {
  const existing = cart.get(name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.set(name, { price, qty: 1 });
  }
  renderCart();
  showToast(`${name} added to cart`);
}

document.querySelectorAll(".add-cart").forEach((btn) => {
  btn.addEventListener("click", () => {
    addToCart(btn.dataset.name, Number(btn.dataset.price));
  });
});

cartItems.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }
  const name = target.dataset.name;
  const action = target.dataset.action;
  if (!name || !action || !cart.has(name)) {
    return;
  }
  const item = cart.get(name);
  if (!item) {
    return;
  }
  if (action === "inc") {
    item.qty += 1;
  } else if (action === "dec") {
    item.qty -= 1;
    if (item.qty <= 0) {
      cart.delete(name);
    }
  } else if (action === "remove") {
    cart.delete(name);
  }
  renderCart();
});

openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
checkoutBtn.addEventListener("click", () => {
  if (cart.size === 0) {
    showToast("Your cart is empty");
    return;
  }
  showToast("Checkout coming soon");
});

function openProductModal(data) {
  modalTitle.textContent = data.name;
  modalCategory.textContent = data.category;
  modalDescription.textContent = data.description;
  modalPrice.textContent = `$${data.price}`;
  modalAddBtn.dataset.name = data.name;
  modalAddBtn.dataset.price = String(data.price);
  productModal.classList.add("open");
  modalBackdrop.classList.add("show");
}

function closeProductModal() {
  productModal.classList.remove("open");
  if (!cartPanel.classList.contains("open")) {
    modalBackdrop.classList.remove("show");
  }
}

document.querySelectorAll(".quick-view").forEach((btn) => {
  btn.addEventListener("click", () => {
    openProductModal({
      name: btn.dataset.name || "",
      category: btn.dataset.category || "",
      description: btn.dataset.description || "",
      price: Number(btn.dataset.price || 0)
    });
  });
});

modalAddBtn.addEventListener("click", () => {
  const name = modalAddBtn.dataset.name;
  const price = Number(modalAddBtn.dataset.price || 0);
  if (!name || !products[name]) {
    return;
  }
  addToCart(name, price);
  closeProductModal();
});

closeModalBtn.addEventListener("click", closeProductModal);
modalBackdrop.addEventListener("click", () => {
  closeProductModal();
  closeCart();
});

function applyTheme(theme) {
  if (theme === "light") {
    body.classList.add("light");
    themeIcon.innerHTML = "&#9728;";
    themeLabel.textContent = "Dark";
  } else {
    body.classList.remove("light");
    themeIcon.innerHTML = "&#9790;";
    themeLabel.textContent = "Light";
  }
}

const savedTheme = localStorage.getItem("lumine-theme") || "dark";
applyTheme(savedTheme);
themeToggle.addEventListener("click", () => {
  const next = body.classList.contains("light") ? "dark" : "light";
  localStorage.setItem("lumine-theme", next);
  applyTheme(next);
});

const reviews = [
  {
    text: "Rose Eclipse is soft and long-lasting. I get compliments every day.",
    name: "Sofia Bennett",
    role: "Fashion Stylist"
  },
  {
    text: "Velvet Cedar gives me a confident, elegant vibe for evening events.",
    name: "Daniel Moore",
    role: "Creative Director"
  },
  {
    text: "Golden Dusk has the perfect amber warmth and beautiful dry-down.",
    name: "Amira Khan",
    role: "Beauty Content Creator"
  }
];

let reviewIndex = 0;
let isReviewAnimating = false;
const reviewCard = document.getElementById("reviewCard");
const reviewText = document.querySelector(".review-text");
const reviewName = document.querySelector(".review-name");
const reviewRole = document.querySelector(".review-role");

function renderReview(index) {
  reviewText.textContent = `"${reviews[index].text}"`;
  reviewName.textContent = reviews[index].name;
  reviewRole.textContent = reviews[index].role;
}

function changeReview(nextIndex) {
  if (isReviewAnimating || !reviewCard) {
    return;
  }
  isReviewAnimating = true;
  reviewCard.classList.add("is-switching");

  setTimeout(() => {
    reviewIndex = nextIndex;
    renderReview(reviewIndex);
    reviewCard.classList.remove("is-switching");
    isReviewAnimating = false;
  }, 180);
}

document.getElementById("prevReview").addEventListener("click", () => {
  const nextIndex = (reviewIndex - 1 + reviews.length) % reviews.length;
  changeReview(nextIndex);
});

document.getElementById("nextReview").addEventListener("click", () => {
  const nextIndex = (reviewIndex + 1) % reviews.length;
  changeReview(nextIndex);
});

renderReview(reviewIndex);

const form = document.getElementById("newsletterForm");
const message = document.getElementById("formMessage");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  if (!email.includes("@") || !email.includes(".")) {
    message.textContent = "Please enter a valid email address.";
    return;
  }
  message.textContent = "Thanks for subscribing. Your welcome offer is on its way!";
  form.reset();
});

const counters = document.querySelectorAll(".counter");
let countersStarted = false;

function animateCounter(counter) {
  const target = Number(counter.dataset.target || 0);
  const suffix = counter.dataset.suffix || "";
  const duration = 1100;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.floor(progress * target);
    counter.textContent = `${value}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      counter.textContent = `${target}${suffix}`;
    }
  }

  requestAnimationFrame(step);
}

const heroStats = document.querySelector(".hero-stats");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !countersStarted) {
        counters.forEach((counter) => animateCounter(counter));
        countersStarted = true;
      }
    });
  },
  { threshold: 0.45 }
);

if (heroStats) {
  counterObserver.observe(heroStats);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
renderCart();
