/* =========================================================
   PROYECTO BARBERÍA - LÓGICA COMPLETA DE RESERVAS
   ========================================================= */

// Cambia este número por el WhatsApp real de la barbería (sin + ni espacios)
const BARBERSHOP_WHATSAPP = "573000000000";

const SERVICES = [
  {
    id: "corte-sencillo",
    name: "Corte Sencillo",
    category: "Cortes",
    duration: 40,
    price: 25000,
    badge: "Popular",
    description: "Corte clásico o degradado (fade) con asesoría personalizada y peinado final."
  },
  {
    id: "corte-barba",
    name: "Corte + Barba",
    category: "Cortes",
    duration: 50,
    price: 35000,
    badge: "Más vendido",
    description: "Corte personalizado más perfilado, rebaje y delineado de barba con navaja."
  },
  {
    id: "corte-premium",
    name: "Corte Premium VIP",
    category: "Combos VIP",
    duration: 120,
    price: 70000,
    badge: "Experiencia VIP",
    description: "Asesoría personalizada, corte, limpieza facial, bebida de cortesía y masaje relajante."
  },
  {
    id: "ritual-barba",
    name: "Ritual de Barba & Toalla Caliente",
    category: "Barba",
    duration: 30,
    price: 20000,
    badge: "",
    description: "Afeitado tradicional con vapor, toalla caliente, aceites esenciales y bálsamo hidratante."
  },
  {
    id: "limpieza-facial",
    name: "Limpieza Facial Profunda",
    category: "Limpieza Facial",
    duration: 60,
    price: 50000,
    badge: "",
    description: "Exfoliación, mascarilla negra purificante, vaporización e hidratación facial."
  },
  {
    id: "ondulaciones",
    name: "Ondulaciones Semi Permanentes",
    category: "Color y Estilo",
    duration: 60,
    price: 220000,
    badge: "Tendencia",
    description: "Texturizado y ondas semi permanentes de larga duración con productos profesionales."
  },
  {
    id: "diseno-color",
    name: "Diseño de Color",
    category: "Color y Estilo",
    duration: 300,
    price: 200000,
    badge: "",
    description: "Decoloración cuidada, mechas, platinado o color fantasía con protección capilar."
  }
];

const BARBERS = [
  {
    id: "any",
    name: "Cualquier Barbero",
    role: "Primera disponibilidad",
    rating: "5.0",
    experience: "Equipo certificado",
    initials: "★"
  },
  {
    id: "andres",
    name: "Andrés Silva",
    role: "Master Fade & Diseños",
    rating: "5.0",
    experience: "7 años de experiencia",
    initials: "AS"
  },
  {
    id: "mateo",
    name: "Mateo Rojas",
    role: "Barba & Ritual Clásico",
    rating: "4.9",
    experience: "5 años de experiencia",
    initials: "MR"
  },
  {
    id: "santiago",
    name: "Santiago Peña",
    role: "Colorimetría & Ondulaciones",
    rating: "5.0",
    experience: "6 años de experiencia",
    initials: "SP"
  }
];

const GALLERY = [
  {
    title: "Mid Fade Texturizado",
    category: "Cortes",
    img: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80"
  },
  {
    title: "Ritual de Barba con Navaja",
    category: "Barba",
    img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"
  },
  {
    title: "Low Taper & Perfilado",
    category: "Cortes",
    img: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80"
  },
  {
    title: "Limpieza Facial Black Mask",
    category: "Facial",
    img: "https://images.unsplash.com/photo-1512690459411-b9245aed614b?auto=format&fit=crop&w=800&q=80"
  },
  {
    title: "Estilo Clásico Ejecutivo",
    category: "Cortes",
    img: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80"
  },
  {
    title: "Diseño de Barba Premium",
    category: "Barba",
    img: "https://images.unsplash.com/photo-1532710093739-9470acff878f?auto=format&fit=crop&w=800&q=80"
  }
];

