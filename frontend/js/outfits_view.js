/**
 * [ORANG 3] outfits_view.js — Your Personal Edit, Live "Use my wardrobe" Toggle,
 * Outfit Detail View, Saved Outfits Library & Retailer Search Links Modal
 */
(function (App) {
  const SAVED_FILTERS = { search: "", occasion: "All", style: "All", sort: "newest" };

  App.loadAndRenderOutfits = async function () {
    const p = App.state.profile;
    try {
      const res = await App.api("/api/outfits/recommend", {
        method: "POST",
        body: JSON.stringify({
          skin_tone: p.skin_tone || "Medium",
          undertone: p.undertone || "Warm",
          body_shape: p.body_shape || "Pear",
          occasion: p.occasion || "Casual",
          style: (p.preferred_styles && p.preferred_styles[0]) || "Minimal",
          budget_range: p.budget_range || "$100-$200",
          temperature: p.temperature || "Warm",
          weather_condition: p.weather_condition || "Sunny",
          use_wardrobe: App.state.useWardrobe,
          seed_offset: App.state.seedOffset,
        }),
      });
      App.state.outfits = res.outfits || [];
      App.renderOutfits();
    } catch (err) {
      App.toast("Could not load recommendations", err.message);
    }
  };

  App.updateEditFilter = function (field, value) {
    if (field === "style") {
      App.state.profile.preferred_styles = [value];
    } else if (field === "weather") {
      const [temp, cond] = value.split(" ");
      App.state.profile.temperature = temp;
      App.state.profile.weather_condition = cond;
    } else {
      App.state.profile[field] = value;
    }
    App.state.seedOffset = 0;
    App.loadAndRenderOutfits();
  };

  App.regenerateOutfits = function () {
    App.state.seedOffset += 1;
    App.loadAndRenderOutfits();
  };

  App.toggleUseWardrobe = function () {
    if (!App.state.user) {
      App.openGuestSaveModal();
      return;
    }
    App.state.useWardrobe = !App.state.useWardrobe;
    App.loadAndRenderOutfits();
  };

  function isOutfitSaved(key) {
    return App.state.savedOutfits.some((s) => s.key === key);
  }

  App.renderOutfits = function () {
    const p = App.state.profile;
    const styleVal = (p.preferred_styles && p.preferred_styles[0]) || "Minimal";
    const weatherVal = `${p.temperature || "Warm"} ${p.weather_condition || "Sunny"}`;
    const useW = App.state.useWardrobe && Boolean(App.state.user);

    document.getElementById("view-outfits").innerHTML = `
      <div class="container" style="padding-top:40px;padding-bottom:64px;">
        <div class="eyebrow">YOUR PERSONAL EDIT</div>
        <h1 class="section-heading">A good day starts <span class="italic-serif">with a good outfit.</span></h1>
        <p style="color:var(--ink-secondary);margin:0;">Three looks, thoughtfully put together for you.</p>

        <div class="controls-bar">
          <div class="controls-group">
            <select class="pill-select" onchange="Skenain.updateEditFilter('occasion', this.value)">
              ${["Casual", "Work", "Date", "Wedding", "Sports", "Travel"].map((o) => `<option ${p.occasion === o ? "selected" : ""}>${o}</option>`).join("")}
            </select>
            <select class="pill-select" onchange="Skenain.updateEditFilter('style', this.value)">
              ${["Minimal", "Classic", "Streetwear", "Sporty", "Modest"].map((s) => `<option ${styleVal === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
            <select class="pill-select" onchange="Skenain.updateEditFilter('budget_range', this.value)">
              ${["Under $100", "$100-$200", "$200-$350", "$350+"].map((b) => `<option ${p.budget_range === b ? "selected" : ""}>${b}</option>`).join("")}
            </select>
            <select class="pill-select" onchange="Skenain.updateEditFilter('weather', this.value)">
              ${["Warm Sunny", "Mild Cloudy", "Mild Rainy", "Cold Cloudy"].map((w) => `<option ${weatherVal === w ? "selected" : ""}>${w}</option>`).join("")}
            </select>
          </div>

          <div class="controls-group">
            <button type="button" class="toggle-wrap ${useW ? "active" : ""}" onclick="Skenain.toggleUseWardrobe()">
              <span class="toggle-track"><span class="toggle-thumb"></span></span>
              <span>Use my wardrobe</span>
            </button>
            <button class="btn btn-outline btn-sm" onclick="Skenain.regenerateOutfits()">Regenerate ↻</button>
            <button class="btn btn-ghost btn-sm" onclick="Skenain.openSpace('profile')">Edit style profile</button>
          </div>
        </div>

        <div style="font-size:12.5px;color:var(--ink-muted);">
          <strong style="color:var(--ink-primary);">3 outfits</strong> · ${p.skin_tone} skin tone · ${p.undertone} undertone${p.body_shape ? ` · ${p.body_shape} proportions` : ""}
        </div>

        <div class="looks-grid">
          ${App.state.outfits.map((look, i) => {
            const saved = isOutfitSaved(look.key);
            const showOwnedMode = useW && look.owned_count > 0;
            return `
              <article class="look-card">
                <div class="look-visual" onclick="Skenain.openOutfitDetailFromState(${i})">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <span class="eyebrow tabular">LOOK 0${i + 1}</span>
                    ${showOwnedMode
                      ? `<span class="owned-badge">✓ ${look.owned_count} from your wardrobe</span>`
                      : `<span style="font-size:11px;color:var(--ink-muted);">${look.occasion} / ${look.style}</span>`
                    }
                  </div>
                  ${App.renderFlatLaySVG(look.items, 320, 178)}
                </div>

                <div class="look-body">
                  <div class="look-top-row">
                    <div>
                      <h3 class="look-title" onclick="Skenain.openOutfitDetailFromState(${i})">${look.title}</h3>
                      <div style="font-size:12px;color:var(--ink-muted);">${look.occasion} / ${look.style}</div>
                    </div>
                    <span class="price-pill tabular ${showOwnedMode ? "owned-mode" : ""}">
                      ${showOwnedMode ? `BUY $${look.buy_est_total}` : `EST. $${look.full_est_total}`}
                    </span>
                  </div>

                  <div class="color-story-row">
                    <span class="eyebrow" style="font-size:9.5px;">COLOR STORY</span>
                    ${look.color_story.map((c) => `
                      <span class="color-dot-pill"><span class="dot" style="background:${c.hex}"></span>${c.name}</span>
                    `).join("")}
                  </div>

                  <ul class="piece-list">
                    ${look.items.map((it) => `
                      <li class="piece-row">
                        <span style="font-weight:500;">${it.name}</span>
                        ${it.owned
                          ? `<span class="owned-badge">From your wardrobe</span>`
                          : `<span class="tabular" style="color:var(--ink-secondary);">$${it.price}</span>`
                        }
                      </li>
                    `).join("")}
                  </ul>

                  <div class="why-box">
                    <div class="eyebrow" style="font-size:10px;">WHY THIS SUITS YOU</div>
                    <p>${look.reason}</p>
                  </div>

                  <div class="look-actions">
                    <button class="btn ${saved ? "btn-primary" : "btn-outline"} btn-sm" onclick="Skenain.toggleSaveLook(${i})">
                      ${saved ? "♥ Saved" : "♡ Save outfit"}
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="Skenain.openOutfitDetailFromState(${i})">
                      ${showOwnedMode ? `${look.to_buy_count} to buy · $${look.buy_est_total}` : "Shop Now"}
                    </button>
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>

        <div style="margin-top:40px;padding-top:20px;border-top:1px solid var(--border-hairline);text-align:center;font-size:12px;color:var(--ink-muted);">
          <strong>A starting point, not a dress code.</strong> AI suggestions are here to inspire.
          ${useW
            ? "Only suggested pieces are included in purchase totals. Prices are estimates; check store availability."
            : "Shop Now opens suggested H&M matches. Prices are estimates; wear what feels like you."
          }
        </div>
      </div>
    `;
  };

  App.toggleSaveLook = async function (idx) {
    if (!App.state.user) {
      App.openGuestSaveModal();
      return;
    }
    const look = App.state.outfits[idx];
    if (!look) return;
    try {
      const res = await App.api("/api/saved", {
        method: "POST",
        body: JSON.stringify({
          outfit_key: look.key,
          title: look.title,
          occasion: look.occasion,
          style: look.style,
          color_story: look.color_story,
          reason: look.reason,
          tagline: look.tagline,
          items: look.items,
        }),
      });
      const listRes = await App.api("/api/saved");
      App.state.savedOutfits = listRes.outfits || [];
      App.toast(
        res.status === "saved" ? "Saved to The Keepers." : "Removed from saved outfits.",
        res.status === "saved" ? "Find it anytime inside your Library." : ""
      );
      App.renderOutfits();
    } catch (err) {
      App.toast("Could not save outfit", err.message);
    }
  };

  // ---------------- OUTFIT DETAIL VIEW ----------------
  App.openOutfitDetailFromState = function (idx) {
    App.state.previousView = "outfits";
    App.state.activeDetail = App.state.outfits[idx];
    App.navigate("detail");
  };

  App.openOutfitDetailByKey = async function (key, backTo = "discover") {
    App.state.previousView = backTo;
    try {
      const useW = Boolean(App.state.useWardrobe && App.state.user);
      const look = await App.api(`/api/outfits/catalog/${key}?use_wardrobe=${useW}`);
      App.state.activeDetail = look;
      App.navigate("detail");
    } catch (err) {
      App.toast("Could not open outfit", err.message);
    }
  };

  App.openSavedDetail = function (savedId) {
    const found = App.state.savedOutfits.find((o) => o.id === savedId);
    if (!found) return;
    App.state.previousView = "space";
    App.state.activeDetail = found;
    App.navigate("detail");
  };

  App.renderOutfitDetail = function () {
    const look = App.state.activeDetail;
    if (!look) return;
    const backLabel = App.state.previousView === "space" ? "← Back to Library" : App.state.previousView === "discover" ? "← Back to Discover" : "← Back to Your Personal Edit";
    const backTarget = App.state.previousView || "outfits";
    const hasOwned = look.owned_count > 0;
    const piecesToBuy = look.items.filter((i) => !i.owned);

    document.getElementById("view-detail").innerHTML = `
      <div class="container" style="padding-top:32px;padding-bottom:68px;">
        <button class="btn btn-ghost btn-sm" onclick="Skenain.navigate('${backTarget}')">${backLabel}</button>

        <div class="detail-grid">
          <div>
            <div class="eyebrow">${look.occasion.toUpperCase()} / ${look.style.toUpperCase()}</div>
            <h1 class="section-heading" style="margin-bottom:6px;">${look.title}</h1>
            <p style="color:var(--ink-secondary);margin:0 0 22px;">A closer look at what works together.</p>

            <div style="background:var(--bg-card);border:1px solid var(--border-hairline);border-radius:var(--radius-lg);padding:20px;margin-bottom:22px;">
              ${App.renderFlatLaySVG(look.items, 460, 260)}
            </div>

            <div class="eyebrow" style="margin-bottom:10px;">YOUR COLOR STORY</div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:22px;">
              ${look.color_story.map((c) => `
                <div style="display:flex;align-items:center;gap:8px;padding:7px 14px;background:var(--bg-card);border:1px solid var(--border-hairline);border-radius:99px;font-size:12.5px;">
                  <span class="dot" style="width:14px;height:14px;background:${c.hex}"></span>${c.name}
                </div>
              `).join("")}
            </div>

            <div class="why-box" style="padding:18px 20px;margin-bottom:14px;">
              <div class="eyebrow">WHY THIS SUITS YOU</div>
              <p style="font-size:13.5px;">${look.reason}</p>
            </div>
            <p style="font-size:12.5px;color:var(--ink-muted);">
              <strong>Thoughtful pieces. Endless possibilities.</strong> ${look.tagline || ""}
            </p>
          </div>

          <div>
            <h2 class="serif" style="font-size:32px;font-weight:500;margin:0 0 4px;">Make it yours.</h2>
            <p style="font-size:13px;color:var(--ink-muted);margin:0 0 20px;">Shop the pieces · ${look.items.length} items</p>

            ${look.items.map((it) => `
              <div class="detail-item-row ${it.owned ? "is-owned" : ""}">
                <div style="display:flex;align-items:center;gap:14px;min-width:0;">
                  <div class="detail-thumb">
                    ${it.image_url ? `<img src="${it.image_url}" />` : App.renderGarmentSVG(it.silhouette, it.color_hex, 48)}
                  </div>
                  <div>
                    <div style="font-weight:600;font-size:14px;">${it.name}</div>
                    <div style="font-size:12px;color:${it.owned ? "var(--accent-olive)" : "var(--ink-muted)"};">
                      ${it.owned ? "From your wardrobe" : "H&M suggested match"}
                    </div>
                  </div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  ${it.owned ? `
                    <div style="font-size:12px;font-weight:600;color:var(--accent-olive);">Already yours</div>
                    <div style="font-size:11px;color:var(--ink-muted);">In your closet</div>
                  ` : `
                    <div class="tabular" style="font-weight:600;font-size:13.5px;margin-bottom:4px;">Est. $${it.price}</div>
                    <a class="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer"
                       href="https://www2.hm.com/en_us/search-results.html?q=${encodeURIComponent(it.name + ' ' + it.color)}">Shop Now ↗</a>
                  `}
                </div>
              </div>
            `).join("")}

            <div style="margin-top:20px;padding:20px;background:var(--bg-linen);border:1px solid var(--border-hairline);border-radius:var(--radius-md);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span style="font-weight:600;">
                  ${hasOwned ? `${piecesToBuy.length} items to buy` : `${look.items.length} pieces`}
                </span>
                <span class="serif tabular" style="font-size:26px;font-weight:600;">
                  Est. $${hasOwned ? look.buy_est_total : look.full_est_total}
                </span>
              </div>
              <p style="font-size:12px;color:var(--ink-muted);margin:0 0 16px;">
                ${hasOwned
                  ? "Owned pieces are excluded from your total. Prices and availability may vary."
                  : "Suggested retailer matches, not exact product listings. Prices and availability may vary."
                }
              </p>
              <button class="btn btn-primary btn-full" onclick="Skenain.openShopModal()">
                ${hasOwned ? "Shop suggested pieces" : "Shop the full look"}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  App.openShopModal = function () {
    const look = App.state.activeDetail;
    if (!look) return;
    const toBuy = look.items.filter((i) => !i.owned);
    document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) Skenain.closeModal()">
        <div class="modal-card">
          <button class="modal-close" onclick="Skenain.closeModal()">×</button>
          <div class="eyebrow">SUGGESTED RETAILER MATCHES</div>
          <h3 class="serif" style="font-size:28px;font-weight:500;margin:6px 0 6px;">${look.title}</h3>
          <p style="font-size:12.5px;color:var(--ink-muted);margin:0 0 18px;">
            Open curated retailer searches for the remaining ${toBuy.length} pieces.
          </p>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;">
            ${toBuy.map((it) => `
              <a class="detail-item-row" style="text-decoration:none;color:inherit;margin:0;" target="_blank" rel="noopener noreferrer"
                 href="https://www2.hm.com/en_us/search-results.html?q=${encodeURIComponent(it.name + ' ' + it.color)}">
                <div>
                  <div style="font-weight:600;">${it.name}</div>
                  <div style="font-size:12px;color:var(--ink-muted);">${it.color} · Est. $${it.price}</div>
                </div>
                <span class="btn btn-outline btn-sm">Open H&M ↗</span>
              </a>
            `).join("")}
          </div>
          <button class="btn btn-primary btn-full" onclick="Skenain.closeModal()">Done</button>
        </div>
      </div>
    `;
  };

  // ---------------- SAVED OUTFITS LIBRARY PANEL ----------------
  App.renderSavedLibraryPanel = function () {
    let saved = [...App.state.savedOutfits];
    if (SAVED_FILTERS.occasion !== "All") saved = saved.filter((o) => o.occasion === SAVED_FILTERS.occasion);
    if (SAVED_FILTERS.style !== "All") saved = saved.filter((o) => o.style === SAVED_FILTERS.style);
    if (SAVED_FILTERS.search.trim()) {
      const q = SAVED_FILTERS.search.trim().toLowerCase();
      saved = saved.filter((o) => o.title.toLowerCase().includes(q) || o.occasion.toLowerCase().includes(q));
    }
    if (SAVED_FILTERS.sort === "oldest") saved.reverse();

    return `
      <div style="margin-bottom:18px;">
        <h2 class="serif" style="font-size:32px;font-weight:500;margin:0 0 4px;">The keepers.</h2>
        <p style="font-size:13.5px;color:var(--ink-secondary);margin:0;">Your favorite looks, all in one place.</p>
      </div>

      ${App.state.savedOutfits.length === 0 ? `
        <div style="background:var(--bg-card);border:1px dashed var(--border-strong);border-radius:var(--radius-lg);padding:56px 24px;text-align:center;">
          <h3 class="serif" style="font-size:28px;font-weight:500;margin:0 0 6px;">No saved outfits yet</h3>
          <p style="color:var(--ink-muted);font-size:13.5px;margin:0 0 20px;">Find what feels like you. Take the style quiz, then tap a heart to keep a look here.</p>
          <button class="btn btn-primary" onclick="Skenain.startQuiz()">Take the style quiz</button>
        </div>
      ` : `
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <input class="input" style="max-width:250px;" placeholder="Search saved outfits..." value="${SAVED_FILTERS.search}"
            oninput="Skenain.setSavedFilter('search', this.value)" />
          <select class="pill-select" onchange="Skenain.setSavedFilter('occasion', this.value)">
            <option value="All">Occasion: All</option>
            ${["Casual", "Work", "Date", "Wedding", "Sports", "Travel"].map((v) => `<option ${SAVED_FILTERS.occasion === v ? "selected" : ""}>${v}</option>`).join("")}
          </select>
          <select class="pill-select" onchange="Skenain.setSavedFilter('sort', this.value)">
            <option value="newest" ${SAVED_FILTERS.sort === "newest" ? "selected" : ""}>Newest saved</option>
            <option value="oldest" ${SAVED_FILTERS.sort === "oldest" ? "selected" : ""}>Oldest saved</option>
          </select>
        </div>
        <div style="font-size:12.5px;color:var(--ink-muted);margin-bottom:18px;">${saved.length} saved outfits</div>
        <div class="looks-grid" style="grid-template-columns:repeat(auto-fill, minmax(300px, 1fr));">
          ${saved.map((o) => `
            <article class="look-card">
              <div class="look-visual" onclick="Skenain.openSavedDetail(${o.id})">
                ${App.renderFlatLaySVG(o.items, 320, 170)}
              </div>
              <div class="look-body">
                <h3 class="look-title" onclick="Skenain.openSavedDetail(${o.id})">${o.title}</h3>
                <div style="font-size:12px;color:var(--ink-muted);margin-bottom:12px;">${o.occasion} · ${o.style} · Saved ${o.saved_date}</div>
                <div class="look-actions">
                  <button class="btn btn-primary btn-sm" onclick="Skenain.openSavedDetail(${o.id})">View Outfit</button>
                  <button class="btn btn-outline btn-sm" onclick="Skenain.removeSaved(${o.id})">Remove</button>
                </div>
              </div>
            </article>
          `).join("")}
        </div>
      `}
    `;
  };

  App.setSavedFilter = function (field, val) {
    SAVED_FILTERS[field] = val;
    App.renderSpace();
  };

  App.removeSaved = async function (id) {
    try {
      await App.api(`/api/saved/${id}`, { method: "DELETE" });
      App.toast("Removed from The Keepers.");
      await App.loadAndRenderSpace();
    } catch (err) {
      App.toast("Could not remove outfit", err.message);
    }
  };
})(window.Skenain);
