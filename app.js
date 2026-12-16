
const SERVICES = [
  {
    id: "corte-sencillo",
    name: "Corte Sencillo",
    category: "Cortes",
    duration: 40,
    price: 25000,
    description: "Corte clásico o degradado (fade) con asesoría personalizada y peinado final."
  },
  {
    id: "corte-barba",
    name: "Corte + Barba",
    category: "Cortes",
    duration: 50,
    price: 35000,
    description: "Corte personalizado más perfilado, rebaje y delineado de barba con navaja."
  },
  {
    id: "corte-premium",
    name: "Corte Premium VIP",
    category: "Combos VIP",
    duration: 120,
    price: 70000,
    description: "Asesoría personalizada, corte, limpieza facial, bebida de cortesía y masaje relajante."
  },
  {
    id: "ritual-barba",
    name: "Ritual de Barba & Toalla Caliente",
    category: "Barba",
    duration: 30,
    price: 20000,
    description: "Afeitado tradicional con vapor, toalla caliente, aceites esenciales y bálsamo hidratante."
  },
  {
    id: "limpieza-facial",
    name: "Limpieza Facial Profunda",
    category: "Limpieza Facial",
    duration: 60,
    price: 50000,
    description: "Exfoliación, mascarilla negra purificante, vaporización e hidratación facial."
  },
  {
    id: "ondulaciones",
    name: "Ondulaciones Semi Permanentes",
    category: "Color y Estilo",
    duration: 60,
    price: 220000,
    description: "Texturizado y ondas semi permanentes de larga duración con productos profesionales."
  },
  {
    id: "diseno-color",
    name: "Diseño de Color",
    category: "Color y Estilo",
    duration: 300,
    price: 200000,
    description: "Decoloración cuidada, mechas, platinado o color fantasía con protección capilar."
  }
];

const BARBERS = [
  { id: "any", name: "Cualquier Barbero", role: "Primera disponibilidad", rating: "5.0", initials: "★" },
  { id: "andres", name: "Andrés Silva", role: "Master Fade & Diseños", rating: "5.0", initials: "AS" },
  { id: "mateo", name: "Mateo Rojas", role: "Barba & Ritual Clásico", rating: "4.9", initials: "MR" },
  { id: "santiago", name: "Santiago Peña", role: "Colorimetría & Ondulaciones", rating: "5.0", initials: "SP" }
];