const DEFAULT_REVIEWS = [
  {
    name: "Juan Sebastián",
    stars: 5,
    date: "Hace 2 días",
    comment: "Excelente atención y puntualidad. El corte premium vale totalmente la pena."
  },
  {
    name: "Camilo Torres",
    stars: 5,
    date: "Hace 1 semana",
    comment: "Muy buena asesoría para el tipo de rostro y el ambiente de la barbería es top."
  },
  {
    name: "Felipe Hernández",
    stars: 5,
    date: "Hace 2 semanas",
    comment: "La limpieza facial y el perfilado de barba quedaron impecables. 100% recomendados."
  }
];

const TIME_SLOTS = {
  Mañana: ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM"],
  Tarde: ["02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"],
  Noche: ["06:00 PM", "07:00 PM"]
};

// =========================================================
// ESTADO GLOBAL
// =========================================================
const state = {
  selectedServices: [],
  activeCategory: "Todos",
  searchQuery: "",
  galleryCategory: "Todos",
  currentStep: 1,
  selectedBarber: BARBERS[0],
  selectedDate: null,
  selectedTime: null,
  rescheduleId: null,
  lastConfirmedBooking: null,
  following: localStorage.getItem("pb_following") === "true",
  followers: Number(localStorage.getItem("pb_followers")) || 482,
  appointments: JSON.parse(localStorage.getItem("pb_appointments") || "[]"),
  reviews: JSON.parse(localStorage.getItem("pb_reviews") || "null") || DEFAULT_REVIEWS
};

// =========================================================
// UTILIDADES
// =========================================================
function formatCOP(amount) {
  return "$ " + Number(amount).toLocaleString("es-CO");
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} h ${m} min` : `${h} ${h === 1 ? "hora" : "horas"}`;
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}

function generateBookingCode() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PB-2026-${rand}`;
}

function getNext14Days() {
  const days = [];
  const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  const today = new Date();

  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      iso: d.toISOString().split("T")[0],
      dayName: i === 0 ? "Hoy" : dayNames[d.getDay()],
      dayNum: d.getDate(),
      month: monthNames[d.getMonth()],
      label: `${dayNames[d.getDay()]} ${d.getDate()} ${monthNames[d.getMonth()]}`
    });
  }
  return days;
}

// =========================================================
// RENDER: SERVICIOS Y CATEGORÍAS
// =========================================================
function renderCategoryChips() {
  const container = document.getElementById("categoryChips");
  const categories = ["Todos", ...new Set(SERVICES.map((s) => s.category))];

  container.innerHTML = categories
    .map((cat) => {
      const active = state.activeCategory === cat;
      return `
        <button
          type="button"
          data-cat="${cat}"
          class="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
            active
              ? "bg-gold border-gold text-obsidian"
              : "bg-charcoal border-white/10 text-gray-300 hover:border-gold/50 hover:text-white"
          }"
        >
          ${cat}
        </button>
      `;
    })
    .join("");

  container.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCategory = btn.dataset.cat;
      renderCategoryChips();
      renderServices();
    });
  });
}

