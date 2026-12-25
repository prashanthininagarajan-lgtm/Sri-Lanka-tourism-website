/* =========================================================
   script.js - Shared JavaScript for Serendib
   Uses plain, beginner-friendly JS + Bootstrap 5 Modal.
   Reads destination data directly from places.js.
   ========================================================= */

// Escape user-provided or dynamic text before inserting into HTML
function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Create a clean SVG travel-poster placeholder for places without a photo URL yet
function createPlaceholderSvg(place) {
  const palettes = {
    Beach:        { bg1: "#E4F0EE", bg2: "#C7DDD9", shape1: "#5B9A94", shape2: "#134E4A", ink: "#123C39" },
    Heritage:     { bg1: "#F3ECE0", bg2: "#E4D4BE", shape1: "#B68F5A", shape2: "#6F4D24", ink: "#473116" },
    "Hill Country": { bg1: "#E6EFE8", bg2: "#C9DCCD", shape1: "#4C7E5F", shape2: "#1E4632", ink: "#173626" },
    Nature:       { bg1: "#E8F0E5", bg2: "#CDDDC7", shape1: "#5A8550", shape2: "#264720", ink: "#1D3818" },
    Wildlife:     { bg1: "#F2ECE1", bg2: "#E1D4BD", shape1: "#9F7B43", shape2: "#54401E", ink: "#3E2F15" },
    Spiritual:    { bg1: "#F0EAE3", bg2: "#DFD3C5", shape1: "#A87C4F", shape2: "#5D3F22", ink: "#402B17" },
    City:         { bg1: "#EAECEF", bg2: "#D4DAE0", shape1: "#64748B", shape2: "#2A3644", ink: "#1F2933" },
    Adventure:    { bg1: "#E9EEEA", bg2: "#CBD8CF", shape1: "#4D735D", shape2: "#1C3B2B", ink: "#152D21" }
  };

  const p = palettes[place.category] || palettes.Nature;
  const safeName = escapeHtml(place.name);
  const safeRegion = escapeHtml(place.province + " Province");
  const safeCat = escapeHtml(place.category);

  // Choose a simple geometric horizon motif per category
  let motif = "";
  if (place.category === "Beach") {
    motif = `
      <circle cx="465" cy="145" r="42" fill="#FFFFFF" fill-opacity="0.55"/>
      <path d="M0 295 Q160 250 320 295 T640 295 L640 480 L0 480 Z" fill="${p.shape1}" fill-opacity="0.45"/>
      <path d="M0 340 Q160 300 320 340 T640 340 L640 480 L0 480 Z" fill="${p.shape2}" fill-opacity="0.72"/>
    `;
  } else if (place.category === "Heritage" || place.category === "Spiritual") {
    motif = `
      <circle cx="320" cy="245" r="105" fill="#FFFFFF" fill-opacity="0.42"/>
      <path d="M235 330 Q320 205 405 330 Z" fill="${p.shape1}" fill-opacity="0.65"/>
      <rect x="315" y="182" width="10" height="44" rx="2" fill="${p.shape2}"/>
      <path d="M0 330 L640 330 L640 480 L0 480 Z" fill="${p.shape2}" fill-opacity="0.78"/>
    `;
  } else if (place.category === "City") {
    motif = `
      <rect x="75" y="210" width="68" height="140" fill="${p.shape1}" fill-opacity="0.4"/>
      <rect x="165" y="175" width="84" height="175" fill="${p.shape1}" fill-opacity="0.58"/>
      <rect x="275" y="225" width="62" height="125" fill="${p.shape1}" fill-opacity="0.35"/>
      <rect x="360" y="155" width="90" height="195" fill="${p.shape1}" fill-opacity="0.52"/>
      <rect x="472" y="205" width="95" height="145" fill="${p.shape1}" fill-opacity="0.42"/>
      <rect x="0" y="330" width="640" height="150" fill="${p.shape2}" fill-opacity="0.76"/>
    `;
  } else {
    motif = `
      <circle cx="485" cy="140" r="38" fill="#FFFFFF" fill-opacity="0.5"/>
      <path d="M0 335 L155 215 L290 315 L445 190 L640 330 L640 480 L0 480 Z" fill="${p.shape1}" fill-opacity="0.55"/>
      <path d="M0 365 L195 265 L350 345 L515 245 L640 345 L640 480 L0 480 Z" fill="${p.shape2}" fill-opacity="0.78"/>
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480" role="img" aria-label="${safeName}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${p.bg1}"/>
          <stop offset="100%" stop-color="${p.bg2}"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#g)"/>
      ${motif}
      <text x="42" y="64" font-family="DM Sans, Arial, sans-serif" font-size="18" font-weight="500" fill="${p.ink}" opacity="0.72">${safeCat}</text>
      <text x="42" y="405" font-family="Georgia, serif" font-size="38" font-weight="500" fill="#FFFFFF">${safeName}</text>
      <text x="42" y="438" font-family="DM Sans, Arial, sans-serif" font-size="18" fill="#FFFFFF" fill-opacity="0.82">${safeRegion}</text>
    </svg>
  `.trim();

  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// Return real photo if available, otherwise return the SVG placeholder
function getPlaceImageSrc(place) {
  return place.image && place.image.trim() !== ""
    ? place.image
    : createPlaceholderSvg(place);
}

// Fallback helper attached to every <img> onerror attribute
function handleImageError(imgEl, placeId) {
  if (imgEl.dataset.fallbackApplied === "true") return;
  imgEl.dataset.fallbackApplied = "true";
  const place = places.find((item) => item.id === placeId);
  if (place) {
    imgEl.src = createPlaceholderSvg(place);
  }
}

// Build a single reusable destination card
function renderPlaceCard(place) {
  const imageSrc = getPlaceImageSrc(place);
  return `
    <div class="col-12 col-md-6 col-lg-4">
      <article class="place-card">
        <div class="place-media">
          <img
            src="${escapeHtml(imageSrc)}"
            alt="${escapeHtml(place.name)} in ${escapeHtml(place.district)}, ${escapeHtml(place.province)} Province"
            loading="lazy"
            referrerpolicy="no-referrer"
            onerror="handleImageError(this, '${escapeHtml(place.id)}')"
          >
        </div>
        <div class="place-body">
          <div class="meta-line">
            <span class="meta-accent">${escapeHtml(place.category)}</span>
            <span aria-hidden="true">&middot;</span>
            <span>${escapeHtml(place.district)}</span>
            <span aria-hidden="true">&middot;</span>
            <span>${escapeHtml(place.province)}</span>
          </div>
          <h3 class="place-title">${escapeHtml(place.name)}</h3>
          <p class="place-desc">${escapeHtml(place.description)}</p>
          <div class="place-footer">
            <span class="best-time-text">
              Best time: <strong>${escapeHtml(place.bestTime)}</strong>
            </span>
            <button
              type="button"
              class="btn btn-outline-stone btn-sm"
              data-place-id="${escapeHtml(place.id)}"
              onclick="openPlaceModal('${escapeHtml(place.id)}')"
            >
              View details
            </button>
          </div>
        </div>
      </article>
    </div>
  `;
}

// Open the shared Bootstrap "View details" modal
function openPlaceModal(placeId) {
  const place = places.find((item) => item.id === placeId);
  const modalEl = document.getElementById("placeDetailModal");
  if (!place || !modalEl || typeof bootstrap === "undefined") return;

  const imgEl = document.getElementById("modalPlaceImage");
  imgEl.dataset.fallbackApplied = "false";
  imgEl.src = getPlaceImageSrc(place);
  imgEl.alt = `${place.name} in ${place.province} Province`;
  imgEl.onerror = function () {
    handleImageError(imgEl, place.id);
  };

  document.getElementById("modalPlaceTitle").textContent = place.name;
  document.getElementById("modalPlaceCategory").textContent = place.category;
  document.getElementById("modalPlaceDistrict").textContent = place.district;
  document.getElementById("modalPlaceProvince").textContent = place.province + " Province";
  document.getElementById("modalPlaceBestTime").textContent = place.bestTime;
  document.getElementById("modalPlaceDescription").textContent = place.description;
  document.getElementById("modalPlaceDetails").textContent = place.details || "";

  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

// ---------------------------------------------------------
// Home Page Setup
// ---------------------------------------------------------
function initHomePage() {
  const featuredGrid = document.getElementById("featuredGrid");
  const provinceGrid = document.getElementById("provinceGrid");
  const totalCountEl = document.getElementById("totalPlacesCount");

  if (totalCountEl) {
    totalCountEl.textContent = String(places.length);
  }

  if (featuredGrid) {
    const featuredPlaces = places.filter((p) => p.featured).slice(0, 6);
    featuredGrid.innerHTML = featuredPlaces.map(renderPlaceCard).join("");
  }

  if (provinceGrid) {
    const provinceOrder = [
      { name: "Western", note: "Coastal capital, lagoons, and sunset beaches" },
      { name: "Central", note: "Ancient fortresses, tea hills, and sacred Kandy" },
      { name: "Southern", note: "Dutch ramparts, whale bays, and leopard plains" },
      { name: "Northern", note: "Tamil heritage, islands, and calm shallow seas" },
      { name: "Eastern", note: "Sunrise surf breaks, coral reefs, and cliff shrines" },
      { name: "North Western", note: "Wild villu lakes, rock citadels, and kitesurf bays" },
      { name: "North Central", note: "Royal ruins, giant stupas, and elephant gatherings" },
      { name: "Uva", note: "Misty railway viaducts, peaks, and waterfalls" },
      { name: "Sabaragamuwa", note: "Sacred peaks, rainforest canopies, and rivers" }
    ];

    provinceGrid.innerHTML = provinceOrder
      .map((item) => {
        const count = places.filter((p) => p.province === item.name).length;
        const url = "destinations.html?province=" + encodeURIComponent(item.name);
        return `
          <div class="col-12 col-sm-6 col-lg-4">
            <a href="${url}" class="province-tile">
              <div class="d-flex justify-content-between align-items-baseline gap-2 mb-1">
                <h3 class="province-tile-title mb-0">${escapeHtml(item.name)}</h3>
                <span class="text-muted small tabular-nums">${count} places</span>
              </div>
              <p class="text-secondary small mb-0">${escapeHtml(item.note)}</p>
            </a>
          </div>
        `;
      })
      .join("");
  }
}

// ---------------------------------------------------------
// Destinations Page Setup (Search + Province & Category Filters)
// ---------------------------------------------------------
function initDestinationsPage() {
  const grid = document.getElementById("destinationsGrid");
  if (!grid) return;

  const searchInput = document.getElementById("searchInput");
  const provinceSelect = document.getElementById("provinceFilter");
  const categorySelect = document.getElementById("categoryFilter");
  const resetBtn = document.getElementById("resetFiltersBtn");
  const countText = document.getElementById("resultsCount");
  const emptyState = document.getElementById("emptyState");

  // Fill province dropdown dynamically from places.js
  const uniqueProvinces = [...new Set(places.map((p) => p.province))];
  uniqueProvinces.forEach((province) => {
    const opt = document.createElement("option");
    opt.value = province;
    opt.textContent = province + " Province";
    provinceSelect.appendChild(opt);
  });

  // Fill category dropdown dynamically from places.js
  const uniqueCategories = [...new Set(places.map((p) => p.category))].sort();
  uniqueCategories.forEach((category) => {
    const opt = document.createElement("option");
    opt.value = category;
    opt.textContent = category;
    categorySelect.appendChild(opt);
  });

  // Pre-apply query parameters from links (e.g. ?province=Southern)
  const params = new URLSearchParams(window.location.search);
  const initialProvince = params.get("province");
  const initialCategory = params.get("category");
  if (initialProvince && uniqueProvinces.includes(initialProvince)) {
    provinceSelect.value = initialProvince;
  }
  if (initialCategory && uniqueCategories.includes(initialCategory)) {
    categorySelect.value = initialCategory;
  }

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedProvince = provinceSelect.value;
    const selectedCategory = categorySelect.value;

    const filtered = places.filter((place) => {
      const matchesSearch =
        query === "" ||
        place.name.toLowerCase().includes(query) ||
        place.district.toLowerCase().includes(query) ||
        place.description.toLowerCase().includes(query);
      const matchesProvince = selectedProvince === "" || place.province === selectedProvince;
      const matchesCategory = selectedCategory === "" || place.category === selectedCategory;
      return matchesSearch && matchesProvince && matchesCategory;
    });

    if (countText) {
      countText.textContent = `Showing ${filtered.length} of ${places.length} destinations`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      emptyState.classList.remove("d-none");
    } else {
      emptyState.classList.add("d-none");
      grid.innerHTML = filtered.map(renderPlaceCard).join("");
    }
  }

  searchInput.addEventListener("input", applyFilters);
  provinceSelect.addEventListener("change", applyFilters);
  categorySelect.addEventListener("change", applyFilters);

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      searchInput.value = "";
      provinceSelect.value = "";
      categorySelect.value = "";
      applyFilters();
    });
  }

  const clearEmptyBtn = document.getElementById("emptyResetBtn");
  if (clearEmptyBtn) {
    clearEmptyBtn.addEventListener("click", () => {
      searchInput.value = "";
      provinceSelect.value = "";
      categorySelect.value = "";
      applyFilters();
    });
  }

  // Initial render
  applyFilters();
}

