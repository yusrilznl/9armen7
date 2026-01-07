let selectedSize = null;

document.addEventListener("DOMContentLoaded", function () {

// pilih size
const sizeButtons = document.querySelectorAll(".size-btn");
  if (sizeButtons.length) {
    sizeButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        sizeButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedSize = btn.dataset.size;
        const warn = document.querySelector(".size-warning");
        if (warn) warn.style.display = "none";
      });
    });
  }


  // Hamburger menu toggle
  const hamburgerMenu = document.getElementById("hamburger-menu");
  const navbarNav = document.querySelector(".navbar-nav");

  hamburgerMenu.addEventListener("click", (e) => {
    e.preventDefault();
    navbarNav.classList.toggle("active");
  });

  const hamburger = document.querySelector('#hamburger-menu');

  document.addEventListener('click', function (e) {
    if (!hamburger.contains(e.target) && !navbarNav.contains(e.target)) {
      navbarNav.classList.remove('active');
    }
  })
});

// =========================
// Universal helpers
// =========================
const formatIDR = (n) => {
  if (isNaN(n)) return n;
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const parsePriceString = (s) => {
  // s like "IDR 250.000" or "250000"
  if (!s) return 0;
  const digits = s.toString().replace(/[^\d]/g, "");
  return parseInt(digits || "0", 10);
};

// =========================
// CART SECTION
// =========================
let cart = JSON.parse(localStorage.getItem("cart_9armen7") || "[]");

function saveCart() {
  localStorage.setItem("cart_9armen7", JSON.stringify(cart));
  updateCartCount();

  document.dispatchEvent(new Event("cartUpdated"));
}

function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = cart.length;
}
updateCartCount();

// =========================
// PRODUCT CARD SLIDER
// =========================
// --------------------------
// Robust product slider JS
// --------------------------
document.addEventListener("DOMContentLoaded", () => {

  const productCards = document.querySelectorAll(".product-card");

  productCards.forEach(card => {
    const slider = card.querySelector(".product-slider");
    const sliderImages = slider.querySelector(".slider-images");
    const images = slider.querySelectorAll(".slider-images img");
    const prevBtn = slider.querySelector(".prev");
    const nextBtn = slider.querySelector(".next");
    const dotsContainer = slider.querySelector(".dots");

    let index = 0;

    // Tambahkan dots
    dotsContainer.innerHTML = "";
    images.forEach((_, i) => {
      const dot = document.createElement("span");
      dot.classList.add("dot");
      if (i === 0) dot.classList.add("active");
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll(".dot");

    function updateSlider(i) {
      // geser container slider
      sliderImages.style.transform = `translateX(-${i * 100}%)`;

      // update dots
      dots.forEach(d => d.classList.remove("active"));
      dots[i].classList.add("active");

      index = i;
    }

    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      index = (index + 1) % images.length;
      updateSlider(index);
    });

    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      index = (index - 1 + images.length) % images.length;
      updateSlider(index);
    });

    dots.forEach((dot, i) => {
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        updateSlider(i);
      });
    });
  });

});

// =========================
// POPUP (open from product-card click)
// HTML structure expected (from your snippet):
// #product-popup .popup-content .popup-images, .popup-prev, .popup-next, .popup-close
// =========================
const popup = document.getElementById("product-popup");
const popupImagesWrap = popup ? popup.querySelector(".popup-images") : null;
const popupPrev = popup ? popup.querySelector(".popup-prev") : null;
const popupNext = popup ? popup.querySelector(".popup-next") : null;
const popupClose = popup ? popup.querySelector(".popup-close") : null;
const popupTitle = popup ? document.getElementById("popup-title") : null;
const popupPrice = popup ? document.getElementById("popup-price") : null;
const popupDesc = popup ? document.getElementById("popup-description") : null;
const popupAddBtn = popup ? document.getElementById("popup-add-cart") : null;
const popupDots = popup ? popup.querySelector(".popup-dots") : null;

let popupIndex = 0;
let popupImgs = [];