function renderServices() {
  const container = document.getElementById("servicesList");
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = SERVICES.filter((s) => {
    const matchCat = state.activeCategory === "Todos" || s.category === state.activeCategory;
    const matchQuery =
      s.name.toLowerCase().includes(query) ||
      s.description.toLowerCase().includes(query) ||
      s.category.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="bg-charcoal border border-white/10 rounded-2xl p-8 text-center text-gray-400 text-sm">
        No encontramos servicios que coincidan con tu búsqueda.
      </div>
    `;
    return;
  }

  container.innerHTML = filtered
    .map((s) => {
      const isSelected = state.selectedServices.some((item) => item.id === s.id);
      return `
        <article class="bg-charcoal border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
          isSelected
            ? "border-gold bg-gradient-to-r from-gold/10 to-charcoal"
            : "border-white/10 hover:border-gold/40"
        }">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-[11px] font-bold uppercase tracking-wider text-gold">${s.category}</span>
              ${
                s.badge
                  ? `<span class="px-2 py-0.5 rounded-full bg-gold/15 text-gold-light text-[10px] font-semibold">${s.badge}</span>`
                  : ""
              }
            </div>
            <h3 class="text-base sm:text-lg font-bold text-white">${s.name}</h3>
            <p class="text-sm text-gray-400">${s.description}</p>
            <div class="inline-flex items-center gap-1.5 text-xs text-gray-400 pt-1">
              <i data-lucide="clock" class="w-3.5 h-3.5 text-gold"></i>
              <span>${formatDuration(s.duration)}</span>
            </div>
          </div>

          <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
            <span class="text-lg font-bold text-gold-light">${formatCOP(s.price)}</span>
            <button
              type="button"
              data-toggle-service="${s.id}"
              class="px-4 py-2 rounded-xl text-xs font-bold transition ${
                isSelected
                  ? "bg-slatecard border border-gold text-gold-light"
                  : "bg-gradient-to-r from-gold to-gold-light text-obsidian hover:brightness-110"
              }"
            >
              ${isSelected ? "✓ Agregado" : "+ Agregar"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll("[data-toggle-service]").forEach((btn) => {
    btn.addEventListener("click", () => toggleService(btn.dataset.toggleService));
  });

  refreshIcons();
}

function toggleService(serviceId) {
  const exists = state.selectedServices.find((s) => s.id === serviceId);
  if (exists) {
    state.selectedServices = state.selectedServices.filter((s) => s.id !== serviceId);
  } else {
    const service = SERVICES.find((s) => s.id === serviceId);
    if (service) state.selectedServices.push(service);
  }
  renderServices();
  renderSummary();
}

function renderSummary() {
  const itemsEl = document.getElementById("summaryItems");
  const countBadge = document.getElementById("summaryCountBadge");
  const durationEl = document.getElementById("summaryDuration");
  const priceEl = document.getElementById("summaryPrice");
  const startBtn = document.getElementById("btnStartBooking");

  const mobileBar = document.getElementById("mobileCartBar");
  const mobileCount = document.getElementById("mobileCartCount");
  const mobileTotal = document.getElementById("mobileCartTotal");

  const count = state.selectedServices.length;
  const totalDuration = state.selectedServices.reduce((acc, s) => acc + s.duration, 0);
  const totalPrice = state.selectedServices.reduce((acc, s) => acc + s.price, 0);

  countBadge.textContent = `${count} ${count === 1 ? "servicio" : "servicios"}`;
  durationEl.textContent = formatDuration(totalDuration);
  priceEl.textContent = formatCOP(totalPrice);
  mobileCount.textContent = `${count} ${count === 1 ? "servicio" : "servicios"}`;
  mobileTotal.textContent = formatCOP(totalPrice);

  if (count === 0) {
    itemsEl.innerHTML = `
      <div class="text-center py-6">
        <p class="text-sm text-gray-400 font-medium">Aún no has agregado servicios.</p>
        <p class="text-xs text-gray-500 mt-1">Haz clic en "+ Agregar" en el catálogo.</p>
      </div>
    `;
    startBtn.disabled = true;
    mobileBar.classList.add("hidden");
    mobileBar.classList.remove("flex");
  } else {
    itemsEl.innerHTML = state.selectedServices
      .map(
        (s) => `
        <div class="flex items-center justify-between gap-3 bg-obsidian/70 border border-white/5 rounded-xl p-3">
          <div>
            <p class="text-sm font-semibold text-white">${s.name}</p>
            <p class="text-xs text-gray-400">${formatDuration(s.duration)}</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-sm font-bold text-gold-light">${formatCOP(s.price)}</span>
            <button type="button" data-remove-id="${s.id}" class="text-gray-500 hover:text-red-400 transition" title="Quitar">✕</button>
          </div>
        </div>
      `
      )
      .join("");

    itemsEl.querySelectorAll("[data-remove-id]").forEach((btn) => {
      btn.addEventListener("click", () => toggleService(btn.dataset.removeId));
    });

    startBtn.disabled = false;
    mobileBar.classList.remove("hidden");
    mobileBar.classList.add("flex");
  }
}

// =========================================================
// RENDER: EQUIPO, GALERÍA Y RESEÑAS
// =========================================================
function renderTeam() {
  const grid = document.getElementById("teamGrid");
  grid.innerHTML = BARBERS.filter((b) => b.id !== "any")
    .map(
      (b) => `
      <div class="bg-charcoal border border-white/10 rounded-2xl p-6 text-center hover:border-gold/40 transition">
        <div class="w-16 h-16 mx-auto rounded-full bg-gold/15 border-2 border-gold flex items-center justify-center font-serif text-xl font-bold text-gold-light mb-4">
          ${b.initials}
        </div>
        <h3 class="text-lg font-bold text-white">${b.name}</h3>
        <p class="text-sm text-gold mt-0.5">${b.role}</p>
        <p class="text-xs text-gray-400 mt-1">${b.experience}</p>
        <div class="inline-flex items-center gap-1 mt-3 px-3 py-1 rounded-full bg-obsidian border border-white/10 text-xs font-semibold text-gold-light">
          ★ ${b.rating}
        </div>
      </div>
    `
    )
    .join("");
}

function renderGallery() {
  const filtersEl = document.getElementById("galleryFilters");
  const gridEl = document.getElementById("galleryGrid");
  const cats = ["Todos", ...new Set(GALLERY.map((g) => g.category))];

  filtersEl.innerHTML = cats
    .map((c) => {
      const active = state.galleryCategory === c;
      return `
        <button
          type="button"
          data-gcat="${c}"
          class="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
            active
              ? "bg-gold border-gold text-obsidian"
              : "bg-charcoal border-white/10 text-gray-300 hover:border-gold/50"
          }"
        >
          ${c}
        </button>
      `;
    })
    .join("");

  filtersEl.querySelectorAll("[data-gcat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.galleryCategory = btn.dataset.gcat;
      renderGallery();
    });
  });

  const filtered =
    state.galleryCategory === "Todos"
      ? GALLERY
      : GALLERY.filter((g) => g.category === state.galleryCategory);

  gridEl.innerHTML = filtered
    .map(
      (item) => `
      <div class="group relative overflow-hidden rounded-2xl border border-white/10 bg-charcoal">
        <img src="${item.img}" alt="${item.title}" class="w-full h-56 object-cover group-hover:scale-105 transition duration-500" />
        <div class="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent"></div>
        <div class="absolute bottom-3 left-4 right-4">
          <span class="text-[10px] font-bold uppercase tracking-wider text-gold">${item.category}</span>
          <h4 class="text-sm font-bold text-white">${item.title}</h4>
        </div>
      </div>
    `
    )
    .join("");
}

