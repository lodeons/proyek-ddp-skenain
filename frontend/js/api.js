window.Skenain = {
  state: {
    token: localStorage.getItem("skenain_token") || null,
    user: null,
    hasProfile: false,
    profile: {
      skin_tone: "Medium",
      undertone: "Warm",
      height_cm: 165,
      weight_kg: 60,
      body_shape: "Pear",
      occasion: "Casual",
      preferred_styles: ["Minimal"],
      budget_range: "Rp 1.500.000 - Rp 3.000.000",
      budget_custom: 3000000,
      location: "Jakarta, Indonesia",
      temperature: "Warm",
      weather_condition: "Sunny",
    },
    currentView: "discover",
    previousView: "outfits",
    quizStep: 1,
    unitSystem: "metric",
    useWardrobe: false,
    seedOffset: 0,
    outfits: [],
    activeDetail: null,
    wardrobe: [],
    savedOutfits: [],
    spaceTab: "profile",
    librarySubTab: "wardrobe",
    dropdownOpen: false,
  },

  async api(path, options = {}) {
    const headers = Object.assign({}, options.headers || {});
    if (this.state.token) {
      headers["Authorization"] = `Bearer ${this.state.token}`;
    }
    if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Something went wrong. Please try again.");
    }
    return data;
  },

  toast(title, subtitle = "") {
    const el = document.getElementById("toast-root");
    document.getElementById("toast-title").textContent = title;
    const subEl = document.getElementById("toast-sub");
    subEl.textContent = subtitle;
    subEl.classList.toggle("hidden", !subtitle);
    el.classList.remove("hidden");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.add("hidden"), 3400);
  },

  closeModal() {
    document.getElementById("modal-root").innerHTML = "";
  },

  formatRupiah(amount) {
    return "Rp " + Number(amount || 0).toLocaleString("id-ID");
  },

  renderHeader() {
    const actions = document.getElementById("header-actions");
    const { user, currentView, dropdownOpen } = this.state;

    document.querySelectorAll(".nav-link").forEach((btn) => {
      const target = btn.getAttribute("data-nav");
      btn.classList.toggle(
        "active",
        (target === "discover" && currentView === "discover") ||
        (target === "outfits" && (currentView === "outfits" || currentView === "detail"))
      );
    });

    if (!user) {
      actions.innerHTML = `
        <button class="btn btn-ghost" onclick="Skenain.openAuthModal('login')">Log in</button>
        <button class="btn btn-primary btn-sm" onclick="Skenain.startQuiz()">Find my style ↗</button>
      `;
      return;
    }

    actions.innerHTML = `
      <button class="btn btn-outline btn-sm" onclick="Skenain.startQuiz()">
        ${currentView === "space" ? "Retake Style Quiz" : "Find my style ↗"}
      </button>
      <button class="avatar-trigger" onclick="Skenain.toggleUserMenu(event)">
        <span class="avatar-circle">${user.initial}</span>
        <span>▾</span>
      </button>
      ${dropdownOpen ? `
        <div class="dropdown-menu">
          <div class="dropdown-label">YOUR SPACE</div>
          <button class="dropdown-item" onclick="Skenain.openSpace('profile')">My profile</button>
          <button class="dropdown-item" onclick="Skenain.openSpace('library', 'wardrobe')">Library · My wardrobe</button>
          <button class="dropdown-item" onclick="Skenain.openSpace('library', 'saved')">Library · Saved outfits</button>
          <hr style="border:none;border-top:1px solid var(--border-hairline);margin:6px 0;" />
          <button class="dropdown-item danger" onclick="Skenain.logout()">Log out</button>
        </div>
      ` : ""}
    `;
  },

  toggleUserMenu(e) {
    e.stopPropagation();
    this.state.dropdownOpen = !this.state.dropdownOpen;
    this.renderHeader();
  },

  async navigate(viewName) {
    this.state.dropdownOpen = false;
    this.state.currentView = viewName;
    ["discover", "quiz", "outfits", "detail", "space"].forEach((v) => {
      document.getElementById(`view-${v}`).classList.toggle("hidden", v !== viewName);
    });
    this.renderHeader();
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (viewName === "discover") this.renderDiscover();
    if (viewName === "quiz") this.renderQuiz();
    if (viewName === "outfits") await this.loadAndRenderOutfits();
    if (viewName === "detail") this.renderOutfitDetail();
    if (viewName === "space") await this.loadAndRenderSpace();
  },

  scrollToProcess() {
    if (this.state.currentView !== "discover") {
      this.navigate("discover");
    }
    setTimeout(() => {
      const el = document.getElementById("section-process");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 60);
  },

  openSpace(tab = "profile", subTab = "wardrobe") {
    if (!this.state.user) {
      this.openAuthModal("login");
      return;
    }
    this.state.spaceTab = tab;
    this.state.librarySubTab = subTab;
    this.navigate("space");
  },

  async hydrateUserSession() {
    if (!this.state.token) return;
    try {
      const me = await this.api("/api/auth/me");
      this.state.user = me.user;
      this.state.hasProfile = me.has_profile;

      const profRes = await this.api("/api/profile");
      if (profRes.profile) this.state.profile = profRes.profile;

      const [wRes, sRes] = await Promise.all([
        this.api("/api/wardrobe"),
        this.api("/api/saved"),
      ]);
      this.state.wardrobe = wRes.items || [];
      this.state.savedOutfits = sRes.outfits || [];
      if (this.state.wardrobe.length > 0) {
        this.state.useWardrobe = true;
      }
    } catch {
      localStorage.removeItem("skenain_token");
      this.state.token = null;
      this.state.user = null;
    }
  },

  async logout() {
    try { await this.api("/api/auth/logout", { method: "POST" }); } catch {}
    localStorage.removeItem("skenain_token");
    this.state.token = null;
    this.state.user = null;
    this.state.wardrobe = [];
    this.state.savedOutfits = [];
    this.state.useWardrobe = false;
    this.state.dropdownOpen = false;
    this.toast("Signed out", "Your style space will be waiting when you return.");
    this.navigate("discover");
  },

  async init() {
    document.addEventListener("click", () => {
      if (this.state.dropdownOpen) {
        this.state.dropdownOpen = false;
        this.renderHeader();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closeModal();
    });

    await this.hydrateUserSession();
    this.navigate("discover");
  },
};