// open popup when product-card clicked (but ignore clicks on add-to-cart and slider controls)
document.querySelectorAll(".product-card").forEach((card) => {
  card.addEventListener("click", (e) => {
    if (
      e.target.closest(".toggle-sizechart") ||
      e.target.closest(".sizechart-wrapper") ||
      e.target.closest(".size-chart") ||
      e.target.closest(".prev") ||
      e.target.closest(".next") ||
      e.target.closest(".dots")
    ) {
      return;
    }

    // get data from card
    const titleEl = card.querySelector(".product-card-title");
    const priceEl = card.querySelector(".product-card-price");
    const descEl = card.querySelector(".product-description");
    const imgs = Array.from(card.querySelectorAll(".slider-images img"));

    const name = titleEl ? titleEl.textContent.trim() : "Produk";
    const priceText = priceEl ? priceEl.textContent.trim() : "IDR 0";
    const desc = descEl ? descEl.textContent.trim() : "";

    // populate popup info
    if (popupTitle) popupTitle.textContent = name;
    if (popupPrice) popupPrice.textContent = priceText;
    if (popupDesc) popupDesc.textContent = desc;

    // populate popup images
    if (popupImagesWrap) {
      popupImagesWrap.innerHTML = "";
      popupImgs = imgs.map((img) => img.src);
      popupImgs.forEach((src, i) => {
        const im = document.createElement("img");
        im.src = src;
        im.style.display = i === 0 ? "block" : "none";
        im.dataset.index = i;
        popupImagesWrap.appendChild(im);
      });
    }

    // build popup dots
    if (popupDots) {
      popupDots.innerHTML = "";
      popupImgs.forEach((_, i) => {
        const d = document.createElement("span");
        d.className = i === 0 ? "dot active" : "dot";
        d.dataset.index = i;
        d.addEventListener("click", (ev) => {
          ev.stopPropagation();
          showPopupImg(parseInt(d.dataset.index, 10));
        });
        popupDots.appendChild(d);
      });
    }

    // attach data to popup add button
    if (popupAddBtn) {
      popupAddBtn.dataset.name = name;
      // store numeric price for add-to-cart
      popupAddBtn.dataset.price = parsePriceString(priceText);
      // store first image for cart thumbnail
      popupAddBtn.dataset.img = popupImgs[0] || "";
    }

    popupIndex = 0;
    showPopupImg(0);
    openPopupOverlay();
  });
});

function openPopupOverlay() {
  if (!popup) return;
  popup.classList.add("active");
  popup.setAttribute("aria-hidden", "false");
}

function closePopupOverlay() {
  if (!popup) return;
  popup.classList.remove("active");
  popup.setAttribute("aria-hidden", "true");
}

// show popup image by index
function showPopupImg(i) {
  if (!popupImagesWrap) return;
  const children = Array.from(popupImagesWrap.children);
  if (!children.length) return;
  popupIndex = (i + children.length) % children.length;
  children.forEach((c, idx) => {
    c.style.display = idx === popupIndex ? "block" : "none";
  });
  // update dots
  if (popupDots) {
    Array.from(popupDots.children).forEach((d, idx) => {
      d.classList.toggle("active", idx === popupIndex);
    });
  }
}

// popup prev/next
if (popupPrev) {
  popupPrev.addEventListener("click", (e) => {
    e.stopPropagation();
    showPopupImg(popupIndex - 1);
  });
}
if (popupNext) {
  popupNext.addEventListener("click", (e) => {
    e.stopPropagation();
    showPopupImg(popupIndex + 1);
  });
}

// close handlers: close button + click outside popup-content
if (popupClose) {
  popupClose.addEventListener("click", (e) => {
    e.stopPropagation();
    closePopupOverlay();
  });
}

// close when click overlay background (but not when clicking inside popup-content)
if (popup) {
  popup.addEventListener("click", (e) => {
    if (e.target === popup) closePopupOverlay();
  });
}

// =========================
// ADD TO CART (both card buttons and popup)
// =========================
function addToCartObject(obj) {
  // obj: { name, price (number), qty (default 1), img }
  const item = {
    name: obj.name,
    price: Number(obj.price) || 0,
    qty: obj.qty || 1,
    img: obj.img || "",
    size: obj.size || null,
  };
  cart.push(item);
  saveCart();
  // feedback
  try { alert(`${item.name} (Size ${item.size || "-"}) ditambahkan ke keranjang.`); } catch (e) {}
}

// card buttons (they already have data-name & data-price in your HTML)
// document.querySelectorAll(".product-card .add-to-cart").forEach((btn) => {
//   btn.addEventListener("click", (e) => {
//     e.stopPropagation();
//     const name = btn.dataset.name || btn.closest(".product-card")?.querySelector(".product-card-title")?.textContent?.trim();
//     const price = parsePriceString(btn.dataset.price || btn.dataset.price) || 0;
//     const imgEl = btn.closest(".product-card")?.querySelector(".slider-images img");
//     const img = imgEl ? imgEl.src : "";
//     addToCartObject({ name, price, qty: 1, img });
//   });
// });