function renderReviews() {
  const list = document.getElementById("reviewsList");
  const countEl = document.getElementById("reviewCount");
  const avgEl = document.getElementById("avgRating");

  countEl.textContent = 125 + state.reviews.length;
  const avg =
    state.reviews.reduce((sum, r) => sum + Number(r.stars), 0) / state.reviews.length;
  avgEl.textContent = avg.toFixed(1);

  list.innerHTML = state.reviews
    .map(
      (r) => `
      <article class="bg-charcoal border border-white/10 rounded-2xl p-5">
        <div class="flex items-center justify-between mb-2">
          <div>
            <strong class="text-white text-sm">${r.name}</strong>
            <span class="text-xs text-gray-500 ml-2">${r.date}</span>
          </div>
          <span class="text-gold text-sm tracking-widest">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span>
        </div>
        <p class="text-sm text-gray-300">${r.comment}</p>
      </article>
    `
    )
    .join("");
}

// =========================================================
// MODAL DE RESERVA (4 PASOS)
// =========================================================
function openBookingModal(rescheduleBooking = null) {
  if (rescheduleBooking) {
    state.rescheduleId = rescheduleBooking.code;
    state.selectedServices = rescheduleBooking.services;
    state.selectedBarber =
      BARBERS.find((b) => b.name === rescheduleBooking.barber) || BARBERS[0];
    document.getElementById("clientName").value = rescheduleBooking.clientName;
    document.getElementById("clientPhone").value = rescheduleBooking.clientPhone;
    document.getElementById("clientEmail").value = rescheduleBooking.clientEmail || "";
    document.getElementById("paymentMethod").value = rescheduleBooking.paymentMethod;
    document.getElementById("clientNotes").value = rescheduleBooking.notes || "";
    document.getElementById("rescheduleBanner").classList.remove("hidden");
    renderServices();
    renderSummary();
  } else {
    state.rescheduleId = null;
    document.getElementById("rescheduleBanner").classList.add("hidden");
  }

  state.currentStep = 1;
  state.selectedDate = getNext14Days()[0];
  state.selectedTime = null;

  renderBarberOptions();
  renderDateSelector();
  renderTimeSlots();
  updateModalStep();

  const modal = document.getElementById("bookingModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  refreshIcons();
}

function closeBookingModal() {
  const modal = document.getElementById("bookingModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function renderBarberOptions() {
  const container = document.getElementById("barberSelector");
  container.innerHTML = BARBERS.map((b) => {
    const selected = state.selectedBarber.id === b.id;
    return `
      <button
        type="button"
        data-barber-id="${b.id}"
        class="p-4 rounded-xl border text-center transition ${
          selected
            ? "bg-gold/15 border-gold"
            : "bg-obsidian border-white/10 hover:border-gold/50"
        }"
      >
        <div class="w-12 h-12 mx-auto rounded-full bg-charcoal border border-gold/60 flex items-center justify-center font-serif font-bold text-gold-light mb-2">
          ${b.initials}
        </div>
        <strong class="block text-sm text-white">${b.name}</strong>
        <span class="block text-xs text-gray-400 mt-0.5">${b.role}</span>
      </button>
    `;
  }).join("");

  container.querySelectorAll("[data-barber-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedBarber = BARBERS.find((b) => b.id === btn.dataset.barberId);
      renderBarberOptions();
    });
  });
}