// ---------------------------------------------------------
// Gallery Page Setup (Category Filter + Lightbox)
// ---------------------------------------------------------
function initGalleryPage() {
  const galleryGrid = document.getElementById("galleryGrid");
  const filterContainer = document.getElementById("galleryFilterTabs");
  if (!galleryGrid || !filterContainer) return;

  // Order featured real photos first, then show the rest of the island highlights
  const orderedPlaces = [
    ...places.filter((p) => p.image && p.image.trim() !== ""),
    ...places.filter((p) => !p.image || p.image.trim() === "")
  ];

  const categories = ["All", "Featured Photos", ...new Set(places.map((p) => p.category)).values()];

  filterContainer.innerHTML = categories
    .map(
      (cat, idx) => `
        <button
          type="button"
          class="filter-tab-btn ${idx === 0 ? "active" : ""}"
          data-gallery-filter="${escapeHtml(cat)}"
        >
          ${escapeHtml(cat)}
        </button>
      `
    )
    .join("");

  function renderGallery(filterValue) {
    let items = orderedPlaces;
    if (filterValue === "Featured Photos") {
      items = orderedPlaces.filter((p) => p.image && p.image.trim() !== "");
    } else if (filterValue !== "All") {
      items = orderedPlaces.filter((p) => p.category === filterValue);
    }

    galleryGrid.innerHTML = items
      .map((place, index) => {
        // Give the first two photographed items wider showcase frames when unfiltered
        const isWide =
          (filterValue === "All" || filterValue === "Featured Photos") && index < 2;
        const colClass = isWide ? "col-12 col-lg-6" : "col-12 col-sm-6 col-lg-4";
        const tileClass = isWide ? "gallery-tile gallery-tile-wide" : "gallery-tile";
        return `
          <div class="${colClass}">
            <button
              type="button"
              class="${tileClass}"
              onclick="openPlaceModal('${escapeHtml(place.id)}')"
              aria-label="Inspect ${escapeHtml(place.name)}"
            >
              <div class="gallery-tile-media">
                <img
                  src="${escapeHtml(getPlaceImageSrc(place))}"
                  alt="${escapeHtml(place.name)} - ${escapeHtml(place.province)} Province"
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  onerror="handleImageError(this, '${escapeHtml(place.id)}')"
                >
              </div>
              <div class="gallery-caption">
                <div class="d-flex justify-content-between align-items-baseline gap-2">
                  <span class="font-display fs-5 fw-medium text-dark">${escapeHtml(place.name)}</span>
                  <span class="small text-muted">${escapeHtml(place.category)}</span>
                </div>
                <div class="small text-secondary mt-1">
                  ${escapeHtml(place.district)} &middot; ${escapeHtml(place.province)} Province
                </div>
              </div>
            </button>
          </div>
        `;
      })
      .join("");
  }

  filterContainer.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-gallery-filter]");
    if (!btn) return;

    filterContainer.querySelectorAll(".filter-tab-btn").forEach((el) => {
      el.classList.remove("active");
    });
    btn.classList.add("active");
    renderGallery(btn.dataset.galleryFilter);
  });

  renderGallery("All");
}