// popup add-to-cart
if (popupAddBtn) {
  popupAddBtn.addEventListener("click", (e) => {

    // wajib pilih size
    if (!selectedSize) {
      document.querySelector(".size-warning").style.display = "block";
      return;
    }

    const name  = popupAddBtn.dataset.name || "Produk";
    const price = parseInt(popupAddBtn.dataset.price || "0", 10);
    const img   = popupAddBtn.dataset.img || "";

    addToCartObject({
      name,
      price,
      qty: 1,
      img,
      size: selectedSize,
    });

    selectedSize = null; // reset
    closePopupOverlay(); // tutup popup setelah add
  });
}

// =========================
// CART PAGE RENDER (if cart table exists on page)
// =========================
function renderCartPage() {
  const tbody = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!tbody || !totalEl) return;

  tbody.innerHTML = "";
  if (!cart.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">Keranjang Kosong</td></tr>';
    totalEl.textContent = "Total: IDR 0";
    return;
  }

  let total = 0;
  cart.forEach((item, idx) => {
    const subtotal = item.price * item.qty;
    total += subtotal;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        ${item.img ? `<img src="${item.img}" style="max-width:60px;border-radius:6px;margin-right:8px;vertical-align:middle;">` : ""}
        <div>
          <strong>${item.name}</strong>
          <div class="cart-size">Size: ${item.size || "-"}</div>
        </div>
      </td>
      <td>IDR ${formatIDR(item.price)}</td>
      <td><input class="qty-input" type="number" min="1" value="${item.qty}" data-index="${idx}"></td>
      <td>IDR ${formatIDR(subtotal)}</td>
      <td><button class="btn-remove" data-index="${idx}">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });

  totalEl.textContent = `Total: IDR ${formatIDR(total)}`;

  // attach remove handlers
  tbody.querySelectorAll(".btn-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.index);
      cart.splice(i, 1);
      saveCart();
      renderCartPage();
    });
  });

  // qty change
  tbody.querySelectorAll(".qty-input").forEach((input) => {
    input.addEventListener("input", () => {
      const i = Number(input.dataset.index);
      const val = Math.max(1, parseInt(input.value || "1", 10));
      cart[i].qty = val;
      saveCart();
      renderCartPage();
    });
  });

}

// initial render if on cart page
renderCartPage();

// =========================
// LISTENER AGAR CART PAGE UPDATE TANPA RELOAD
// =========================
document.addEventListener("cartUpdated", () => {
  cart = JSON.parse(localStorage.getItem("cart_9armen7") || "[]");
  renderCartPage();
});
 

// =========================
// WhatsApp checkout (if element exists)
// =========================
const waBtn = document.getElementById("whatsapp-checkout");
if (waBtn) {
  waBtn.addEventListener("click", (e) => {
    if (!cart.length) {
      alert("Keranjang kosong!");
      e.preventDefault();
      return;
    }
    let msg = "Halo kak, saya ingin memesan:%0A";
    cart.forEach((it) => {
      msg += `- ${it.name} ${it.size ? `(Size ${it.size})` : ""} x${it.qty} %0A`;
    });
    
    const waNumber = "6282225085691";
    const url = `https://wa.me/${waNumber}?text=${msg}`;
    window.open(url, "_blank");
  });
}


// search button
document.addEventListener("DOMContentLoaded", () => {

  const searchBtn = document.getElementById("searchBtn");
  const searchInput = document.getElementById("searchInput");
  const searchBox = document.querySelector(".search-box");

  // === Toggle search box ===
  searchBtn.addEventListener("click", (e) => {
    e.stopPropagation();

    // Jika input belum muncul → tampilkan
    if (!searchInput.classList.contains("show")) {
      searchInput.classList.add("show");
      searchInput.focus();
      return;
    }

    // Jika sudah muncul → klik ikon = lakukan pencarian
    doSearch();
  });

  // Klik luar → tutup
  document.addEventListener("click", (e) => {
    if (!searchBox.contains(e.target)) {
      searchInput.classList.remove("show");
    }
  });

  // Enter untuk pencarian
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      doSearch();
    }
  });

  // ========== FUNGSI SEARCH ==========
  function doSearch() {
    const keyword = searchInput.value.toLowerCase().trim();
    const products = document.querySelectorAll(".product-card");

    products.forEach((product) => {
      const title = product.querySelector(".product-card-title")
        .innerText.toLowerCase();
      const desc = product.querySelector(".product-description")
        .innerText.toLowerCase();

      if (title.includes(keyword) || desc.includes(keyword)) {
        product.style.display = "block";
      } else {
        product.style.display = "none";
      }
    });
  }

});