function renderDateSelector() {
  const days = getNext14Days();
  const container = document.getElementById("dateSelector");

  container.innerHTML = days
    .map((d) => {
      const selected = state.selectedDate && state.selectedDate.iso === d.iso;
      return `
        <button
          type="button"
          data-iso="${d.iso}"
          class="min-w-[72px] py-2.5 px-2 rounded-xl border text-center shrink-0 transition ${
            selected
              ? "bg-gold border-gold text-obsidian"
              : "bg-obsidian border-white/10 text-gray-200 hover:border-gold/50"
          }"
        >
          <span class="block text-[11px] uppercase ${selected ? "text-obsidian/80" : "text-gray-400"}">${d.dayName}</span>
          <strong class="block text-lg leading-tight">${d.dayNum}</strong>
          <span class="block text-[11px] ${selected ? "text-obsidian/80" : "text-gray-400"}">${d.month}</span>
        </button>
      `;
    })
    .join("");

  container.querySelectorAll("[data-iso]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedDate = days.find((d) => d.iso === btn.dataset.iso);
      renderDateSelector();
    });
  });
}

function renderTimeSlots() {
  const container = document.getElementById("timeSlotsContainer");
  container.innerHTML = Object.entries(TIME_SLOTS)
    .map(
      ([period, slots]) => `
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">${period}</p>
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
          ${slots
            .map((time) => {
              const selected = state.selectedTime === time;
              return `
                <button
                  type="button"
                  data-time="${time}"
                  class="py-2 rounded-lg text-xs font-semibold border transition ${
                    selected
                      ? "bg-gold border-gold text-obsidian"
                      : "bg-obsidian border-white/10 text-gray-200 hover:border-gold/50"
                  }"
                >
                  ${time}
                </button>
              `;
            })
            .join("")}
        </div>
      </div>
    `
    )
    .join("");

  container.querySelectorAll("[data-time]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedTime = btn.dataset.time;
      renderTimeSlots();
    });
  });
}