const GALLERY = [
  { title: "Mid Fade Texturizado", category: "Cortes", icon: "✂️" },
  { title: "Barba Perfilada con Navaja", category: "Barba", icon: "🪒" },
  { title: "Platinado Profesional", category: "Color", icon: "🎨" },
  { title: "Limpieza Facial Black Mask", category: "Facial", icon: "✨" },
  { title: "Low Taper + Diseño", category: "Cortes", icon: "💈" },
  { title: "Ondulaciones Naturales", category: "Color", icon: "🌊" }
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
// ESTADO DE LA APLICACIÓN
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
  followers: Number(localStorage.getItem("pb_followers")) || 35,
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
    .map(
      (cat) => `
      <button
        type="button"
        class="chip ${state.activeCategory === cat ? "active" : ""}"
        data-cat="${cat}"
      >${cat}</button>`
    )
    .join("");

  container.querySelectorAll(".chip").forEach((btn) => {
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
    container.innerHTML = `<div class="card empty-state">No encontramos servicios que coincidan con tu búsqueda.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((service) => {
      const isSelected = state.selectedServices.some((item) => item.id === service.id);
      return `
        <article class="service-card ${isSelected ? "selected" : ""}">
          <div class="service-info">
            <span class="service-tag">${service.category}</span>
            <h3>${service.name}</h3>
            <p class="service-desc">${service.description}</p>
            <div class="service-meta">⏱️ ${formatDuration(service.duration)}</div>
          </div>
          <div class="service-action">
            <span class="service-price">${formatCOP(service.price)}</span>
            <button
              type="button"
              class="btn btn-sm ${isSelected ? "btn-outline" : "btn-gold"}"
              data-toggle-service="${service.id}"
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
  const durationEl = document.getElementById("summaryDuration");
  const priceEl = document.getElementById("summaryPrice");
  const startBtn = document.getElementById("btnStartBooking");

  const mobileBar = document.getElementById("mobileCartBar");
  const mobileCount = document.getElementById("mobileCartCount");
  const mobileTotal = document.getElementById("mobileCartTotal");

  const totalDuration = state.selectedServices.reduce((acc, s) => acc + s.duration, 0);
  const totalPrice = state.selectedServices.reduce((acc, s) => acc + s.price, 0);

  if (state.selectedServices.length === 0) {
    itemsEl.innerHTML = `<p class="empty-state">Aún no has seleccionado ningún servicio.</p>`;
    startBtn.disabled = true;
    mobileBar.classList.add("hidden");
  } else {
    itemsEl.innerHTML = state.selectedServices
      .map(
        (s) => `
        <div class="summary-item">
          <div>
            <strong>${s.name}</strong>
            <small>${formatDuration(s.duration)}</small>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span>${formatCOP(s.price)}</span>
            <button class="remove-mini" type="button" data-remove-id="${s.id}" title="Quitar">✕</button>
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
  }

  durationEl.textContent = formatDuration(totalDuration);
  priceEl.textContent = formatCOP(totalPrice);
  mobileCount.textContent = `${state.selectedServices.length} ${
    state.selectedServices.length === 1 ? "servicio" : "servicios"
  }`;
  mobileTotal.textContent = formatCOP(totalPrice);
}

// =========================================================
// RENDER: EQUIPO, GALERÍA Y RESEÑAS
// =========================================================
function renderTeam() {
  const grid = document.getElementById("teamGrid");
  grid.innerHTML = BARBERS.filter((b) => b.id !== "any")
    .map(
      (b) => `
      <div class="card team-card">
        <div class="barber-avatar">${b.initials}</div>
        <h3>${b.name}</h3>
        <p class="muted" style="margin: 4px 0 8px;">${b.role}</p>
        <span class="verified-badge">★ ${b.rating}</span>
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
    .map(
      (c) => `
      <button type="button" class="chip ${state.galleryCategory === c ? "active" : ""}" data-gcat="${c}">
        ${c}
      </button>`
    )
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
      <div class="gallery-item">
        <div class="gallery-visual">${item.icon}</div>
        <div class="gallery-caption">
          <strong>${item.title}</strong>
          <span>${item.category}</span>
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

  countEl.textContent = 44 + state.reviews.length;
  const avg =
    state.reviews.reduce((sum, r) => sum + Number(r.stars), 0) / state.reviews.length;
  avgEl.textContent = avg.toFixed(1);

  list.innerHTML = state.reviews
    .map(
      (r) => `
      <article class="card">
        <div class="review-card-head">
          <div>
            <strong>${r.name}</strong>
            <span class="muted" style="margin-left:8px;">${r.date}</span>
          </div>
          <span class="stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span>
        </div>
        <p class="muted">${r.comment}</p>
      </article>
    `
    )
    .join("");
}

// =========================================================
// FLUJO DE RESERVA (MODAL 4 PASOS)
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

  document.getElementById("bookingModal").classList.remove("hidden");
}

function closeBookingModal() {
  document.getElementById("bookingModal").classList.add("hidden");
}

function renderBarberOptions() {
  const container = document.getElementById("barberSelector");
  container.innerHTML = BARBERS.map(
    (b) => `
    <div class="barber-option ${state.selectedBarber.id === b.id ? "selected" : ""}" data-barber-id="${b.id}">
      <div class="barber-avatar" style="width:52px;height:52px;font-size:1.1rem;">${b.initials}</div>
      <strong>${b.name}</strong>
      <p class="muted" style="font-size:0.8rem;margin-top:4px;">${b.role}</p>
    </div>
  `
  ).join("");

  container.querySelectorAll("[data-barber-id]").forEach((el) => {
    el.addEventListener("click", () => {
      state.selectedBarber = BARBERS.find((b) => b.id === el.dataset.barberId);
      renderBarberOptions();
    });
  });
}

function renderDateSelector() {
  const days = getNext14Days();
  const container = document.getElementById("dateSelector");

  container.innerHTML = days
    .map(
      (d) => `
      <button
        type="button"
        class="date-card ${state.selectedDate && state.selectedDate.iso === d.iso ? "selected" : ""}"
        data-iso="${d.iso}"
      >
        <span>${d.dayName}</span>
        <strong>${d.dayNum}</strong>
        <span>${d.month}</span>
      </button>
    `
    )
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
        <div class="time-group-title">${period}</div>
        <div class="time-grid">
          ${slots
            .map(
              (time) => `
            <button
              type="button"
              class="time-btn ${state.selectedTime === time ? "selected" : ""}"
              data-time="${time}"
            >${time}</button>`
            )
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

function renderStep3Summary() {
  const total = state.selectedServices.reduce((acc, s) => acc + s.price, 0);
  const el = document.getElementById("step3Summary");
  el.innerHTML = `
    <strong>Resumen:</strong> ${state.selectedServices.map((s) => s.name).join(", ")}<br />
    <strong>Barbero:</strong> ${state.selectedBarber.name} •
    <strong>Fecha:</strong> ${state.selectedDate.label} a las ${state.selectedTime}<br />
    <strong>Total:</strong> <span style="color:var(--gold-light);font-weight:700;">${formatCOP(total)}</span>
  `;
}

function updateModalStep() {
  document.querySelectorAll(".step-pane").forEach((pane, idx) => {
    pane.classList.toggle("active", idx + 1 === state.currentStep);
  });

  document.querySelectorAll(".stepper .step").forEach((stepEl) => {
    const stepNum = Number(stepEl.dataset.step);
    stepEl.classList.toggle("active", stepNum === state.currentStep);
    stepEl.classList.toggle("done", stepNum < state.currentStep);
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
    renderStep3Summary();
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
    <div class="ticket-row"><span class="muted">Cliente</span><strong>${booking.clientName}</strong></div>
    <div class="ticket-row"><span class="muted">Servicios</span><strong>${booking.services.map((s) => s.name).join(", ")}</strong></div>
    <div class="ticket-row"><span class="muted">Barbero</span><strong>${booking.barber}</strong></div>
    <div class="ticket-row"><span class="muted">Fecha y Hora</span><strong>${booking.dateLabel} • ${booking.time}</strong></div>
    <div class="ticket-row"><span class="muted">Pago en sede</span><strong>${booking.paymentMethod}</strong></div>
    <div class="ticket-row"><span class="muted">Total</span><strong style="color:var(--gold-light);">${formatCOP(booking.totalPrice)}</strong></div>
  `;

  state.currentStep = 4;
  updateModalStep();
  updateAppointmentsUI();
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
  document.getElementById("bookingCount").textContent = 778 + state.appointments.length;

  const list = document.getElementById("appointmentsList");
  if (state.appointments.length === 0) {
    list.innerHTML = `<p class="empty-state">No tienes citas guardadas todavía.</p>`;
    return;
  }

  list.innerHTML = state.appointments
    .map(
      (a) => `
      <div class="appointment-item">
        <div class="appointment-top">
          <span class="appointment-code">${a.code}</span>
          <strong>${formatCOP(a.totalPrice)}</strong>
        </div>
        <p><strong>${a.services.map((s) => s.name).join(", ")}</strong></p>
        <p class="muted">📅 ${a.dateLabel} • ${a.time}</p>
        <p class="muted">🧔 ${a.barber} • 💳 ${a.paymentMethod}</p>
        <div class="appointment-actions">
          <button type="button" class="btn btn-outline btn-sm" data-reschedule="${a.code}">
            🔄 Reprogramar
          </button>
          <button type="button" class="btn btn-danger btn-sm" data-cancel="${a.code}">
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
        document.getElementById("appointmentsDrawer").classList.add("hidden");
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
// EVENTOS GLOBALES E INICIALIZACIÓN
// =========================================================
function updateFollowUI() {
  const btn = document.getElementById("btnFollow");
  btn.innerHTML = `${state.following ? "✓ Siguiendo" : "+ Seguir"} <span id="followersCount" class="pill-count">${state.followers}</span>`;
}

function initEvents() {
  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  // Buscador
  document.getElementById("serviceSearch").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderServices();
  });

  // Limpiar carrito
  document.getElementById("btnClearCart").addEventListener("click", () => {
    state.selectedServices = [];
    renderServices();
    renderSummary();
  });

  // Seguir y Compartir
  document.getElementById("btnFollow").addEventListener("click", () => {
    state.following = !state.following;
    state.followers += state.following ? 1 : -1;
    localStorage.setItem("pb_following", String(state.following));
    localStorage.setItem("pb_followers", String(state.followers));
    updateFollowUI();
    showToast(state.following ? "Ahora sigues a Proyecto Barbería." : "Dejaste de seguir a Proyecto Barbería.");
  });

  document.getElementById("btnShare").addEventListener("click", async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Enlace copiado al portapapeles.");
    } catch {
      showToast("Comparte esta página: " + shareUrl);
    }
  });

  // WhatsApp directo en sección ubicación
  document.getElementById("btnDirectWhatsapp").addEventListener("click", () => {
    window.open(`https://wa.me/${BARBERSHOP_WHATSAPP}?text=Hola%20Proyecto%20Barber%C3%ADa,%20quiero%20m%C3%A1s%20informaci%C3%B3n.`, "_blank");
  });

  // Reseñas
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

  // Abrir/Cerrar Modal de Reserva
  document.getElementById("btnStartBooking").addEventListener("click", () => openBookingModal());
  document.getElementById("btnMobileBooking").addEventListener("click", () => openBookingModal());
  document.getElementById("btnCloseBooking").addEventListener("click", closeBookingModal);
  document.getElementById("btnFinishBooking").addEventListener("click", () => {
    state.selectedServices = [];
    renderServices();
    renderSummary();
    closeBookingModal();
  });

  // Navegación del stepper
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

  // Botón WhatsApp del Ticket
  document.getElementById("btnSendWhatsapp").addEventListener("click", () => {
    if (state.lastConfirmedBooking) {
      openWhatsappConfirmation(state.lastConfirmedBooking);
    }
  });

  // Drawer Mis Citas
  document.getElementById("btnOpenAppointments").addEventListener("click", () => {
    document.getElementById("appointmentsDrawer").classList.remove("hidden");
  });
  document.getElementById("btnCloseDrawer").addEventListener("click", () => {
    document.getElementById("appointmentsDrawer").classList.add("hidden");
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
});
