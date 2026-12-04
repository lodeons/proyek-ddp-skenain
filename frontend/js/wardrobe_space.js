(function (App) {
  const WARDROBE_STATE = {
    category: "All",
    search: "",
    color: "All",
    sort: "newest",
    openMenuId: null,
    
    modalStep: 1,
    editingId: null,
    draftFile: null,
    draftPreviewUrl: null,
    draft: {
      name: "",
      category: "Top",
      main_color: "Ivory",
      pattern: "Solid",
      material: "Cotton",
      brand: "",
      tags: ["Casual", "Minimal"],
      season: "All season",
      silhouette: "shirt",
    },
  };

  const COLORS = ["Ivory", "Ecru", "White", "Camel", "Tan", "Sand", "Cognac", "Chocolate", "Espresso", "Olive", "Sage", "Navy", "Charcoal", "Black", "Gold", "Denim"];
  const CATEGORIES = ["All", "Top", "Bottom", "Outerwear", "Shoes", "Accessories"];

  App.loadAndRenderSpace = async function () {
    if (!App.state.user) {
      App.openAuthModal("login");
      return;
    }
    try {
      const [pRes, wRes, sRes] = await Promise.all([
        App.api("/api/profile"),
        App.api("/api/wardrobe"),
        App.api("/api/saved"),
      ]);
      if (pRes.profile) App.state.profile = pRes.profile;
      App.state.wardrobe = wRes.items || [];
      App.state.savedOutfits = sRes.outfits || [];
    } catch (err) {
      App.toast("Could not refresh style space", err.message);
    }
    App.renderSpace();
  };

  App.renderSpace = function () {
    const tab = App.state.spaceTab;
    const subTab = App.state.librarySubTab;

    document.getElementById("view-space").innerHTML = `
      <div class="container" style="padding-top:40px;padding-bottom:64px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px;">
          <div>
            <div class="eyebrow">YOUR STYLE SPACE</div>
            <h1 class="section-heading" style="margin-bottom:6px;">Always you. <span class="italic-serif">Always evolving.</span></h1>
            <p style="color:var(--ink-secondary);margin:0;">Keep your details fresh and your favorite looks close.</p>
          </div>
          <button class="btn btn-outline btn-sm" onclick="Skenain.startQuiz()">Retake Style Quiz</button>
        </div>

        <div class="underline-tabs">
          <button class="tab-btn ${tab === "profile" ? "active" : ""}" onclick="Skenain.state.spaceTab='profile';Skenain.renderSpace()">Style profile</button>
          <button class="tab-btn ${tab === "library" ? "active" : ""}" onclick="Skenain.state.spaceTab='library';Skenain.renderSpace()">Library</button>
        </div>

        <div id="space-panel"></div>
      </div>
    `;

    const panel = document.getElementById("space-panel");
    if (tab === "profile") {
      panel.innerHTML = renderStyleProfilePanel();
    } else {
      panel.innerHTML = `
        <div class="sub-pills">
          <button class="sub-pill ${subTab === "wardrobe" ? "active" : ""}" onclick="Skenain.state.librarySubTab='wardrobe';Skenain.renderSpace()">My wardrobe</button>
          <button class="sub-pill ${subTab === "saved" ? "active" : ""}" onclick="Skenain.state.librarySubTab='saved';Skenain.renderSpace()">Saved outfits</button>
        </div>
        <div id="library-sub-panel"></div>
      `;
      const subPanel = document.getElementById("library-sub-panel");
      if (subTab === "wardrobe") {
        subPanel.innerHTML = renderWardrobePanel();
      } else {
        subPanel.innerHTML = App.renderSavedLibraryPanel();
      }
    }
  };

  function renderStyleProfilePanel() {
    const p = App.state.profile;
    const saved = App.state.savedOutfits;
    const palette = p.palette || {
      headline: "Earth warmth & sunlit neutrals",
      guidance: "Ivory, camel, olive, and espresso complement your undertone effortlessly.",
      swatches: [
        { name: "Ivory", hex: "#F4EFE6" },
        { name: "Camel", hex: "#C2A078" },
        { name: "Olive", hex: "#6B705C" },
        { name: "Espresso", hex: "#3B2B23" },
      ],
    };

    return `
      <div style="display:grid;grid-template-columns:1.25fr 0.75fr;gap:32px;align-items:start;">
        <form onsubmit="Skenain.saveProfileForm(event)" style="background:var(--bg-card);border:1px solid var(--border-hairline);border-radius:var(--radius-lg);padding:28px;">
          <h2 class="serif" style="font-size:28px;font-weight:500;margin:0 0 4px;">My style profile</h2>
          <p style="font-size:13px;color:var(--ink-muted);margin:0 0 22px;">Little details. Better recommendations.</p>

          <div class="option-grid-2" style="margin-bottom:16px;">
            <div>
              <label class="field-label">Skin tone</label>
              <select class="select" id="sp-skintone">
                ${["Fair", "Light", "Medium", "Tan", "Deep", "Rich"].map((v) => `<option ${p.skin_tone === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">Undertone</label>
              <select class="select" id="sp-undertone">
                ${["Warm", "Cool", "Neutral"].map((v) => `<option ${p.undertone === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">Height (cm)</label>
              <input class="input tabular" id="sp-height" type="number" value="${p.height_cm || 165}" />
            </div>
            <div>
              <label class="field-label">Weight (kg)</label>
              <input class="input tabular" id="sp-weight" type="number" value="${p.weight_kg || 60}" />
            </div>
            <div>
              <label class="field-label">Body shape (optional)</label>
              <select class="select" id="sp-body">
                <option value="">Prefer not to say</option>
                ${["Pear", "Hourglass", "Rectangle", "Apple", "Inverted triangle"].map((v) => `<option ${p.body_shape === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">Preferred style</label>
              <select class="select" id="sp-style">
                ${["Minimal", "Classic", "Streetwear", "Sporty", "Modest"].map((v) => `<option ${(p.preferred_styles || [])[0] === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">Outfit budget</label>
              <select class="select" id="sp-budget">
                    ${[
                        "Under Rp 500.000",
                        "Rp 500.000 - Rp 1.500.000",
                        "Rp 1.500.000 - Rp 3.000.000",
                        "Above Rp 3.000.000"
                    ].map((v) => `<option ${p.budget_range === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label">Location & weather</label>
              <input class="input" id="sp-location" type="text" value="${p.location || "Jakarta, Indonesia"}" />
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;">
            <span style="font-size:12px;color:var(--ink-muted);">Your profile is private. Edit it anytime.</span>
            <button type="submit" class="btn btn-primary">Save changes</button>
          </div>
        </form>

        <div style="display:flex;flex-direction:column;gap:20px;">
          <div style="background:var(--bg-card);border:1px solid var(--border-hairline);border-radius:var(--radius-lg);padding:22px;">
            <div class="eyebrow">YOUR COLOR STORY</div>
            <h3 class="serif" style="font-size:24px;font-weight:500;margin:6px 0;">${palette.headline}</h3>
            <p style="font-size:12.5px;color:var(--ink-secondary);margin:0 0 14px;">${palette.guidance}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              ${palette.swatches.map((sw) => `
                <div style="display:flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--border-hairline);border-radius:99px;font-size:12px;">
                  <span class="dot" style="background:${sw.hex}"></span>${sw.name}
                </div>
              `).join("")}
            </div>
          </div>

          <div style="background:var(--bg-card);border:1px solid var(--border-hairline);border-radius:var(--radius-lg);padding:22px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <h3 class="serif" style="font-size:24px;font-weight:500;margin:0;">The keepers.</h3>
              <span style="font-size:12px;color:var(--ink-muted);">${saved.length} saved outfits</span>
            </div>
            ${saved.length === 0
              ? `<p style="font-size:12.5px;color:var(--ink-muted);margin:0;">Save looks from your recommendations to build a wardrobe of ideas.</p>`
              : saved.slice(0, 2).map((o) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid var(--border-hairline);">
                    <div>
                      <div style="font-weight:600;font-size:13.5px;">${o.title}</div>
                      <div style="font-size:12px;color:var(--ink-muted);">${o.style} · ${o.occasion} / Est. $${o.full_est_total}</div>
                    </div>
                    <button class="btn btn-outline btn-sm" onclick="Skenain.openSavedDetail(${o.id})">View outfit</button>
                  </div>
                `).join("")
            }
          </div>
        </div>
      </div>
    `;
  }

  App.saveProfileForm = async function (e) {
    e.preventDefault();
    const updated = {
      ...App.state.profile,
      skin_tone: document.getElementById("sp-skintone").value,
      undertone: document.getElementById("sp-undertone").value,
      height_cm: parseInt(document.getElementById("sp-height").value) || 165,
      weight_kg: parseInt(document.getElementById("sp-weight").value) || 60,
      body_shape: document.getElementById("sp-body").value,
      preferred_styles: [document.getElementById("sp-style").value],
      budget_range: document.getElementById("sp-budget").value,
      location: document.getElementById("sp-location").value,
    };
    try {
      const res = await App.api("/api/profile", { method: "PUT", body: JSON.stringify(updated) });
      App.state.profile = res.profile;
      App.toast("Style profile updated.", "Your next personal edit will reflect these changes.");
      App.renderSpace();
    } catch (err) {
      App.toast("Save failed", err.message);
    }
  };

  function renderWardrobePanel() {
    let items = [...App.state.wardrobe];
    if (WARDROBE_STATE.category !== "All") {
      items = items.filter((i) => i.category === WARDROBE_STATE.category);
    }
    if (WARDROBE_STATE.color !== "All") {
      items = items.filter((i) => i.main_color === WARDROBE_STATE.color);
    }
    if (WARDROBE_STATE.search.trim()) {
      const q = WARDROBE_STATE.search.trim().toLowerCase();
      items = items.filter((i) =>
        i.name.toLowerCase().includes(q) ||
        i.main_color.toLowerCase().includes(q) ||
        (i.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    if (WARDROBE_STATE.sort === "name") items.sort((a, b) => a.name.localeCompare(b.name));
    if (WARDROBE_STATE.sort === "oldest") items.reverse();

    return `
      <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:14px;margin-bottom:18px;">
        <div>
          <h2 class="serif" style="font-size:32px;font-weight:500;margin:0 0 4px;">Wear it again. <span class="italic-serif">Differently.</span></h2>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin:0;">The pieces you own. The possibilities you haven't met.</p>
        </div>
        <button class="btn btn-primary" onclick="Skenain.openAddItemModal()">Add item +</button>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px;">
        <input class="input" style="max-width:260px;" placeholder="Search your wardrobe..." value="${WARDROBE_STATE.search}"
          oninput="Skenain.setWardrobeFilter('search', this.value)" />
        <select class="pill-select" onchange="Skenain.setWardrobeFilter('color', this.value)">
          <option value="All">Color: All</option>
          ${COLORS.map((c) => `<option value="${c}" ${WARDROBE_STATE.color === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
        <select class="pill-select" onchange="Skenain.setWardrobeFilter('sort', this.value)">
          <option value="newest" ${WARDROBE_STATE.sort === "newest" ? "selected" : ""}>Newest added</option>
          <option value="oldest" ${WARDROBE_STATE.sort === "oldest" ? "selected" : ""}>Oldest added</option>
          <option value="name" ${WARDROBE_STATE.sort === "name" ? "selected" : ""}>Name A–Z</option>
        </select>
      </div>

      <div class="chip-row">
        ${CATEGORIES.map((cat) => `
          <button class="chip ${WARDROBE_STATE.category === cat ? "active" : ""}" onclick="Skenain.setWardrobeFilter('category', '${cat}')">${cat}</button>
        `).join("")}
      </div>

      <div style="font-size:12.5px;color:var(--ink-muted);margin-bottom:18px;">
        <strong style="color:var(--ink-primary);">${items.length} pieces</strong> ${items.length > 0 ? "· Yours to restyle" : ""}
      </div>

      ${items.length === 0 ? `
        <div style="background:var(--bg-card);border:1px dashed var(--border-strong);border-radius:var(--radius-lg);padding:56px 24px;text-align:center;">
          <h3 class="serif" style="font-size:28px;font-weight:500;margin:0 0 6px;">Your wardrobe is empty.</h3>
          <p style="color:var(--ink-muted);font-size:13.5px;margin:0 0 20px;">Start with a favorite. We'll take it from there.</p>
          <button class="btn btn-primary" onclick="Skenain.openAddItemModal()">Add your first item</button>
        </div>
      ` : `
        <div class="wardrobe-grid">
          ${items.map((item) => `
            <article class="wardrobe-card">
              <div class="wardrobe-img-wrap">
                ${item.image_url
                  ? `<img src="${item.image_url}" alt="${item.name}" />`
                  : App.renderGarmentSVG(item.silhouette, item.color_hex, 128)
                }
                <button class="card-menu-btn" onclick="Skenain.toggleCardMenu(event, ${item.id})">⋯</button>
                ${WARDROBE_STATE.openMenuId === item.id ? `
                  <div class="card-popover">
                    <button class="dropdown-item" onclick="Skenain.openAddItemModal(${item.id})">Edit item</button>
                    <button class="dropdown-item danger" onclick="Skenain.openDeleteItemModal(${item.id}, '${item.name.replace(/'/g, "\'")}')">Delete item</button>
                  </div>
                ` : ""}
              </div>
              <div style="padding:14px;">
                <div style="font-weight:600;font-size:14px;margin-bottom:4px;">${item.name}</div>
                <div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-secondary);margin-bottom:8px;">
                  <span>${item.category}</span>
                  <span>·</span>
                  <span class="dot" style="background:${item.color_hex}"></span>
                  <span>${item.main_color}</span>
                </div>
                <div style="font-size:11.5px;color:var(--ink-muted);">${(item.tags || []).join(" · ")}</div>
              </div>
            </article>
          `).join("")}
        </div>
      `}
    `;
  }

  App.setWardrobeFilter = function (field, value) {
    WARDROBE_STATE[field] = value;
    App.renderSpace();
  };

  App.toggleCardMenu = function (e, id) {
    e.stopPropagation();
    WARDROBE_STATE.openMenuId = WARDROBE_STATE.openMenuId === id ? null : id;
    App.renderSpace();
  };


  App.openAddItemModal = function (editId = null) {
    WARDROBE_STATE.openMenuId = null;
    WARDROBE_STATE.modalStep = editId ? 2 : 1;
    WARDROBE_STATE.editingId = editId;
    WARDROBE_STATE.draftFile = null;

    if (editId) {
      const existing = App.state.wardrobe.find((i) => i.id === editId);
      WARDROBE_STATE.draftPreviewUrl = existing?.image_url || null;
      WARDROBE_STATE.draft = {
        name: existing?.name || "",
        category: existing?.category || "Top",
        main_color: existing?.main_color || "Ivory",
        pattern: existing?.pattern || "Solid",
        material: existing?.material || "Cotton",
        brand: existing?.brand || "",
        tags: [...(existing?.tags || ["Casual", "Minimal"])],
        season: existing?.season || "All season",
        silhouette: existing?.silhouette || "shirt",
      };
    } else {
      WARDROBE_STATE.draftPreviewUrl = null;
      WARDROBE_STATE.draft = {
        name: "",
        category: "Top",
        main_color: "Ivory",
        pattern: "Solid",
        material: "Cotton",
        brand: "",
        tags: ["Casual", "Minimal"],
        season: "All season",
        silhouette: "shirt",
      };
    }
    renderAddItemModal();
  };

  function renderAddItemModal() {
    const s = WARDROBE_STATE.modalStep;
    const d = WARDROBE_STATE.draft;

    if (s === 1) {
      document.getElementById("modal-root").innerHTML = `
        <div class="modal-backdrop" onclick="if(event.target===this) Skenain.closeModal()">
          <div class="modal-card">
            <button class="modal-close" onclick="Skenain.closeModal()">×</button>
            <div style="display:flex;justify-content:space-between;align-items:center;padding-right:36px;">
              <span class="eyebrow">ADD TO YOUR WARDROBE</span>
              <span class="eyebrow tabular">1/2 PHOTO</span>
            </div>
            <h3 class="serif" style="font-size:30px;font-weight:500;margin:8px 0 4px;">Start with a favorite.</h3>
            <p style="font-size:13px;color:var(--ink-muted);margin:0 0 18px;">One piece, good light, a plain background. That's it.</p>

            <label class="dropzone" style="display:block;margin-bottom:18px;">
              <input type="file" accept="image/*" class="hidden" onchange="Skenain.handleWardrobeFile(event)" />
              <div style="font-weight:600;margin-bottom:4px;">Drag and drop your photo here</div>
              <div style="font-size:12px;color:var(--ink-muted);margin-bottom:12px;">JPG, PNG or HEIC · Up to 10 MB</div>
              <span class="btn btn-outline btn-sm">Choose photo</span>
            </label>

            <div style="margin-bottom:18px;">
              <div class="eyebrow" style="margin-bottom:8px;">OR PICK A STUDIO SILHOUETTE PREVIEW</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${[
                  { id: "shirt", label: "Shirt" },
                  { id: "trousers", label: "Trousers" },
                  { id: "overshirt", label: "Overshirt" },
                  { id: "polo", label: "Knit Polo" },
                  { id: "loafers", label: "Loafers" },
                  { id: "sneakers", label: "Sneakers" },
                  { id: "tote", label: "Tote" },
                  { id: "hoops", label: "Jewelry" },
                ].map((sil) => `
                  <button type="button" class="chip ${d.silhouette === sil.id && !WARDROBE_STATE.draftPreviewUrl ? "active" : ""}"
                    onclick="Skenain.pickSilhouette('${sil.id}')">${sil.label}</button>
                `).join("")}
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:16px;padding:14px;background:var(--bg-subtle);border:1px solid var(--border-hairline);border-radius:var(--radius-md);margin-bottom:22px;">
              <div class="detail-thumb" style="width:72px;height:72px;">
                ${WARDROBE_STATE.draftPreviewUrl
                  ? `<img src="${WARDROBE_STATE.draftPreviewUrl}" />`
                  : App.renderGarmentSVG(d.silhouette, "#F4EFE6", 64)
                }
              </div>
              <div>
                <div class="eyebrow">YOUR PREVIEW</div>
                <div style="font-weight:600;margin:2px 0;">Looking good. Ready for the details?</div>
                <div style="font-size:12px;color:var(--ink-muted);">You can replace the photo anytime.</div>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;">
              <button class="btn btn-ghost" onclick="Skenain.closeModal()">Cancel</button>
              <button class="btn btn-primary" onclick="Skenain.goModalStep(2)">Continue →</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) Skenain.closeModal()">
        <div class="modal-card">
          <button class="modal-close" onclick="Skenain.closeModal()">×</button>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-right:36px;">
            <span class="eyebrow">${WARDROBE_STATE.editingId ? "EDIT WARDROBE PIECE" : "ADD TO YOUR WARDROBE"}</span>
            <span class="eyebrow tabular">2/2 DETAILS</span>
          </div>
          <h3 class="serif" style="font-size:30px;font-weight:500;margin:8px 0 4px;">A few little details.</h3>
          <p style="font-size:13px;color:var(--ink-muted);margin:0 0 18px;">Make this piece easy to find, and even easier to wear.</p>

          <form onsubmit="Skenain.submitWardrobeItem(event)" style="display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;align-items:center;gap:14px;">
              <div class="detail-thumb" style="width:64px;height:64px;">
                ${WARDROBE_STATE.draftPreviewUrl
                  ? `<img src="${WARDROBE_STATE.draftPreviewUrl}" />`
                  : App.renderGarmentSVG(d.silhouette, "#EFE9DD", 56)
                }
              </div>
              <button type="button" class="btn btn-outline btn-sm" onclick="Skenain.goModalStep(1)">Change photo</button>
            </div>

            <div>
              <label class="field-label">Name</label>
              <input class="input" id="wi-name" required placeholder="Cotton poplin shirt" value="${d.name}" />
            </div>

            <div class="option-grid-2">
              <div>
                <label class="field-label">Category</label>
                <select class="select" id="wi-cat">
                  ${["Top", "Bottom", "Outerwear", "Shoes", "Accessories"].map((c) => `<option ${d.category === c ? "selected" : ""}>${c}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Main color</label>
                <select class="select" id="wi-color">
                  ${COLORS.map((c) => `<option ${d.main_color === c ? "selected" : ""}>${c}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Pattern</label>
                <select class="select" id="wi-pattern">
                  ${["Solid", "Striped", "Textured", "Check", "Print"].map((v) => `<option ${d.pattern === v ? "selected" : ""}>${v}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Material</label>
                <select class="select" id="wi-material">
                  ${["Cotton", "Linen", "Twill", "Knit", "Denim", "Suede", "Leather", "Woven", "Metal"].map((v) => `<option ${d.material === v ? "selected" : ""}>${v}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Season</label>
                <select class="select" id="wi-season">
                  ${["All season", "Warm", "Mild", "Cold"].map((v) => `<option ${d.season === v ? "selected" : ""}>${v}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Brand (optional)</label>
                <input class="input" id="wi-brand" placeholder="e.g. H&M, COS" value="${d.brand}" />
              </div>
            </div>

            <div>
              <label class="field-label">Occasion / style tags</label>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                ${d.tags.map((t, idx) => `
                  <span class="chip active" style="display:inline-flex;align-items:center;gap:6px;">
                    ${t} <span onclick="Skenain.removeDraftTag(${idx})" style="cursor:pointer;">×</span>
                  </span>
                `).join("")}
              </div>
              <div style="display:flex;gap:8px;">
                <input class="input" id="wi-new-tag" placeholder="Add tag (e.g. Work, Travel)" style="flex:1;" />
                <button type="button" class="btn btn-outline btn-sm" onclick="Skenain.addDraftTag()">+ Add</button>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;margin-top:8px;">
              <button type="button" class="btn btn-ghost" onclick="Skenain.closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">Save item</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  App.handleWardrobeFile = function (e) {
    const file = e.target.files[0];
    if (!file) return;
    WARDROBE_STATE.draftFile = file;
    const reader = new FileReader();
    reader.onload = (ev) => {
      WARDROBE_STATE.draftPreviewUrl = ev.target.result;
      renderAddItemModal();
    };
    reader.readAsDataURL(file);
  };

  App.pickSilhouette = function (sil) {
    WARDROBE_STATE.draftFile = null;
    WARDROBE_STATE.draftPreviewUrl = null;
    WARDROBE_STATE.draft.silhouette = sil;
    renderAddItemModal();
  };

  App.goModalStep = function (step) {
    WARDROBE_STATE.modalStep = step;
    renderAddItemModal();
  };

  App.addDraftTag = function () {
    const inp = document.getElementById("wi-new-tag");
    const val = (inp?.value || "").trim();
    if (val && !WARDROBE_STATE.draft.tags.includes(val)) {
      WARDROBE_STATE.draft.tags.push(val);
      renderAddItemModal();
    }
  };

  App.removeDraftTag = function (idx) {
    WARDROBE_STATE.draft.tags.splice(idx, 1);
    renderAddItemModal();
  };

  App.submitWardrobeItem = async function (e) {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", document.getElementById("wi-name").value);
    fd.append("category", document.getElementById("wi-cat").value);
    fd.append("main_color", document.getElementById("wi-color").value);
    fd.append("pattern", document.getElementById("wi-pattern").value);
    fd.append("material", document.getElementById("wi-material").value);
    fd.append("season", document.getElementById("wi-season").value);
    fd.append("brand", document.getElementById("wi-brand").value);
    fd.append("silhouette", WARDROBE_STATE.draft.silhouette);
    fd.append("tags_json", JSON.stringify(WARDROBE_STATE.draft.tags));
    if (WARDROBE_STATE.draftFile) fd.append("image", WARDROBE_STATE.draftFile);

    try {
      const isEdit = Boolean(WARDROBE_STATE.editingId);
      const url = isEdit ? `/api/wardrobe/${WARDROBE_STATE.editingId}` : "/api/wardrobe";
      await App.api(url, { method: isEdit ? "PUT" : "POST", body: fd });
      App.closeModal();
      App.state.useWardrobe = true;
      App.toast(
        isEdit ? "✓ Item updated." : "✓ Item added to your wardrobe.",
        "A familiar piece. Fresh possibilities."
      );
      await App.loadAndRenderSpace();
    } catch (err) {
      App.toast("Could not save item", err.message);
    }
  };

  App.openDeleteItemModal = function (id, name) {
    WARDROBE_STATE.openMenuId = null;
    document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) Skenain.closeModal()">
        <div class="modal-card" style="max-width:410px;">
          <button class="modal-close" onclick="Skenain.closeModal()">×</button>
          <div class="eyebrow">A LITTLE WARDROBE EDIT.</div>
          <h3 class="serif" style="font-size:30px;font-weight:500;margin:8px 0 8px;">Let this one go?</h3>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin:0 0 22px;">
            Delete <strong>${name}</strong> from your wardrobe? This can't be undone.
          </p>
          <div style="display:flex;gap:10px;justify-content:flex-end;">
            <button class="btn btn-outline" onclick="Skenain.closeModal()">Keep item</button>
            <button class="btn btn-danger" onclick="Skenain.confirmDeleteItem(${id})">Delete item</button>
          </div>
        </div>
      </div>
    `;
  };

  App.confirmDeleteItem = async function (id) {
    try {
      await App.api(`/api/wardrobe/${id}`, { method: "DELETE" });
      App.closeModal();
      App.toast("Item removed from your wardrobe.");
      await App.loadAndRenderSpace();
    } catch (err) {
      App.toast("Could not delete item", err.message);
    }
  };
})(window.Skenain);
