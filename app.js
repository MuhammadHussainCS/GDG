// State
let cart = []; // { medId, pharmacyId, qty }
let trackingStep = 0;

// Pricing Constants
const BASE_DELIVERY_FEE = 120;
const EXTRA_RELAY_STOP_FEE = 90;
const COLD_CHAIN_BOX_FEE = 50;

// Helpers
const getPharmacy = (id) => PHARMACIES.find((p) => p.id === id);
const getMedicine = (id) => MEDICINES.find((m) => m.id === id);

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}

// Navigation Tabs
document.querySelectorAll(".nav-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const view = btn.dataset.view;
    document.querySelectorAll(".view-section").forEach((sec) => sec.classList.remove("active"));
    document.getElementById(`view-${view}`).classList.add("active");

    if (view === "pharmacy-portal") renderPortalTable();
    if (view === "rx-upload") analyzePrescription();
  });
});

// Render Medicine Finder Cards
function renderMedicines() {
  const query = document.getElementById("medicineSearchInput").value.trim().toLowerCase();
  const area = document.getElementById("areaFilter").value;
  const sortBy = document.getElementById("sortFilter").value;
  const inStockOnly = document.getElementById("inStockOnly").checked;
  const coldChainOnly = document.getElementById("coldChainOnly").checked;

  const clearBtn = document.getElementById("clearSearchBtn");
  clearBtn.classList.toggle("hidden", query.length === 0);

  let filtered = MEDICINES.filter((med) => {
    if (coldChainOnly && !med.coldChain) return false;
    if (!query) return true;
    return (
      med.name.toLowerCase().includes(query) ||
      med.generic.toLowerCase().includes(query) ||
      med.category.toLowerCase().includes(query)
    );
  });

  const grid = document.getElementById("medicineResultsGrid");
  const fallbackBox = document.getElementById("genericFallbackBox");
  grid.innerHTML = "";
  fallbackBox.classList.add("hidden");

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="med-card" style="grid-column: 1 / -1; text-align:center; padding: 40px;">
        <h3>No exact match found for "${query}"</h3>
        <p class="med-generic">Try searching by generic salt (e.g., Amoxicillin, Paracetamol, Insulin) or clear filters.</p>
      </div>
    `;
    return;
  }

  filtered.forEach((med) => {
    let offers = med.inventory
      .map((inv) => ({
        ...inv,
        pharmacy: getPharmacy(inv.pharmacyId)
      }))
      .filter((o) => {
        if (area !== "all" && o.pharmacy.area !== area) return false;
        if (inStockOnly && o.stock <= 0) return false;
        return true;
      });

    if (sortBy === "distance") {
      offers.sort((a, b) => a.pharmacy.distanceKm - b.pharmacy.distanceKm);
    } else if (sortBy === "price-asc") {
      offers.sort((a, b) => a.price - b.price);
    } else if (sortBy === "stock-desc") {
      offers.sort((a, b) => b.stock - a.stock);
    }

    const totalAvailableAcrossNetwork = med.inventory.reduce((sum, i) => sum + i.stock, 0);
    if (query && totalAvailableAcrossNetwork <= 3) {
      fallbackBox.classList.remove("hidden");
      fallbackBox.innerHTML = `
        <h4>Low Stock Alert — Bio-Equivalent Generic Alternative Available</h4>
        <p><strong>${med.name}</strong> has limited shelf stock across nearby stores. Ask your pharmacist or add DRAP-approved equivalent: <strong>${med.alternative}</strong>.</p>
      `;
    }

    const offersHtml =
      offers.length > 0
        ? offers
            .map((o) => {
              const stockClass = o.stock === 0 ? "out" : o.stock <= 3 ? "low" : "in";
              const stockLabel =
                o.stock === 0
                  ? "Out of Stock"
                  : o.stock <= 3
                  ? `Low Stock: ${o.stock} left`
                  : `In Stock (${o.stock} units)`;

              return `
                <div class="store-offer-row ${o.stock === 0 ? "out-of-stock" : ""}">
                  <div class="store-meta">
                    <strong>${o.pharmacy.name}</strong>
                    <span class="store-loc">${o.pharmacy.area} • ${o.pharmacy.distanceKm} km away</span>
                    <span class="stock-tag ${stockClass}">${stockLabel}</span>
                  </div>
                  <div class="offer-action">
                    <span class="offer-price">Rs. ${o.price}</span>
                    <button
                      class="btn-add-relay"
                      ${o.stock === 0 ? "disabled" : ""}
                      onclick="addToCart('${med.id}', '${o.pharmacy.id}')"
                    >
                      ${o.stock === 0 ? "Unavailable" : "+ Add to Relay"}
                    </button>
                  </div>
                </div>
              `;
            })
            .join("")
        : `<p class="med-generic" style="margin:0;">No stores match current area/stock filter. Uncheck "In-Stock Only" to view all stores.</p>`;

    const card = document.createElement("article");
    card.className = "med-card";
    card.innerHTML = `
      <div>
        <div class="med-card-top">
          <span class="med-category">${med.category}</span>
          ${med.coldChain ? `<span class="cold-badge">❄ Cold-Chain</span>` : ""}
        </div>
        <h3 class="med-title">${med.name}</h3>
        <p class="med-generic">${med.generic}</p>
      </div>
      <div>
        <span class="store-list-label">PHARMACY AVAILABILITY (${offers.length} STORES):</span>
        <div class="store-offers">${offersHtml}</div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Search & Filter Listeners
document.getElementById("medicineSearchInput").addEventListener("input", renderMedicines);
document.getElementById("areaFilter").addEventListener("change", renderMedicines);
document.getElementById("sortFilter").addEventListener("change", renderMedicines);
document.getElementById("inStockOnly").addEventListener("change", renderMedicines);
document.getElementById("coldChainOnly").addEventListener("change", renderMedicines);

document.getElementById("clearSearchBtn").addEventListener("click", () => {
  document.getElementById("medicineSearchInput").value = "";
  renderMedicines();
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.getElementById("medicineSearchInput").value = chip.dataset.query;
    renderMedicines();
  });
});