// === INFINITE RUNNING SLIDER ===
const track = document.querySelector(".running-track");

// Gandakan konten agar bisa scrolling panjang tanpa reset terlihat
track.innerHTML += track.innerHTML;

let position = 0;
const speed = 0.5;

function runSlider() {
  position -= speed;
  track.style.transform = `translateX(${position}px)`;

  if (Math.abs(position) >= track.scrollWidth / 2) {
    position = 0;
  }

  requestAnimationFrame(runSlider);
}

runSlider();

document.querySelectorAll(".toggle-sizechart").forEach(button => {
  button.addEventListener("click", function () {

    const wrapper = this.nextElementSibling;
    wrapper.style.display =
      wrapper.style.display === "block" ? "none" : "block";
  });
});

document.addEventListener("DOMContentLoaded", () => {

  const products = {
    zipper_jacket: {
      name: "Zipper Jacket",
      stock: { 1: 3, 2: 2, 3: 2 }
    },
    chore_jacket: {
      name: "Chore Jacket",
      stock: { 1: 2, 2: 1, 3: 3 }
    },
    double_waist_pants: {
      name: "Double Waist Pants",
      stock: { 1: 3, 2: 2, 3: 1 }
    }
  };

  if (localStorage.getItem("productStock")) {
    Object.assign(products, JSON.parse(localStorage.getItem("productStock")));
  }

  function saveStock() {
    localStorage.setItem("productStock", JSON.stringify(products));
  }

  const popup = document.getElementById("product-popup");
  const sizeButtons = popup.querySelectorAll(".size-btn");
  const addToCartBtn = popup.querySelector("#popup-add-cart");
  const sizeWarning = popup.querySelector(".size-warning");

  let selectedSize = null;
  let currentProductId = "zipper_jacket";

  function updateSizeStock() {
    if (!products[currentProductId]) return;

    sizeButtons.forEach(btn => {
      const size = btn.dataset.size;
      const stock = products[currentProductId].stock[size];

      btn.classList.remove("active");
      btn.disabled = false;
      btn.textContent = size;

      if (stock === 0) {
        btn.disabled = true;
        btn.textContent = `${size} (Habis)`;
        btn.style.opacity = "0.5";
        btn.style.cursor = "not-allowed";
      }
    });

    selectedSize = null;
  }

  sizeButtons.forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();

      const size = btn.dataset.size;
      if (products[currentProductId].stock[size] === 0) return;

      sizeButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      selectedSize = size;
      sizeWarning.style.display = "none";
    });
  });

  addToCartBtn.addEventListener("click", e => {
    e.stopPropagation();

    if (!selectedSize) {
      sizeWarning.style.display = "block";
      return;
    }

    products[currentProductId].stock[selectedSize]--;
    saveStock();

    alert(`Produk ditambahkan ke cart (Size ${selectedSize})`);
    updateSizeStock();
  });
});

document.addEventListener("DOMContentLoaded", () => {

  const slider = document.querySelector('.product-slider-running');
  const track  = document.querySelector('.running-track');

  if (!slider || !track) return;

  /* ===== DUPLICATE ITEM (loop mulus) ===== */
  track.innerHTML += track.innerHTML;

  let speed = 0.4;
  let isDragging = false;
  let startX;
  let scrollLeft;

  /* ===== AUTO RUN TANPA RESET ===== */
  function autoRun() {
    if (!isDragging) {
      slider.scrollLeft += speed;
    }

    if (slider.scrollLeft >= track.scrollWidth / 2) {
      slider.scrollLeft = 0;
    }

    requestAnimationFrame(autoRun);
  }
  autoRun();

  /* ===== DRAG DESKTOP ===== */
  slider.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.pageX;
    scrollLeft = slider.scrollLeft;
    slider.style.cursor = 'grabbing';
  });

  slider.addEventListener('mouseup', () => {
    isDragging = false;
    slider.style.cursor = 'grab';
  });

  slider.addEventListener('mouseleave', () => {
    isDragging = false;
    slider.style.cursor = 'grab';
  });

  slider.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const walk = (e.pageX - startX) * 1.5;
    slider.scrollLeft = scrollLeft - walk;
  });

});