function updateModalStep() {
  document.querySelectorAll(".step-pane").forEach((pane, idx) => {
    const isActive = idx + 1 === state.currentStep;
    pane.classList.toggle("hidden", !isActive);
    pane.classList.toggle("active", isActive);
  });

  document.querySelectorAll(".step-item").forEach((el) => {
    const stepNum = Number(el.dataset.step);
    el.classList.toggle("active", stepNum === state.currentStep);
    el.classList.toggle("done", stepNum < state.currentStep);
  });

  const footer = document.getElementById("modalFooter");
  const prevBtn = document.getElementById("btnPrevStep");
  const nextBtn = document.getElementById("btnNextStep");

  if (state.currentStep === 4) {
    footer.classList.add("hidden");
  } else {
    footer.classList.remove("hidden");
    prevBtn.style.visibility = state.currentStep === 1 ? "hidden" : "visible";
    nextBtn.textContent = state.currentStep === 3 ? "Confirmar Reserva ✓" : "Siguiente →";
  }

  if (state.currentStep === 3) {
    const total = state.selectedServices.reduce((acc, s) => acc + s.price, 0);
    document.getElementById("step3Summary").innerHTML = `
      <p><strong class="text-white">Servicios:</strong> ${state.selectedServices.map((s) => s.name).join(", ")}</p>
      <p class="mt-1"><strong class="text-white">Barbero:</strong> ${state.selectedBarber.name} · <strong class="text-white">Fecha:</strong> ${state.selectedDate.label} (${state.selectedTime})</p>
      <p class="mt-1"><strong class="text-white">Total:</strong> <span class="text-gold-light font-bold">${formatCOP(total)}</span></p>
    `;
  }
}

function confirmBooking() {
  const name = document.getElementById("clientName").value.trim();
  const phone = document.getElementById("clientPhone").value.trim();
  const email = document.getElementById("clientEmail").value.trim();
  const paymentMethod = document.getElementById("paymentMethod").value;
  const notes = document.getElementById("clientNotes").value.trim();

  if (!name || !phone) {
    showToast("Por favor ingresa tu nombre y número de WhatsApp.");
    return;
  }

  const totalPrice = state.selectedServices.reduce((acc, s) => acc + s.price, 0);
  const totalDuration = state.selectedServices.reduce((acc, s) => acc + s.duration, 0);

  const booking = {
    code: state.rescheduleId || generateBookingCode(),
    services: [...state.selectedServices],
    barber: state.selectedBarber.name,
    dateLabel: state.selectedDate.label,
    dateIso: state.selectedDate.iso,
    time: state.selectedTime,
    clientName: name,
    clientPhone: phone,
    clientEmail: email,
    paymentMethod,
    notes,
    totalPrice,
    totalDuration
  };

  if (state.rescheduleId) {
    state.appointments = state.appointments.map((a) =>
      a.code === state.rescheduleId ? booking : a
    );
  } else {
    state.appointments.unshift(booking);
  }

  localStorage.setItem("pb_appointments", JSON.stringify(state.appointments));
  state.lastConfirmedBooking = booking;

  document.getElementById("ticketCode").textContent = booking.code;
  document.getElementById("ticketDetails").innerHTML = `
    <div class="flex justify-between"><span class="text-gray-400">Cliente</span><strong class="text-white">${booking.clientName}</strong></div>
    <div class="flex justify-between"><span class="text-gray-400">Servicios</span><strong class="text-white text-right">${booking.services.map((s) => s.name).join(", ")}</strong></div>
    <div class="flex justify-between"><span class="text-gray-400">Barbero</span><strong class="text-white">${booking.barber}</strong></div>
    <div class="flex justify-between"><span class="text-gray-400">Fecha y Hora</span><strong class="text-white">${booking.dateLabel} · ${booking.time}</strong></div>
    <div class="flex justify-between"><span class="text-gray-400">Pago en sede</span><strong class="text-white">${booking.paymentMethod}</strong></div>
    <div class="flex justify-between pt-2 border-t border-white/10"><span class="text-gray-400">Total</span><strong class="text-gold-light text-base">${formatCOP(booking.totalPrice)}</strong></div>
  `;

  state.currentStep = 4;
  updateModalStep();
  updateAppointmentsUI();
  refreshIcons();
  showToast(state.rescheduleId ? "Cita reprogramada con éxito." : "¡Reserva confirmada!");
}

