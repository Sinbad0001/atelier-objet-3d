import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { PRODUCTS, SHIPPING_ZONES, formatMoney } from "./products.js";

const SELLER_WHATSAPP = "628813362590";
const CART_STORAGE_KEY = "atelier_objet_bag_v1";

const homeView = document.getElementById("home-view");
const detailView = document.getElementById("detail-view");
const catalogGrid = document.getElementById("catalog-grid");
const container = document.getElementById("canvas-container");
const viewerStage = document.getElementById("viewer-stage");
const loaderBadge = document.getElementById("model-loader-badge");
const dimBadge = document.getElementById("dim-badge");
const gestureHint = document.getElementById("gesture-hint");

// Setup Three.js + Pencahayaan Studio HDR (RoomEnvironment)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
container.appendChild(renderer.domElement);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 1.6;
controls.maxDistance = 10;
controls.maxPolarAngle = Math.PI * 0.49;

const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.05);
keyLight.position.set(4, 7, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(3.4, 48),
  new THREE.ShadowMaterial({ opacity: 0.12 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Loader & Cache Model .GLB
const gltfLoader = new GLTFLoader();
const modelCache = {};
const snapshotCache = {};

const productRoot = new THREE.Group();
scene.add(productRoot);

function loadSavedCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (_) {}
}

const state = {
  activeCategory: "all",
  product: PRODUCTS[0],
  sizeIdx: 1,
  finishIdx: 0,
  bundleIdx: 0,
  shippingId: SHIPPING_ZONES[0].id,
  autoSpin: true,
  zoomedIn: false,
  currency: "IDR",
  hasInteracted3D: false,
  cart: loadSavedCart()
};

function recordOriginalColors(obj) {
  obj.traverse((node) => {
    if (node.isMesh && node.material) {
      node.userData.origColor = node.material.color
        ? node.material.color.clone()
        : new THREE.Color(0xffffff);
    }
  });
}

function normalizeAndCenterGLB(gltf, rotationY = 0) {
  const wrapper = new THREE.Group();
  const rootScene = gltf.scene;

  rootScene.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
      if (node.material) {
        node.material = node.material.clone();
      }
    }
  });

  recordOriginalColors(rootScene);
  rootScene.rotation.y = rotationY;
  wrapper.add(rootScene);

  const box = new THREE.Box3().setFromObject(wrapper);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = 1.85 / maxDim;

  rootScene.scale.setScalar(scale);

  const scaledBox = new THREE.Box3().setFromObject(wrapper);
  const center = scaledBox.getCenter(new THREE.Vector3());

  rootScene.position.x -= center.x;
  rootScene.position.z -= center.z;
  rootScene.position.y -= scaledBox.min.y;

  wrapper.userData.gltfFunctions = gltf.functions || null;
  wrapper.userData.gltfVariants = gltf.userData?.variants || [];
  wrapper.userData.rawScene = rootScene;

  return wrapper;
}