// Cart & Multi-Stop Relay Logic
function addToCart(medId, pharmacyId, silent = false) {
  const med = getMedicine(medId);
  const inv = med.inventory.find((i) => i.pharmacyId === pharmacyId);
  if (!inv || inv.stock <= 0) return;

  const existing = cart.find((item) => item.medId === medId && item.pharmacyId === pharmacyId);
  if (existing) {
    if (existing.qty < inv.stock) {
      existing.qty += 1;
    } else {
      if (!silent) showToast("Maximum available shelf stock reached.");
      return;
    }
  } else {
    cart.push({ medId, pharmacyId, qty: 1 });
  }

  updateCartUI();
  if (!silent) {
    const ph = getPharmacy(pharmacyId);
    showToast(`Added ${med.name} from ${ph.name}`);
  }
}

function updateItemQty(medId, pharmacyId, delta) {
  const idx = cart.findIndex((i) => i.medId === medId && i.pharmacyId === pharmacyId);
  if (idx === -1) return;

  const med = getMedicine(medId);
  const inv = med.inventory.find((i) => i.pharmacyId === pharmacyId);
  const nextQty = cart[idx].qty + delta;

  if (nextQty <= 0) {
    cart.splice(idx, 1);
  } else if (nextQty <= inv.stock) {
    cart[idx].qty = nextQty;
  }
  updateCartUI();
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById("cartCount").textContent = totalItems;

  const cartBody = document.getElementById("cartBody");
  const cartFooter = document.getElementById("cartFooter");

  if (cart.length === 0) {
    cartBody.innerHTML = `
      <div style="text-align:center; padding: 48px 16px; color: var(--ink-muted);">
        <p style="font-weight:700; color: var(--ink-forest); margin-bottom: 6px;">Your Relay Basket is Empty</p>
        <p style="font-size: 0.88rem;">Add medicines from one pharmacy or mix across multiple pharmacies to see automatic Relay Rider routing.</p>
      </div>
    `;
    cartFooter.innerHTML = "";
    return;
  }

  // Group items by pharmacy
  const grouped = {};
  let subtotal = 0;
  let requiresColdChain = false;

  cart.forEach((item) => {
    const med = getMedicine(item.medId);
    const inv = med.inventory.find((i) => i.pharmacyId === item.pharmacyId);
    if (med.coldChain) requiresColdChain = true;
    subtotal += inv.price * item.qty;

    if (!grouped[item.pharmacyId]) grouped[item.pharmacyId] = [];
    grouped[item.pharmacyId].push({ ...item, med, price: inv.price });
  });

  const pharmacyIds = Object.keys(grouped);
  const stopCount = pharmacyIds.length;
  const extraStops = Math.max(0, stopCount - 1);
  const relaySurcharge = extraStops * EXTRA_RELAY_STOP_FEE;
  const coldChainFee = requiresColdChain ? COLD_CHAIN_BOX_FEE : 0;
  const grandTotal = subtotal + BASE_DELIVERY_FEE + relaySurcharge + coldChainFee;

  const modeBanner =
    stopCount === 1
      ? `<div class="relay-alert-banner single">
           <strong>✓ Single-Pharmacy Direct Dispatch</strong><br/>
           All items are available at 1 pharmacy. Standard delivery rate applies with zero multi-stop surcharge.
         </div>`
      : `<div class="relay-alert-banner multi">
           <strong>⚡ Multi-Pharmacy Relay Activated (${stopCount} Stops)</strong><br/>
           Your medicines span ${stopCount} pharmacies. One rider will collect from all ${stopCount} stores in a single loop (+Rs. ${EXTRA_RELAY_STOP_FEE} per extra stop).
         </div>`;

  const groupsHtml = pharmacyIds
    .map((phId, index) => {
      const ph = getPharmacy(phId);
      const itemsHtml = grouped[phId]
        .map(
          (g) => `
          <div class="cart-item-row">
            <div>
              <strong style="font-size:0.88rem;">${g.med.name}</strong>
              <span style="display:block; font-size:0.78rem; color:var(--ink-muted);">Rs. ${g.price} × ${g.qty} = Rs. ${g.price * g.qty}</span>
            </div>
            <div class="qty-controls">
              <button class="qty-btn" onclick="updateItemQty('${g.medId}', '${phId}', -1)">−</button>
              <span style="font-family:var(--font-mono); font-size:0.85rem; font-weight:700;">${g.qty}</span>
              <button class="qty-btn" onclick="updateItemQty('${g.medId}', '${phId}', 1)">+</button>
            </div>
          </div>
        `
        )
        .join("");

      return `
        <div class="pharmacy-group-card">
          <div class="pharmacy-group-head">
            <span>Stop #${index + 1}: ${ph.name}</span>
            <span>${ph.distanceKm} km</span>
          </div>
          ${itemsHtml}
        </div>
      `;
    })
    .join("");

  cartBody.innerHTML = modeBanner + groupsHtml;

  cartFooter.innerHTML = `
    <div class="bill-row">
      <span>Medicines Subtotal</span>
      <span>Rs. ${subtotal}</span>
    </div>
    <div class="bill-row">
      <span>Base Rider Delivery (Stop #1)</span>
      <span>Rs. ${BASE_DELIVERY_FEE}</span>
    </div>
    ${
      extraStops > 0
        ? `<div class="bill-row relay-fee">
             <span>Multi-Pharmacy Relay Fee (${extraStops} extra stop${extraStops > 1 ? "s" : ""})</span>
             <span>+ Rs. ${relaySurcharge}</span>
           </div>`
        : ""
    }
    ${
      requiresColdChain
        ? `<div class="bill-row">
             <span>Insulated Cold-Chain Ice Box</span>
             <span>+ Rs. ${coldChainFee}</span>
           </div>`
        : ""
    }
    <div class="bill-row total">
      <span>Total Payable</span>
      <span>Rs. ${grandTotal}</span>
    </div>
    <button class="btn-primary full-width" style="margin-top:14px;" onclick="dispatchRelayOrder()">
      Confirm & Dispatch Relay Rider →
    </button>
  `;
}