function openWhatsappConfirmation(booking) {
  const servicesText = booking.services.map((s) => s.name).join(", ");
  const message =
    `Hola *Proyecto Barbería* 💈, acabo de agendar mi cita:%0A%0A` +
    `📌 *Código:* ${booking.code}%0A` +
    `👤 *Cliente:* ${booking.clientName}%0A` +
    `✂️ *Servicios:* ${servicesText}%0A` +
    `🧔 *Barbero:* ${booking.barber}%0A` +
    `📅 *Fecha:* ${booking.dateLabel} a las ${booking.time}%0A` +
    `💳 *Pago:* ${booking.paymentMethod}%0A` +
    `💰 *Total:* ${formatCOP(booking.totalPrice)}`;

  window.open(`https://wa.me/${BARBERSHOP_WHATSAPP}?text=${message}`, "_blank");
}

// =========================================================
// MIS CITAS (DRAWER)
// =========================================================
function updateAppointmentsUI() {
  document.getElementById("appointmentsBadge").textContent = state.appointments.length;
  document.getElementById("bookingCount").textContent = `+${(1240 + state.appointments.length).toLocaleString("en-US")}`;

  const list = document.getElementById("appointmentsList");
  if (state.appointments.length === 0) {
    list.innerHTML = `<p class="text-center text-sm text-gray-400 py-10">No tienes citas guardadas todavía.</p>`;
    return;
  }

  list.innerHTML = state.appointments
    .map(
      (a) => `
      <div class="bg-obsidian border border-white/10 rounded-xl p-4 space-y-2">
        <div class="flex items-center justify-between">
          <span class="font-serif text-sm font-bold text-gold-light">${a.code}</span>
          <strong class="text-sm text-white">${formatCOP(a.totalPrice)}</strong>
        </div>
        <p class="text-sm font-semibold text-white">${a.services.map((s) => s.name).join(", ")}</p>
        <p class="text-xs text-gray-400">📅 ${a.dateLabel} · ${a.time}</p>
        <p class="text-xs text-gray-400">🧔 ${a.barber} · 💳 ${a.paymentMethod}</p>
        <div class="flex gap-2 pt-2">
          <button type="button" data-reschedule="${a.code}" class="flex-1 py-2 rounded-lg bg-slatecard border border-white/10 hover:border-gold/50 text-xs font-semibold text-white">
            🔄 Reprogramar
          </button>
          <button type="button" data-cancel="${a.code}" class="px-3 py-2 rounded-lg bg-red-500/15 border border-red-500/30 hover:bg-red-500 text-xs font-semibold text-red-300 hover:text-white transition">
            Cancelar
          </button>
        </div>
      </div>
    `
    )
    .join("");

  list.querySelectorAll("[data-reschedule]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const booking = state.appointments.find((a) => a.code === btn.dataset.reschedule);
      if (booking) {
        const drawer = document.getElementById("appointmentsDrawer");
        drawer.classList.add("hidden");
        drawer.classList.remove("flex");
        openBookingModal(booking);
      }
    });
  });

  list.querySelectorAll("[data-cancel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.appointments = state.appointments.filter((a) => a.code !== btn.dataset.cancel);
      localStorage.setItem("pb_appointments", JSON.stringify(state.appointments));
      updateAppointmentsUI();
      showToast("Cita cancelada correctamente.");
    });
  });
}