function createFallbackMesh(hexColor) {
  const geo = new THREE.TorusKnotGeometry(0.55, 0.18, 96, 20);
  const mat = new THREE.MeshStandardMaterial({
    color: hexColor,
    roughness: 0.35,
    metalness: 0.45
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.85;
  mesh.castShadow = true;
  mesh.userData.origColor = new THREE.Color(hexColor);
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}

function loadGLBAsset(prod) {
  if (modelCache[prod.id]) return Promise.resolve(modelCache[prod.id]);
  return new Promise((resolve) => {
    gltfLoader.load(
      prod.glbUrl,
      (gltf) => {
        const normalized = normalizeAndCenterGLB(gltf, prod.rotationY || 0);
        modelCache[prod.id] = normalized;
        resolve(normalized);
      },
      undefined,
      () => {
        const fallback = createFallbackMesh(prod.finishes[0].swatch);
        modelCache[prod.id] = fallback;
        resolve(fallback);
      }
    );
  });
}

// Pewarnaan Selektif: Menjaga Kaki Kayu, Sol Sepatu & Tutup Tetap Alami
async function applyVariantTint() {
  const prod = state.product;
  const fin = prod.finishes[state.finishIdx];
  const wrapper = productRoot.children[0];
  if (!wrapper) return;

  const ignoreList = (prod.ignoreMaterials || []).map((k) => k.toLowerCase());
  const hasNative = fin.nativeVariant &&
    wrapper.userData.gltfFunctions?.selectVariant &&
    wrapper.userData.gltfVariants.includes(fin.nativeVariant);

  if (hasNative) {
    try {
      await wrapper.userData.gltfFunctions.selectVariant(wrapper.userData.rawScene, fin.nativeVariant);
      recordOriginalColors(wrapper);
      return;
    } catch (_) {}
  } else if (wrapper.userData.gltfVariants.length && wrapper.userData.gltfFunctions?.selectVariant) {
    try {
      await wrapper.userData.gltfFunctions.selectVariant(wrapper.userData.rawScene, wrapper.userData.gltfVariants[0]);
      recordOriginalColors(wrapper);
    } catch (_) {}
  }

  const tint = fin.tintHex ? new THREE.Color(fin.tintHex) : null;

  wrapper.traverse((node) => {
    if (!node.isMesh || !node.material || !node.userData.origColor) return;

    const identifier = `${node.name} ${node.material.name || ""}`.toLowerCase();
    const isProtectedPart = ignoreList.some((word) => identifier.includes(word));

    if (isProtectedPart || !tint) {
      node.material.color.copy(node.userData.origColor);
    } else {
      node.material.color.copy(node.userData.origColor).lerp(tint, 0.72);
    }
  });
}

function clearRoot() {
  while (productRoot.children.length) {
    productRoot.remove(productRoot.children[0]);
  }
}

function preloadCatalogModels() {
  PRODUCTS.forEach(async (prod) => {
    if (snapshotCache[prod.id]) return;
    const model = await loadGLBAsset(prod);
    if (!detailView.classList.contains("hidden")) return;

    renderer.setSize(420, 310);
    camera.aspect = 420 / 310;
    camera.updateProjectionMatrix();
    camera.position.set(2.8, 2.05, 3.1);
    controls.target.set(0, 0.78, 0);
    controls.update();

    clearRoot();
    productRoot.rotation.y = 0;
    productRoot.scale.setScalar(1);
    productRoot.add(model);
    renderer.render(scene, camera);

    snapshotCache[prod.id] = renderer.domElement.toDataURL("image/png");
    const thumbWrap = document.getElementById(`thumb-${prod.id}`);
    if (thumbWrap) {
      thumbWrap.innerHTML = `<img class="thumb-3d-img" src="${snapshotCache[prod.id]}" alt="${prod.name}" />`;
    }
    renderCart();
  });
}

function renderCatalog() {
  const list = state.activeCategory === "all"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === state.activeCategory);

  catalogGrid.innerHTML = list.map((prod) => `
    <article class="product-card" data-id="${prod.id}">
      <div class="product-thumb">
        <span class="card-badge">${prod.badge}</span>
        <div id="thumb-${prod.id}" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
          ${snapshotCache[prod.id]
            ? `<img class="thumb-3d-img" src="${snapshotCache[prod.id]}" alt="${prod.name}" />`
            : `<div class="thumb-shimmer"></div>`
          }
        </div>
        <span class="card-3d-tag">360° Studio</span>
      </div>
      <div class="product-body">
        <span class="product-cat">${prod.categoryLabel}</span>
        <h2 class="product-title">${prod.name}</h2>
        <p class="product-tagline">${prod.tagline}</p>
        <div class="card-swatches">
          ${prod.finishes.map((f) => `<span class="mini-dot" style="background:${f.swatch}" title="${f.name}"></span>`).join("")}
          <span class="swatch-caption">${prod.finishes.length} palet</span>
        </div>
        <div class="product-meta">
          <span class="meta-price">${formatMoney(prod.basePriceIDR, state.currency)}</span>
          <span class="meta-action">Eksplorasi →</span>
        </div>
      </div>
    </article>
  `).join("");

  catalogGrid.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", () => openProductDetail(card.dataset.id));
  });
}

function getZoomMultiplier() {
  const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
  const base = aspect < 1 ? 1.28 : 0.98;
  return state.zoomedIn ? base * 0.6 : base;
}

function resetCameraPosition() {
  const m = getZoomMultiplier();
  camera.position.set(3.1 * m, 2.25 * m, 3.4 * m);
  controls.target.set(0, 0.78, 0);
}