// Drawer Open/Close
const cartDrawer = document.getElementById("cartDrawer");
document.getElementById("openCartBtn").addEventListener("click", () => {
  updateCartUI();
  cartDrawer.classList.remove("hidden");
});
document.getElementById("closeCartBtn").addEventListener("click", () => cartDrawer.classList.add("hidden"));
document.getElementById("closeCartBackdrop").addEventListener("click", () => cartDrawer.classList.add("hidden"));

// Dispatch Live Tracking Modal
function dispatchRelayOrder() {
  cartDrawer.classList.add("hidden");
  trackingStep = 1;
  renderTrackingTimeline();
  document.getElementById("trackingModal").classList.remove("hidden");
}

function renderTrackingTimeline() {
  const uniquePharmacyIds = [...new Set(cart.map((c) => c.pharmacyId))];
  const steps = [
    {
      title: "Order Verified & Digital Rx Locked",
      desc: "Inventory reserved across partner pharmacies."
    },
    ...uniquePharmacyIds.map((phId, idx) => {
      const ph = getPharmacy(phId);
      const medNames = cart
        .filter((c) => c.pharmacyId === phId)
        .map((c) => getMedicine(c.medId).name)
        .join(", ");
      return {
        title: `Pickup Stop #${idx + 1}: ${ph.name}`,
        desc: `Collecting: ${medNames} (${ph.area})`
      };
    }),
    {
      title: "Doorstep Delivery to Patient",
      desc: "Sealed tamper-proof bag delivered with itemized pharmacy receipts."
    }
  ];

  const container = document.getElementById("trackingTimeline");
  container.innerHTML = steps
    .map(
      (s, i) => `
      <div class="timeline-node ${i <= trackingStep ? "done" : ""}">
        <strong style="font-size:0.92rem; color:${i <= trackingStep ? "var(--accent-emerald)" : "var(--ink-forest)"}">
          ${i <= trackingStep ? "✓ " : ""}${s.title}
        </strong>
        <p style="font-size:0.82rem; color:var(--ink-muted);">${s.desc}</p>
      </div>
    `
    )
    .join("");
}