// ---------------------------------------------------------
// Contact Page Validation
// ---------------------------------------------------------
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const nameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("email");
  const subjectInput = document.getElementById("subject");
  const messageInput = document.getElementById("message");
  const successBox = document.getElementById("formSuccessBox");
  const successSummary = document.getElementById("formSuccessSummary");
  const newMessageBtn = document.getElementById("sendAnotherBtn");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldState(input, isValid, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (isValid) {
      input.classList.remove("is-invalid");
      input.classList.add("is-valid");
      if (errorEl) errorEl.textContent = "";
    } else {
      input.classList.remove("is-valid");
      input.classList.add("is-invalid");
      if (errorEl) errorEl.textContent = message;
    }
    return isValid;
  }

  function validateForm() {
    const nameOk = setFieldState(
      nameInput,
      nameInput.value.trim().length >= 2,
      "fullNameError",
      "Please enter your name (at least 2 characters)."
    );
    const emailOk = setFieldState(
      emailInput,
      emailPattern.test(emailInput.value.trim()),
      "emailError",
      "Please enter a valid email address."
    );
    const subjectOk = setFieldState(
      subjectInput,
      subjectInput.value.trim() !== "",
      "subjectError",
      "Please choose a topic for your inquiry."
    );
    const messageOk = setFieldState(
      messageInput,
      messageInput.value.trim().length >= 10,
      "messageError",
      "Please write at least 10 characters so we can help you."
    );
    return nameOk && emailOk && subjectOk && messageOk;
  }

  // Live validation feedback after user edits a field
  [nameInput, emailInput, subjectInput, messageInput].forEach((field) => {
    field.addEventListener("blur", () => {
      if (field.value.trim() !== "") validateForm();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateForm()) {
      const firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const sender = nameInput.value.trim();
    const topic = subjectInput.value;
    successSummary.textContent = `Thank you, ${sender}. Your message regarding "${topic}" has been recorded locally for review.`;
    successBox.classList.remove("d-none");
    form.classList.add("d-none");
    successBox.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  if (newMessageBtn) {
    newMessageBtn.addEventListener("click", () => {
      form.reset();
      form.querySelectorAll(".is-valid, .is-invalid").forEach((el) => {
        el.classList.remove("is-valid", "is-invalid");
      });
      successBox.classList.add("d-none");
      form.classList.remove("d-none");
      nameInput.focus();
    });
  }
}

// Automatically initialize the features needed by the current page
document.addEventListener("DOMContentLoaded", () => {
  initHomePage();
  initDestinationsPage();
  initGalleryPage();
  initContactForm();
});