function resizeRenderer() {
  if (!container.clientWidth || !container.clientHeight) return;
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function getCurrentPricing() {
  const p = state.product;
  const size = p.sizes[state.sizeIdx];
  const fin = p.finishes[state.finishIdx];
  const bundle = p.bundles[state.bundleIdx];
  const ship = SHIPPING_ZONES.find((s) => s.id === state.shippingId) || SHIPPING_ZONES[0];

  const rawUnit = Math.max(0, p.basePriceIDR + size.addIDR + fin.addIDR);
  const unitIDR = Math.round((rawUnit * (1 - bundle.discount)) / 100) * 100;
  const totalIDR = unitIDR * bundle.qty + ship.costIDR;

  return { size, fin, bundle, ship, unitIDR, totalIDR };
}

function updateDimensionBadge() {
  const size = state.product.sizes[state.sizeIdx];
  dimBadge.textContent = size.dimLabel || size.label;
}

function renderVariantSelectors() {
  const p = state.product;

  document.getElementById("size-options").innerHTML = p.sizes.map((s, idx) => `
    <button class="size-btn ${idx === state.sizeIdx ? "active" : ""}" data-idx="${idx}" type="button">
      <strong>${s.label}</strong>
      <span>${s.desc}</span>
    </button>
  `).join("");

  document.querySelectorAll(".size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sizeIdx = Number(btn.dataset.idx);
      updateDimensionBadge();
      renderVariantSelectors();
      updatePriceDisplay();
    });
  });

  document.getElementById("finish-options").innerHTML = p.finishes.map((f, idx) => `
    <button class="finish-btn ${idx === state.finishIdx ? "active" : ""}" data-idx="${idx}" type="button">
      <span class="swatch" style="background:${f.swatch}"></span>
      <span>${f.name}</span>
    </button>
  `).join("");

  document.querySelectorAll(".finish-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.finishIdx = Number(btn.dataset.idx);
      renderVariantSelectors();
      applyVariantTint();
      updatePriceDisplay();
    });
  });

  document.getElementById("bundle-options").innerHTML = p.bundles.map((b, idx) => `
    <button class="bundle-btn ${idx === state.bundleIdx ? "active" : ""}" data-idx="${idx}" type="button">
      <strong>${b.label}</strong>
      <span class="b-qty">${b.qty} unit</span>
      <span class="b-note">${b.note}</span>
    </button>
  `).join("");

  document.querySelectorAll(".bundle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bundleIdx = Number(btn.dataset.idx);
      renderVariantSelectors();
      updatePriceDisplay();
    });
  });
}

function updatePriceDisplay() {
  const { ship, unitIDR, totalIDR } = getCurrentPricing();
  document.getElementById("hero-price").textContent = formatMoney(unitIDR, state.currency);
  document.getElementById("unit-price").textContent = formatMoney(unitIDR, state.currency);
  document.getElementById("ship-price").textContent = ship.costIDR === 0 ? "Gratis" : formatMoney(ship.costIDR, state.currency);
  document.getElementById("total-price").textContent = formatMoney(totalIDR, state.currency);
}

async function openProductDetail(productId) {
  const prod = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
  state.product = prod;
  state.sizeIdx = 1;
  state.finishIdx = 0;
  state.bundleIdx = 0;
  state.autoSpin = true;
  state.zoomedIn = false;

  if (!state.hasInteracted3D) {
    gestureHint.classList.remove("fade-out");
  }

  document.getElementById("toggle-spin").textContent = "Jeda Putar";
  document.getElementById("toggle-spin").classList.add("active");
  document.getElementById("toggle-zoom").textContent = "Perbesar";
  document.getElementById("detail-category").textContent = prod.categoryLabel;
  document.getElementById("detail-title").textContent = prod.name;
  document.getElementById("detail-rating").textContent = prod.rating;
  document.getElementById("detail-stock").textContent = prod.stockNote;
  document.getElementById("detail-subtitle").textContent = prod.tagline;
  document.getElementById("detail-review").textContent = prod.reviewQuote;

  document.getElementById("highlight-list").innerHTML = prod.highlights.map((h) => `<li>${h}</li>`).join("");

  const shipSelect = document.getElementById("shipping-select");
  shipSelect.innerHTML = SHIPPING_ZONES.map((z) => `
    <option value="${z.id}">${z.label}</option>
  `).join("");
  shipSelect.value = state.shippingId;

  homeView.classList.add("hidden");
  detailView.classList.remove("hidden");
  window.scrollTo(0, 0);

  resizeRenderer();
  resetCameraPosition();
  updateDimensionBadge();
  renderVariantSelectors();
  updatePriceDisplay();

  clearRoot();
  loaderBadge.classList.remove("hidden");
  const model = await loadGLBAsset(prod);
  loaderBadge.classList.add("hidden");

  if (state.product.id === prod.id) {
    clearRoot();
    productRoot.rotation.y = 0;
    productRoot.scale.setScalar(1);
    productRoot.add(model);
    await applyVariantTint();
  }
}