document.getElementById("simulateProgressBtn").addEventListener("click", () => {
  const maxSteps = [...new Set(cart.map((c) => c.pharmacyId))].length + 1;
  if (trackingStep < maxSteps) {
    trackingStep++;
    renderTrackingTimeline();
  } else {
    showToast("All medicines delivered to patient!");
  }
});

document.getElementById("closeTrackingModal").addEventListener("click", () => {
  document.getElementById("trackingModal").classList.add("hidden");
});
document.getElementById("finishOrderBtn").addEventListener("click", () => {
  cart = [];
  updateCartUI();
  document.getElementById("trackingModal").classList.add("hidden");
  showToast("Relay order completed!");
});

// Prescription Multi-Item Split Router
const rxTextarea = document.getElementById("rxTextarea");
rxTextarea.value = RX_PRESETS.diabetic.join("\n");

document.querySelectorAll(".preset-rx-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".preset-rx-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    rxTextarea.value = RX_PRESETS[btn.dataset.rx].join("\n");
    analyzePrescription();
  });
});

function analyzePrescription() {
  const lines = rxTextarea.value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const matches = [];
  const unmatched = [];

  lines.forEach((line) => {
    const found = MEDICINES.find(
      (m) =>
        m.name.toLowerCase().includes(line.toLowerCase()) ||
        m.generic.toLowerCase().includes(line.toLowerCase())
    );
    if (found) {
      // Pick nearest in-stock pharmacy
      const available = found.inventory
        .filter((i) => i.stock > 0)
        .map((i) => ({ ...i, pharmacy: getPharmacy(i.pharmacyId) }))
        .sort((a, b) => a.pharmacy.distanceKm - b.pharmacy.distanceKm);

      if (available.length > 0) {
        matches.push({ med: found, bestOffer: available[0] });
      } else {
        unmatched.push(line);
      }
    } else {
      unmatched.push(line);
    }
  });

  const uniqueStores = [...new Set(matches.map((m) => m.bestOffer.pharmacy.id))];
  const outPanel = document.getElementById("rxOutputPanel");

  outPanel.innerHTML = `
    <span class="mono-label">OPTIMIZED ROUTE RESULT</span>
    <h3 style="font-family:var(--font-display); margin: 4px 0 12px;">
      ${
        uniqueStores.length <= 1
          ? "100% Fulfilled by a Single Pharmacy"
          : `Split Across ${uniqueStores.length} Pharmacies — Multi-Stop Relay Ready`
      }
    </h3>
    <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:18px;">
      ${matches
        .map(
          (m) => `
          <div class="store-offer-row">
            <div>
              <strong>${m.med.name}</strong>
              <span class="store-loc">Assigned to: <strong>${m.bestOffer.pharmacy.name}</strong> (${m.bestOffer.pharmacy.distanceKm} km)</span>
            </div>
            <span class="offer-price">Rs. ${m.bestOffer.price}</span>
          </div>
        `
        )
        .join("")}
    </div>
    ${
      unmatched.length > 0
        ? `<p style="color:#B43622; font-size:0.84rem; margin-bottom:12px;">Unmatched items: ${unmatched.join(", ")}</p>`
        : ""
    }
    <button id="addAllRxBtn" class="btn-primary full-width">
      Add All ${matches.length} Matched Medicines to Relay Basket
    </button>
  `;

  document.getElementById("addAllRxBtn").addEventListener("click", () => {
    matches.forEach((m) => addToCart(m.med.id, m.bestOffer.pharmacy.id, true));
    updateCartUI();
    cartDrawer.classList.remove("hidden");
    showToast(`Added ${matches.length} prescription items to Relay Basket!`);
  });
}