// =========================================================
// EVENTOS GLOBALES
// =========================================================
function updateFollowUI() {
  document.getElementById("followText").textContent = state.following ? "Siguiendo" : "Seguir";
  document.getElementById("followersCount").textContent = state.followers;
}

function initEvents() {
  document.getElementById("serviceSearch").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderServices();
  });

  document.getElementById("btnFollow").addEventListener("click", () => {
    state.following = !state.following;
    state.followers += state.following ? 1 : -1;
    localStorage.setItem("pb_following", String(state.following));
    localStorage.setItem("pb_followers", String(state.followers));
    updateFollowUI();
    showToast(state.following ? "Ahora sigues a Proyecto Barbería." : "Dejaste de seguir a Proyecto Barbería.");
  });

  document.getElementById("btnShare").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Enlace copiado al portapapeles.");
    } catch {
      showToast("Comparte esta página: " + window.location.href);
    }
  });

  document.getElementById("btnDirectWhatsapp").addEventListener("click", () => {
    window.open(`https://wa.me/${BARBERSHOP_WHATSAPP}?text=Hola%20Proyecto%20Barber%C3%ADa,%20quiero%20m%C3%A1s%20informaci%C3%B3n.`, "_blank");
  });

  document.getElementById("reviewForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("reviewName").value.trim();
    const stars = Number(document.getElementById("reviewStars").value);
    const comment = document.getElementById("reviewComment").value.trim();
    if (!name || !comment) return;

    state.reviews.unshift({ name, stars, date: "Ahora mismo", comment });
    localStorage.setItem("pb_reviews", JSON.stringify(state.reviews));
    renderReviews();
    e.target.reset();
    showToast("¡Gracias por compartir tu reseña!");
  });

  document.getElementById("btnStartBooking").addEventListener("click", () => openBookingModal());
  document.getElementById("btnMobileBooking").addEventListener("click", () => openBookingModal());
  document.getElementById("btnCloseBooking").addEventListener("click", closeBookingModal);
  document.getElementById("btnFinishBooking").addEventListener("click", () => {
    state.selectedServices = [];
    renderServices();
    renderSummary();
    closeBookingModal();
  });

  document.getElementById("btnPrevStep").addEventListener("click", () => {
    if (state.currentStep > 1) {
      state.currentStep--;
      updateModalStep();
    }
  });

  document.getElementById("btnNextStep").addEventListener("click", () => {
    if (state.currentStep === 2 && !state.selectedTime) {
      showToast("Selecciona un horario disponible para continuar.");
      return;
    }
    if (state.currentStep === 3) {
      confirmBooking();
      return;
    }
    if (state.currentStep < 3) {
      state.currentStep++;
      updateModalStep();
    }
  });

  document.getElementById("btnSendWhatsapp").addEventListener("click", () => {
    if (state.lastConfirmedBooking) {
      openWhatsappConfirmation(state.lastConfirmedBooking);
    }
  });

  document.getElementById("btnOpenAppointments").addEventListener("click", () => {
    const drawer = document.getElementById("appointmentsDrawer");
    drawer.classList.remove("hidden");
    drawer.classList.add("flex");
  });

  document.getElementById("btnCloseDrawer").addEventListener("click", () => {
    const drawer = document.getElementById("appointmentsDrawer");
    drawer.classList.add("hidden");
    drawer.classList.remove("flex");
  });
}

// Arranque
document.addEventListener("DOMContentLoaded", () => {
  updateFollowUI();
  renderCategoryChips();
  renderServices();
  renderSummary();
  renderTeam();
  renderGallery();
  renderReviews();
  updateAppointmentsUI();
  initEvents();
  refreshIcons();
});