// =========================================
// LOGIKA TAS BELANJA (SHOPPING BAG DRAWER)
// =========================================
const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const clearCartBtn = document.getElementById("clear-cart");

function openCartDrawer() {
  renderCart();
  cartBackdrop.classList.remove("hidden");
  cartDrawer.classList.add("open");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  cartBackdrop.classList.add("hidden");
}

function addCurrentItemToCart() {
  const { size, fin, bundle, unitIDR } = getCurrentPricing();
  const key = `${state.product.id}__${size.key}__${fin.key}__${bundle.key}`;
  const existing = state.cart.find((item) => item.key === key);

  if (existing) {
    existing.packs += 1;
  } else {
    state.cart.push({
      key,
      productId: state.product.id,
      productName: state.product.name,
      sizeLabel: size.label,
      finishName: fin.name,
      swatch: fin.swatch,
      bundleLabel: bundle.label,
      bundleQty: bundle.qty,
      unitIDR,
      packs: 1
    });
  }

  saveCart(state.cart);
  renderCart();
}

function getCartTotals() {
  const totalPacks = state.cart.reduce((sum, item) => sum + item.packs, 0);
  const subtotalIDR = state.cart.reduce((sum, item) => sum + item.unitIDR * item.bundleQty * item.packs, 0);
  const ship = SHIPPING_ZONES.find((s) => s.id === state.shippingId) || SHIPPING_ZONES[0];
  const shipCost = state.cart.length > 0 ? ship.costIDR : 0;
  return { totalPacks, subtotalIDR, ship, shipCost, grandTotalIDR: subtotalIDR + shipCost };
}

function resolveCartItemMeta(item) {
  const matchedProd = PRODUCTS.find((p) => p.id === item.productId || p.name === item.productName);
  const prodId = matchedProd ? matchedProd.id : null;
  const thumbSrc = prodId ? snapshotCache[prodId] : null;
  const swatch = item.swatch || (matchedProd ? matchedProd.finishes[0].swatch : "#cfc9be");
  return { thumbSrc, swatch };
}

