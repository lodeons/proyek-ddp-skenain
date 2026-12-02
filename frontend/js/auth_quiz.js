(function (App) {
  const SKIN_TONES = [
    { id: "Fair", hex: "#F6E2D3" },
    { id: "Light", hex: "#EBC8AE" },
    { id: "Medium", hex: "#D3A482" },
    { id: "Tan", hex: "#B9835C" },
    { id: "Deep", hex: "#8B5B3C" },
    { id: "Rich", hex: "#5B3824" },
  ];

  const UNDERTONES = [
    { id: "Warm", desc: "Golden or peachy", dot: "#D6A15C" },
    { id: "Cool", desc: "Rosy or blue", dot: "#7D93B2" },
    { id: "Neutral", desc: "A little of both", dot: "#9E9B8F" },
  ];

  const BODY_SHAPES = ["Pear", "Hourglass", "Rectangle", "Apple", "Inverted triangle"];

  const OCCASIONS = [
    { id: "Work", desc: "From desk to dinner" },
    { id: "Casual", desc: "Everyday, elevated" },
    { id: "Date", desc: "A little extra confidence" },
    { id: "Wedding", desc: "Celebrate in style" },
    { id: "Sports", desc: "Move comfortably" },
    { id: "Travel", desc: "Ready for the journey" },
  ];

  const STYLES = [
    { id: "Minimal", desc: "Clean lines, less noise" },
    { id: "Streetwear", desc: "Relaxed fits, bold energy" },
    { id: "Classic", desc: "Timeless, always relevant" },
    { id: "Sporty", desc: "Made to move" },
    { id: "Modest", desc: "Thoughtful coverage" },
  ];

  const BUDGETS = [
    { id: "Under Rp 1.500.000", desc: "Smart everyday finds", max: 1500000 },
    { id: "Rp 1.500.000 - Rp 3.000.000", desc: "A little more considered", max: 3000000 },
    { id: "Rp 3.000.000 - Rp 5.000.000", desc: "Invest in your favorites", max: 5000000 },
    { id: "Rp 5.000.000+", desc: "Room for something special", max: 7500000 },
  ];

  const QUIZ_STEPS = [
    { num: 1, label: "Skin tone" },
    { num: 2, label: "Proportions" },
    { num: 3, label: "Occasion" },
    { num: 4, label: "Style" },
    { num: 5, label: "Budget" },
    { num: 6, label: "Weather" },
  ];
  App.renderDiscover = function () {
    const heroItems = [
      { silhouette: "shirt", color_hex: "#F4EFE6" },
      { silhouette: "trousers", color_hex: "#C2A078" },
      { silhouette: "sneakers", color_hex: "#FAF9F6" },
      { silhouette: "bag", color_hex: "#3B2B23" },
      { silhouette: "hoops", color_hex: "#C9A255" },
    ];

    const inspoCards = [
      {
        key: "everyday-edit",
        title: "The everyday edit",
        meta: "Casual · Minimal",
        items: heroItems,
      },
      {
        key: "quiet-confidence",
        title: "Quiet confidence",
        meta: "Work · Classic",
        items: [
          { silhouette: "polo", color_hex: "#4B362A" },
          { silhouette: "trousers", color_hex: "#EFE9DD" },
          { silhouette: "loafers", color_hex: "#8B5A3C" },
          { silhouette: "bag", color_hex: "#4B362A" },
        ],
      },
      {
        key: "off-duty-layers",
        title: "Off-duty layers",
        meta: "Travel · Relaxed",
        items: [
          { silhouette: "overshirt", color_hex: "#6B705C" },
          { silhouette: "tank", color_hex: "#F4EFE6" },
          { silhouette: "trousers", color_hex: "#D8C7B0" },
          { silhouette: "tote", color_hex: "#C9A87C" },
        ],
      },
    ];

    document.getElementById("view-discover").innerHTML = `
      <div class="container">
        <section class="hero-section">
          <div>
            <div class="eyebrow">PERSONAL STYLE. NOT A ONE-SIZE-FITS-ALL.</div>
            <h1 class="hero-title">A little AI.<br><span class="italic-serif">A lot more you.</span></h1>
            <p class="hero-copy">
              Outfits that feel right. For your tones, your proportions, and whatever's on your calendar.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
              <button class="btn btn-primary" onclick="Skenain.startQuiz()">Start Style Quiz →</button>
              <button class="btn btn-outline" onclick="Skenain.navigate('outfits')">Explore personal edit</button>
            </div>
            <p class="hero-subnote">About 2 minutes · No measurements judged.</p>
          </div>

          <div class="hero-card">
            <div class="hero-card-meta">
              <span>01 / THE EVERYDAY EDIT</span>
              <span>CURATED AROUND YOU</span>
            </div>
            <div style="background:var(--bg-subtle);border-radius:14px;padding:18px;border:1px solid var(--border-hairline);">
              ${App.renderFlatLaySVG(heroItems, 360, 230)}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;">
              <div>
                <div style="font-family:var(--font-serif);font-size:22px;font-weight:500;">Your tones. Your kind of style.</div>
                <div style="font-size:12px;color:var(--ink-muted);">Ivory · Camel · Espresso — built with what you own</div>
              </div>
              <div style="display:flex;gap:6px;">
                <span class="dot" style="width:16px;height:16px;background:#F4EFE6"></span>
                <span class="dot" style="width:16px;height:16px;background:#C2A078"></span>
                <span class="dot" style="width:16px;height:16px;background:#3B2B23"></span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div class="statement-strip">LESS GUESSWORK. MORE GOOD OUTFIT DAYS.</div>

      <div class="container">
        <section class="section-block" id="section-process">
          <div class="eyebrow">THE PROCESS</div>
          <h2 class="section-heading">Good style starts with you.</h2>
          <div class="process-grid">
            <div class="process-item">
              <div class="process-num tabular">01</div>
              <h3 class="process-title">Tell us a little.</h3>
              <p class="process-desc">Your tones, proportions, and the style you feel most yourself in.</p>
            </div>
            <div class="process-item">
              <div class="process-num tabular">02</div>
              <h3 class="process-title">Meet your matches.</h3>
              <p class="process-desc">Python color intelligence brings it together into outfits made for your real life—and your existing closet.</p>
            </div>
            <div class="process-item">
              <div class="process-num tabular">03</div>
              <h3 class="process-title">Make it your own.</h3>
              <p class="process-desc">Save what you love. Refine your profile and digital wardrobe as your style evolves.</p>
            </div>
          </div>
        </section>

        <section class="section-block" style="padding-top:16px;">
          <div class="eyebrow">A LITTLE OUTFIT INSPIRATION</div>
          <h2 class="section-heading">Your next <span class="italic-serif">"this is so me."</span></h2>
          <div class="inspiration-grid">
            ${inspoCards.map((c) => `
              <article class="lookbook-mini" onclick="Skenain.openOutfitDetailByKey('${c.key}', 'discover')">
                <div style="background:var(--bg-subtle);padding:20px;border-bottom:1px solid var(--border-hairline);">
                  ${App.renderFlatLaySVG(c.items, 300, 175)}
                </div>
                <div class="lookbook-mini-body">
                  <h3 class="lookbook-mini-title">${c.title}</h3>
                  <div style="font-size:12.5px;color:var(--ink-muted);">${c.meta}</div>
                </div>
              </article>
            `).join("")}
          </div>
        </section>
      </div>

      <section class="closing-cta">
        <div class="container">
          <h2 class="section-heading">Find your kind of well-dressed.</h2>
          <p style="color:var(--ink-secondary);margin:0 0 24px;">A wardrobe that works with you, not against you.</p>
          <button class="btn btn-primary" onclick="Skenain.startQuiz()">Start Style Quiz</button>
        </div>
      </section>

      <footer class="site-footer">
        <div class="container footer-inner">
          <div><span class="brand-wordmark" style="font-size:21px;">skenain</span> &nbsp;·&nbsp; Style, on your terms.</div>
          <div>Privacy &nbsp;·&nbsp; Terms &nbsp;·&nbsp; 2026 Skenain</div>
        </div>
      </footer>
    `;
  };
  App.openAuthModal = function (mode = "login") {
    const isSignup = mode === "signup";
    document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) Skenain.closeModal()">
        <div class="modal-card wide">
          <button class="modal-close" onclick="Skenain.closeModal()">×</button>
          <div class="auth-split">
            <div class="auth-form-pane">
              <div class="eyebrow">${isSignup ? "A LITTLE MORE YOU." : "YOUR STYLE, WAITING FOR YOU."}</div>
              <h2 class="serif" style="font-size:34px;font-weight:500;margin:8px 0 6px;line-height:1.1;">
                ${isSignup ? "Make room for you." : "Good to see you."}
              </h2>
              <p style="font-size:13px;color:var(--ink-muted);margin:0 0 20px;">
                ${isSignup ? "Save your favorites. Start with what you own." : "Your wardrobe. Your keepers. All right here."}
              </p>

              <button type="button" class="btn btn-outline btn-full" onclick="Skenain.handleGoogleLogin()" style="margin-bottom:16px;">
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.7 12.3c0-.7-.1-1.4-.2-2.1H12v4.5h6.6c-.3 1.5-1.1 2.8-2.4 3.7v3h3.9c2.3-2.1 3.6-5.2 3.6-9.1z"/>
                  <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.3 7.3 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.3 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.6H1.3C.5 8.2 0 10.1 0 12s.5 3.8 1.3 5.4l4-3.2z"/>
                  <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l4 3.2c.9-2.9 3.6-5 6.7-5z"/>
                </svg>
                Continue with Google
              </button>

              <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;color:var(--ink-muted);font-size:12px;">
                <span style="flex:1;height:1px;background:var(--border-hairline);"></span>
                <span>or continue with email</span>
                <span style="flex:1;height:1px;background:var(--border-hairline);"></span>
              </div>

              <form onsubmit="Skenain.submitAuthForm(event, '${mode}')" style="display:flex;flex-direction:column;gap:13px;">
                ${isSignup ? `
                  <div>
                    <label class="field-label">Name</label>
                    <input class="input" id="auth-name" type="text" required placeholder="Alya Pratama" />
                  </div>
                ` : ""}
                <div>
                  <label class="field-label">Email</label>
                  <input class="input" id="auth-email" type="email" required placeholder="you@example.com" />
                </div>
                <div>
                  <label class="field-label">Password</label>
                  <input class="input" id="auth-password" type="password" required minlength="6" placeholder="${isSignup ? "Create a password (min. 6 chars)" : "Enter your password"}" />
                </div>
                <button type="submit" class="btn btn-primary btn-full" style="margin-top:4px;">
                  ${isSignup ? "Create account" : "Log in"}
                </button>
              </form>

              <p style="text-align:center;font-size:12.5px;color:var(--ink-muted);margin-top:16px;">
                ${isSignup
                  ? `Already feel at home? <a href="#" onclick="event.preventDefault();Skenain.openAuthModal('login')" style="color:var(--ink-primary);font-weight:600;">Log in</a>`
                  : `New here? <a href="#" onclick="event.preventDefault();Skenain.openAuthModal('signup')" style="color:var(--ink-primary);font-weight:600;">Sign up</a>`
                }
              </p>
              ${isSignup ? `<p style="text-align:center;font-size:11px;color:var(--ink-muted);margin-top:8px;">By signing up, you agree to our Terms and Privacy Policy.</p>` : ""}
            </div>

            <div class="auth-editorial-pane">
              <div class="eyebrow">LESS NEW. MORE YOU.</div>
              <div>
                <p class="serif" style="font-size:28px;line-height:1.18;margin:0 0 12px;">
                  Good style begins with what <span class="italic-serif">feels like you.</span>
                </p>
                <p style="font-size:12.5px;color:var(--ink-muted);margin:0;">
                  Build your digital closet once, and let every outfit recommendation start with pieces already hanging in your wardrobe.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  App.openGuestSaveModal = function () {
    document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) Skenain.closeModal()">
        <div class="modal-card" style="max-width:420px;text-align:center;">
          <button class="modal-close" onclick="Skenain.closeModal()">×</button>
          <div class="eyebrow">KEEP WHAT FEELS LIKE YOU.</div>
          <h3 class="serif" style="font-size:32px;font-weight:500;margin:8px 0 8px;">Log in to save</h3>
          <p style="font-size:13.5px;color:var(--ink-secondary);margin:0 0 22px;">
            Keep your favorite looks close. Your next good outfit day starts here.
          </p>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <button class="btn btn-primary btn-full" onclick="Skenain.openAuthModal('login')">Log in</button>
            <button class="btn btn-outline btn-full" onclick="Skenain.openAuthModal('signup')">Create an account</button>
            <button class="btn btn-ghost btn-full" onclick="Skenain.closeModal()">Not now</button>
          </div>
        </div>
      </div>
    `;
  };

  App.submitAuthForm = async function (e, mode) {
    e.preventDefault();
    try {
      const email = document.getElementById("auth-email").value;
      const password = document.getElementById("auth-password").value;
      const payload = mode === "signup"
        ? { name: document.getElementById("auth-name").value, email, password, seed_demo_wardrobe: true }
        : { email, password };
      const res = await App.api(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(payload) });
      await App._completeLogin(res);
    } catch (err) {
      App.toast("Authentication failed", err.message);
    }
  };

  App.handleGoogleLogin = async function () {
    try {
      const res = await App.api("/api/auth/google", {
        method: "POST",
        body: JSON.stringify({ demo_name: "Alya Pratama", demo_email: "alya@skenain.studio" }),
      });
      await App._completeLogin(res);
    } catch (err) {
      App.toast("Google sign-in failed", err.message);
    }
  };

  App._completeLogin = async function (res) {
    App.state.token = res.token;
    localStorage.setItem("skenain_token", res.token);
    App.closeModal();
    await App.hydrateUserSession();
    App.toast(`Welcome, ${res.user.name}.`, "Your wardrobe and style profile are ready.");
    if (!res.has_profile) {
      App.startQuiz();
    } else {
      App.navigate("outfits");
    }
  };
  App.startQuiz = function () {
    App.state.quizStep = 1;
    App.navigate("quiz");
  };

  App.setQuizField = function (key, value) {
    App.state.profile[key] = value;
    App.renderQuiz();
  };

  App.toggleQuizStyle = function (styleId) {
    const arr = [...(App.state.profile.preferred_styles || [])];
    const idx = arr.indexOf(styleId);
    if (idx >= 0) {
      if (arr.length > 1) arr.splice(idx, 1);
    } else if (arr.length < 2) {
      arr.push(styleId);
    } else {
      arr.shift();
      arr.push(styleId);
    }
    App.state.profile.preferred_styles = arr;
    App.renderQuiz();
  };

  App.toggleUnits = function () {
    App.state.unitSystem = App.state.unitSystem === "metric" ? "imperial" : "metric";
    App.renderQuiz();
  };

  App.quizStepMove = async function (delta) {
    const next = App.state.quizStep + delta;
    if (next < 1) {
      App.navigate("discover");
      return;
    }
    if (next > 6) {
      if (App.state.user) {
        try {
          const res = await App.api("/api/profile", {
            method: "PUT",
            body: JSON.stringify(App.state.profile),
          });
          App.state.profile = res.profile;
          App.state.hasProfile = true;
        } catch (err) {
          App.toast("Could not save profile", err.message);
        }
      }
      App.state.seedOffset = 0;
      App.toast("Your personal edit is ready.", "Curated around your tones and proportions.");
      App.navigate("outfits");
      return;
    }
    App.state.quizStep = next;
    App.renderQuiz();
  };

  App.renderQuiz = function () {
    const step = App.state.quizStep;
    const p = App.state.profile;
    const stepStr = String(step).padStart(2, "0");

    let stepContent = "";
    if (step === 1) {
      stepContent = `
        <div class="eyebrow">YOUR PERSONAL STYLE, DECODED</div>
        <h2 class="section-heading">Let's find your colors.</h2>
        <p style="color:var(--ink-secondary);margin:0 0 24px;">Choose the swatch closest to your natural skin tone.</p>

        <div class="eyebrow">01 SKIN TONE</div>
        <div class="skintone-grid">
          ${SKIN_TONES.map((s) => `
            <button type="button" class="swatch-card ${p.skin_tone === s.id ? "selected" : ""}" onclick="Skenain.setQuizField('skin_tone', '${s.id}')">
              <span class="swatch-circle" style="background:${s.hex}"></span>
              <span style="font-size:12.5px;font-weight:500;">${s.id}</span>
            </button>
          `).join("")}
        </div>

        <div class="eyebrow" style="margin-bottom:12px;">02 UNDERTONE</div>
        <div class="option-grid-3">
          ${UNDERTONES.map((u) => `
            <button type="button" class="option-card ${p.undertone === u.id ? "selected" : ""}" onclick="Skenain.setQuizField('undertone', '${u.id}')">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                <span class="dot" style="background:${u.dot}"></span>
                <span class="option-title" style="margin:0;">${u.id}</span>
              </div>
              <p class="option-sub">${u.desc}</p>
            </button>
          `).join("")}
        </div>
        <p style="font-size:12px;color:var(--ink-muted);margin-top:18px;">
          Not sure? Check your wrist in daylight: green veins often suggest warm, blue suggests cool.<br>
          Skin tone isn't a rulebook. We use it to suggest colors, never to limit your style.
        </p>
      `;
    } else if (step === 2) {
      const isImp = App.state.unitSystem === "imperial";
      const hVal = isImp ? (p.height_cm / 30.48).toFixed(1) : (p.height_cm || 165);
      const wVal = isImp ? Math.round((p.weight_kg || 60) * 2.20462) : (p.weight_kg || 60);
      stepContent = `
        <div class="eyebrow">YOUR PERSONAL STYLE, DECODED</div>
        <h2 class="section-heading">A fit that feels like you.</h2>
        <p style="color:var(--ink-secondary);margin:0 0 22px;">A little context helps us recommend silhouettes you'll love.</p>

        <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
          <button type="button" class="pill-select" onclick="Skenain.toggleUnits()">
            ${isImp ? "ft / lbs ▾" : "cm / kg ▾"}
          </button>
        </div>

        <div class="option-grid-2" style="margin-bottom:26px;">
          <div>
            <label class="field-label">Height (${isImp ? "ft" : "cm"})</label>
            <input class="input tabular" type="number" step="${isImp ? "0.1" : "1"}" value="${hVal}"
              onchange="Skenain.state.profile.height_cm = ${isImp ? "Math.round(parseFloat(this.value)*30.48)" : "parseInt(this.value)||165"}" />
          </div>
          <div>
            <label class="field-label">Weight (${isImp ? "lbs" : "kg"})</label>
            <input class="input tabular" type="number" value="${wVal}"
              onchange="Skenain.state.profile.weight_kg = ${isImp ? "Math.round(parseFloat(this.value)/2.20462)" : "parseInt(this.value)||60"}" />
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="eyebrow">BODY SHAPE · OPTIONAL</span>
          <button type="button" class="btn btn-ghost btn-sm" onclick="Skenain.setQuizField('body_shape', '')">Prefer not to say? Skip body shape →</button>
        </div>
        <div class="option-grid-5">
          ${BODY_SHAPES.map((shape) => `
            <button type="button" class="option-card ${p.body_shape === shape ? "selected" : ""}" style="text-align:center;padding:14px 8px;"
              onclick="Skenain.setQuizField('body_shape', '${shape}')">
              ${App.renderBodyShapeSVG(shape)}
              <div style="font-size:12px;font-weight:600;margin-top:8px;">${shape}</div>
            </button>
          `).join("")}
        </div>
      `;
    } else if (step === 3) {
      stepContent = `
        <div class="eyebrow">YOUR PERSONAL STYLE, DECODED</div>
        <h2 class="section-heading">What's on your calendar?</h2>
        <p style="color:var(--ink-secondary);margin:0 0 24px;">Choose one occasion for your first set of outfits.</p>
        <div class="option-grid-2">
          ${OCCASIONS.map((o) => `
            <button type="button" class="option-card ${p.occasion === o.id ? "selected" : ""}" onclick="Skenain.setQuizField('occasion', '${o.id}')">
              <div class="option-title">${o.id}</div>
              <p class="option-sub">${o.desc}</p>
            </button>
          `).join("")}
        </div>
        <p style="font-size:12px;color:var(--ink-muted);margin-top:16px;">You can change the occasion on your results page.</p>
      `;
    } else if (step === 4) {
      const selected = p.preferred_styles || ["Minimal"];
      stepContent = `
        <div class="eyebrow">YOUR PERSONAL STYLE, DECODED</div>
        <h2 class="section-heading">What feels most like you?</h2>
        <p style="color:var(--ink-secondary);margin:0 0 8px;">Choose up to two. There's no wrong combination.</p>
        <div class="eyebrow" style="color:var(--accent-camel);margin-bottom:18px;">${selected.length} of 2 selected</div>
        <div class="option-grid-2">
          ${STYLES.map((s) => `
            <button type="button" class="option-card ${selected.includes(s.id) ? "selected" : ""}" onclick="Skenain.toggleQuizStyle('${s.id}')">
              <div class="option-title">${s.id}</div>
              <p class="option-sub">${s.desc}</p>
            </button>
          `).join("")}
        </div>
      `;
    } else if (step === 5) {
      stepContent = `
        <div class="eyebrow">YOUR PERSONAL STYLE, DECODED</div>
        <h2 class="section-heading">Good style. Your budget.</h2>
        <p style="color:var(--ink-secondary);margin:0 0 22px;">Set a comfortable range for the complete outfit.</p>
        <div class="eyebrow" style="margin-bottom:12px;">TOTAL OUTFIT BUDGET (IDR)</div>
        <div class="option-grid-2" style="margin-bottom:22px;">
          ${BUDGETS.map((b) => `
            <button type="button" class="option-card ${p.budget_range === b.id ? "selected" : ""}"
              onclick="Skenain.state.profile.budget_custom=${b.max};Skenain.setQuizField('budget_range', '${b.id}')">
              <div class="option-title tabular">${b.id}</div>
              <p class="option-sub">${b.desc}</p>
            </button>
          `).join("")}
        </div>
        <div style="max-width:260px;">
          <label class="field-label">Or set a custom maximum (Rp)</label>
          <input class="input tabular" type="number" min="250000" max="20000000" step="50000" value="${p.budget_custom || 3000000}"
            onchange="Skenain.state.profile.budget_custom = parseInt(this.value)||3000000" />
        </div>
        <p style="font-size:12px;color:var(--ink-muted);margin-top:12px;">Prices are estimates for the whole look, not per item.</p>
      `;
    } else if (step === 6) {
      stepContent = `
        <div class="eyebrow">YOUR PERSONAL STYLE, DECODED</div>
        <h2 class="section-heading">Dress for the forecast.</h2>
        <p style="color:var(--ink-secondary);margin:0 0 22px;">A few details help us get your layers just right.</p>

        <div style="max-width:360px;margin-bottom:22px;">
          <label class="field-label">Location (optional)</label>
          <input class="input" type="text" value="${p.location || "Jakarta, Indonesia"}"
            onchange="Skenain.state.profile.location = this.value" />
        </div>

        <div class="eyebrow" style="margin-bottom:10px;">TEMPERATURE</div>
        <div class="option-grid-3" style="margin-bottom:22px;">
          ${[
            { id: "Cold", desc: "Below 15°C" },
            { id: "Mild", desc: "15–23°C" },
            { id: "Warm", desc: "24°C & up" },
          ].map((t) => `
            <button type="button" class="option-card ${p.temperature === t.id ? "selected" : ""}" onclick="Skenain.setQuizField('temperature', '${t.id}')">
              <div class="option-title">${t.id}</div>
              <p class="option-sub">${t.desc}</p>
            </button>
          `).join("")}
        </div>

        <div class="eyebrow" style="margin-bottom:10px;">CONDITIONS</div>
        <div class="option-grid-3">
          ${["Sunny", "Cloudy", "Rainy"].map((c) => `
            <button type="button" class="option-card ${p.weather_condition === c ? "selected" : ""}" onclick="Skenain.setQuizField('weather_condition', '${c}')">
              <div class="option-title">${c}</div>
            </button>
          `).join("")}
        </div>
        <p style="font-size:12px;color:var(--ink-muted);margin-top:14px;">Using your selections, not live weather. Change anytime.</p>
      `;
    }

    document.getElementById("view-quiz").innerHTML = `
      <div class="quiz-shell">
        <aside class="quiz-rail">
          <div>
            <div class="eyebrow">YOUR STYLE, DECODED</div>
            <div class="quiz-step-big tabular">${stepStr}</div>
            <h3 class="serif" style="font-size:28px;font-weight:500;margin:0 0 8px;">A better fit starts with you.</h3>
            <p style="font-size:13px;color:var(--ink-secondary);margin:0;">
              No rules. No labels. Just a little guidance to find what makes you feel good.
            </p>
            <ul class="quiz-steps-nav">
              ${QUIZ_STEPS.map((s) => `
                <li class="${s.num === step ? "active" : s.num < step ? "done" : ""}" onclick="Skenain.state.quizStep=${s.num};Skenain.renderQuiz()">
                  <span class="step-dot tabular">${s.num < step ? "✓" : s.num}</span>
                  <span>${s.label}</span>
                </li>
              `).join("")}
            </ul>
          </div>
          <p style="font-size:12px;color:var(--ink-muted);margin:24px 0 0;">
            Your details stay yours. Edit them anytime in your profile.
          </p>
        </aside>

        <div class="quiz-workspace">
          <div>
            <div class="quiz-topbar">
              <button type="button" class="btn btn-ghost btn-sm" onclick="Skenain.navigate('discover')">Save & exit</button>
              <span class="eyebrow tabular">STEP ${stepStr}/06</span>
            </div>
            ${stepContent}
          </div>

          <div class="quiz-bottombar">
            <button type="button" class="btn btn-outline" onclick="Skenain.quizStepMove(-1)">← Back</button>
            <span style="font-size:12px;color:var(--ink-muted);text-align:center;">Your profile, your pace. Everything can be edited later.</span>
            <button type="button" class="btn btn-primary" onclick="Skenain.quizStepMove(1)">
              ${step === 6 ? "Find my outfits" : "Continue →"}
            </button>
          </div>
        </div>
      </div>
    `;
  };
})(window.Skenain);