document.getElementById("analyzeRxBtn").addEventListener("click", analyzePrescription);

// Pharmacy Partner Live Stock Portal
function initPortal() {
  const select = document.getElementById("portalPharmacySelect");
  select.innerHTML = PHARMACIES.map((p) => `<option value="${p.id}">${p.name} (${p.area})</option>`).join("");
  select.addEventListener("change", renderPortalTable);
}

function renderPortalTable() {
  const phId = document.getElementById("portalPharmacySelect").value || PHARMACIES[0].id;
  const tbody = document.getElementById("portalTableBody");

  tbody.innerHTML = MEDICINES.map((med) => {
    const inv = med.inventory.find((i) => i.pharmacyId === phId);
    const inStock = inv.stock > 0;
    return `
      <tr>
        <td><strong>${med.name}</strong></td>
        <td style="color:var(--ink-muted); font-size:0.84rem;">${med.generic}</td>
        <td style="font-family:var(--font-mono);">Rs. ${inv.price}</td>
        <td style="font-family:var(--font-mono); font-weight:700;">${inv.stock} units</td>
        <td>
          <span class="stock-tag ${inStock ? "in" : "out"}">
            ${inStock ? "In Stock" : "Out of Stock"}
          </span>
        </td>
        <td>
          <button class="btn-secondary" style="padding:6px 12px; font-size:0.8rem;" onclick="togglePortalStock('${med.id}', '${phId}')">
            ${inStock ? "Mark Out of Stock" : "Restock (+10 units)"}
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function togglePortalStock(medId, phId) {
  const med = getMedicine(medId);
  const inv = med.inventory.find((i) => i.pharmacyId === phId);
  inv.stock = inv.stock > 0 ? 0 : 10;
  renderPortalTable();
  renderMedicines();
  showToast(`Live inventory updated for ${med.name}`);
}

// Initialize App
initPortal();
renderMedicines();
updateCartUI();