function renderCart() {
  const { totalPacks, subtotalIDR, ship, shipCost, grandTotalIDR } = getCartTotals();

  document.getElementById("cart-count-home").textContent = totalPacks;
  document.getElementById("cart-count-detail").textContent = totalPacks;
  document.getElementById("cart-drawer-count").textContent = totalPacks;

  const listEl = document.getElementById("cart-items-list");
  const footerEl = document.getElementById("cart-footer");

  if (state.cart.length === 0) {
    clearCartBtn.classList.add("hidden");
    listEl.innerHTML = `<div class="cart-empty">Tas belanja Anda masih kosong.<br/>Pilih varian objek di studio 3D lalu tambahkan ke tas.</div>`;
    footerEl.classList.add("hidden");
    return;
  }

  clearCartBtn.classList.remove("hidden");
  footerEl.classList.remove("hidden");

  const cartShipSelect = document.getElementById("cart-shipping-select");
  cartShipSelect.innerHTML = SHIPPING_ZONES.map((z) => `
    <option value="${z.id}">${z.label}</option>
  `).join("");
  cartShipSelect.value = state.shippingId;

  listEl.innerHTML = state.cart.map((item, idx) => {
    const lineIDR = item.unitIDR * item.bundleQty * item.packs;
    const totalUnits = item.bundleQty * item.packs;
    const { thumbSrc, swatch } = resolveCartItemMeta(item);

    return `
      <div class="cart-item">
        <div class="cart-item-thumb">
          ${thumbSrc
            ? `<img src="${thumbSrc}" alt="${item.productName}" />`
            : `<span class="swatch" style="background:${swatch}"></span>`
          }
        </div>
        <div class="cart-item-body">
          <div class="cart-item-top">
            <div class="cart-item-title">${item.productName}</div>
            <button class="btn-remove-item" data-action="remove" data-idx="${idx}" type="button">Hapus</button>
          </div>
          <div class="cart-item-meta">
            <span class="cart-variant-pill">
              <span class="cart-swatch-dot" style="background:${swatch}"></span>
              ${item.sizeLabel} · ${item.finishName}
            </span><br/>
            Paket ${item.bundleLabel} (${totalUnits} unit)
          </div>
          <div class="cart-item-bottom">
            <div class="qty-stepper">
              <button class="qty-btn" data-action="dec" data-idx="${idx}" type="button">−</button>
              <span class="qty-val">${item.packs}</span>
              <button class="qty-btn" data-action="inc" data-idx="${idx}" type="button">+</button>
            </div>
            <span class="cart-item-price">${formatMoney(lineIDR, state.currency)}</span>
          </div>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("cart-subtotal-price").textContent = formatMoney(subtotalIDR, state.currency);
  document.getElementById("cart-ship-price").textContent = shipCost === 0 ? "Gratis" : formatMoney(shipCost, state.currency);
  document.getElementById("cart-total-price").textContent = formatMoney(grandTotalIDR, state.currency);
}

function buildCartOrderSummary() {
  const { ship, grandTotalIDR } = getCartTotals();
  const lines = state.cart.map((item, i) => {
    const totalUnits = item.bundleQty * item.packs;
    const lineIDR = item.unitIDR * totalUnits;
    return `${i + 1}. ${item.productName} (${item.sizeLabel}, ${item.finishName}) — ${totalUnits} unit = ${formatMoney(lineIDR, state.currency)}`;
  });

  return `Halo Atelier Objet, saya ingin memesan kurasi berikut:\n\n` +
    lines.join("\n") +
    `\n\nDestinasi: ${ship.label}\n` +
    `Total: ${formatMoney(grandTotalIDR, state.currency)}`;
}

document.getElementById("open-cart-home").addEventListener("click", openCartDrawer);
document.getElementById("open-cart-detail").addEventListener("click", openCartDrawer);
document.getElementById("close-cart").addEventListener("click", closeCartDrawer);
cartBackdrop.addEventListener("click", closeCartDrawer);

clearCartBtn.addEventListener("click", () => {
  state.cart = [];
  saveCart(state.cart);
  renderCart();
});

document.getElementById("add-to-cart").addEventListener("click", (e) => {
  addCurrentItemToCart();
  e.target.textContent = "Ditambahkan ke Tas";
  setTimeout(() => (e.target.textContent = "Tambah ke Tas Belanja"), 1400);
});

document.getElementById("cart-items-list").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const idx = Number(btn.dataset.idx);
  const action = btn.dataset.action;

  if (action === "inc") state.cart[idx].packs += 1;
  if (action === "dec") {
    state.cart[idx].packs -= 1;
    if (state.cart[idx].packs <= 0) state.cart.splice(idx, 1);
  }
  if (action === "remove") state.cart.splice(idx, 1);

  saveCart(state.cart);
  renderCart();
});

document.getElementById("cart-shipping-select").addEventListener("change", (e) => {
  state.shippingId = e.target.value;
  document.getElementById("shipping-select").value = state.shippingId;
  updatePriceDisplay();
  renderCart();
});

document.getElementById("copy-cart-quote").addEventListener("click", async (e) => {
  await navigator.clipboard.writeText(buildCartOrderSummary());
  e.target.textContent = "Daftar pesanan tersalin";
  setTimeout(() => (e.target.textContent = "Salin daftar pesanan"), 2000);
});

document.getElementById("checkout-cart-wa").addEventListener("click", () => {
  const url = `https://wa.me/${SELLER_WHATSAPP}?text=${encodeURIComponent(buildCartOrderSummary())}`;
  window.open(url, "_blank");
});

renderer.domElement.addEventListener("pointerdown", () => {
  state.hasInteracted3D = true;
  gestureHint.classList.add("fade-out");
});

document.getElementById("back-to-catalog").addEventListener("click", () => {
  detailView.classList.add("hidden");
  homeView.classList.remove("hidden");
  renderCatalog();
  preloadCatalogModels();
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeCategory = btn.dataset.cat;
    renderCatalog();
  });
});

function handleCurrencyChange(val) {
  state.currency = val;
  document.getElementById("currency-home").value = val;
  document.getElementById("currency-detail").value = val;
  renderCatalog();
  renderCart();
  if (!detailView.classList.contains("hidden")) updatePriceDisplay();
}

document.getElementById("currency-home").addEventListener("change", (e) => handleCurrencyChange(e.target.value));
document.getElementById("currency-detail").addEventListener("change", (e) => handleCurrencyChange(e.target.value));

document.querySelectorAll(".bg-dot").forEach((dot) => {
  dot.addEventListener("click", () => {
    document.querySelectorAll(".bg-dot").forEach((d) => d.classList.remove("active"));
    dot.classList.add("active");
    viewerStage.classList.remove("bg-light", "bg-warm", "bg-dark");
    viewerStage.classList.add(`bg-${dot.dataset.bg}`);
  });
});

document.getElementById("toggle-spin").addEventListener("click", (e) => {
  state.autoSpin = !state.autoSpin;
  e.target.textContent = state.autoSpin ? "Jeda Putar" : "Putar Otomatis";
  e.target.classList.toggle("active", state.autoSpin);
});

document.getElementById("toggle-zoom").addEventListener("click", (e) => {
  state.zoomedIn = !state.zoomedIn;
  e.target.textContent = state.zoomedIn ? "Tampilan Normal" : "Perbesar";
  e.target.classList.toggle("active", state.zoomedIn);
  resetCameraPosition();
});

document.getElementById("reset-cam").addEventListener("click", () => {
  state.zoomedIn = false;
  const zoomBtn = document.getElementById("toggle-zoom");
  zoomBtn.textContent = "Perbesar";
  zoomBtn.classList.remove("active");
  productRoot.rotation.y = 0;
  resetCameraPosition();
});

document.getElementById("save-png").addEventListener("click", (e) => {
  renderer.render(scene, camera);
  const link = document.createElement("a");
  link.download = `atelier-${state.product.id}.png`;
  link.href = renderer.domElement.toDataURL("image/png");
  link.click();
  e.target.textContent = "Tersimpan";
  setTimeout(() => (e.target.textContent = "Unduh Foto"), 1800);
});

document.getElementById("shipping-select").addEventListener("change", (e) => {
  state.shippingId = e.target.value;
  updatePriceDisplay();
  renderCart();
});

function buildOrderSummary() {
  const { size, fin, bundle, ship, unitIDR, totalIDR } = getCurrentPricing();
  return `Halo Atelier Objet, saya ingin memesan:\n` +
    `• Objek: ${state.product.name}\n` +
    `• Ukuran: ${size.label}\n` +
    `• Material / Warna: ${fin.name}\n` +
    `• Kuantitas: ${bundle.label} (${bundle.qty} unit @ ${formatMoney(unitIDR, state.currency)})\n` +
    `• Pengiriman: ${ship.label}\n` +
    `• Total: ${formatMoney(totalIDR, state.currency)}`;
}

document.getElementById("copy-quote").addEventListener("click", async (e) => {
  await navigator.clipboard.writeText(buildOrderSummary());
  e.target.textContent = "Ringkasan tersalin";
  setTimeout(() => (e.target.textContent = "Salin ringkasan spesifikasi"), 2000);
});

document.getElementById("wa-order").addEventListener("click", () => {
  const url = `https://wa.me/${SELLER_WHATSAPP}?text=${encodeURIComponent(buildOrderSummary())}`;
  window.open(url, "_blank");
});

new ResizeObserver(() => resizeRenderer()).observe(container);

renderCatalog();
renderCart();
preloadCatalogModels();

function animate() {
  requestAnimationFrame(animate);
  if (state.autoSpin && !detailView.classList.contains("hidden")) {
    productRoot.rotation.y += 0.0045;
  }
  controls.update();
  renderer.render(scene, camera);
}
animate();
