(function (App) {
  function strokeFor(hex) {
    const dark = ["#1E1D1B", "#3B2B23", "#4B362A", "#26364D", "#373A3D"].includes((hex || "").toUpperCase());
    return dark ? "#7A7269" : "#2D2824";
  }

  App.renderGarmentSVG = function (silhouette = "shirt", colorHex = "#F4EFE6", size = 110) {
    const stroke = strokeFor(colorHex);
    const fill = colorHex || "#F4EFE6";
    let shapes = "";

    switch (silhouette) {
      case "trousers":
        shapes = `
          <path d="M34 18 H86 L92 104 H67 L60 48 L53 104 H28 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <line x1="34" y1="26" x2="86" y2="26" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="60" y1="18" x2="60" y2="34" stroke="${stroke}" stroke-width="1.2"/>
        `;
        break;
      case "overshirt":
        shapes = `
          <path d="M40 20 L60 28 L80 20 L102 36 L94 64 L84 59 L84 102 H36 V59 L26 64 L18 36 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <line x1="60" y1="28" x2="60" y2="102" stroke="${stroke}" stroke-width="1.3"/>
          <rect x="42" y="46" width="12" height="14" rx="1.5" fill="none" stroke="${stroke}" stroke-width="1.1"/>
          <rect x="66" y="46" width="12" height="14" rx="1.5" fill="none" stroke="${stroke}" stroke-width="1.1"/>
        `;
        break;
      case "polo":
        shapes = `
          <path d="M43 20 L60 29 L77 20 L98 34 L90 54 L80 49 L80 100 H40 V49 L30 54 L22 34 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M48 22 L60 36 L72 22" fill="none" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="60" y1="36" x2="60" y2="52" stroke="${stroke}" stroke-width="1.2"/>
        `;
        break;
      case "tank":
      case "tee":
        shapes = silhouette === "tank"
          ? `<path d="M42 22 H50 C52 34 68 34 70 22 H78 L82 48 L84 100 H36 L38 48 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>`
          : `<path d="M44 22 C50 30 70 30 76 22 L98 34 L90 52 L80 48 L80 100 H40 V48 L30 52 L22 34 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>`;
        break;
      case "loafers":
        shapes = `
          <path d="M22 72 C24 54 38 50 56 54 L88 64 C96 66 100 72 98 80 H22 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M20 80 H99 V85 H20 Z" fill="#2D2824"/>
          <path d="M46 56 H68 L66 64 H46 Z" fill="none" stroke="${stroke}" stroke-width="1.2"/>
        `;
        break;
      case "sneakers":
        shapes = `
          <path d="M22 76 L32 48 L50 54 L76 62 C88 64 96 68 98 76 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <rect x="20" y="76" width="80" height="8" rx="3" fill="#FAF8F4" stroke="#2D2824" stroke-width="1.4"/>
          <line x1="50" y1="57" x2="58" y2="62" stroke="${stroke}" stroke-width="1.2"/>
          <line x1="58" y1="60" x2="66" y2="65" stroke="${stroke}" stroke-width="1.2"/>
        `;
        break;
      case "tote":
      case "bag":
        shapes = `
          <path d="M44 44 V32 C44 22 76 22 76 32 V44" fill="none" stroke="${stroke}" stroke-width="1.8"/>
          <path d="M28 44 H92 L88 96 H32 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <line x1="32" y1="54" x2="88" y2="54" stroke="${stroke}" stroke-width="1" stroke-dasharray="3 3"/>
        `;
        break;
      case "hoops":
      case "necklace":
        shapes = silhouette === "hoops"
          ? `<circle cx="46" cy="62" r="18" fill="none" stroke="${fill}" stroke-width="4.5"/><circle cx="46" cy="62" r="18" fill="none" stroke="${stroke}" stroke-width="1"/><circle cx="76" cy="62" r="18" fill="none" stroke="${fill}" stroke-width="4.5"/><circle cx="76" cy="62" r="18" fill="none" stroke="${stroke}" stroke-width="1"/>`
          : `<path d="M36 28 C36 74 84 74 84 28" fill="none" stroke="${fill}" stroke-width="2.5"/><circle cx="60" cy="66" r="5" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
        break;
      default: 
        shapes = `
          <path d="M44 18 L60 28 L76 18 L100 34 L94 60 L82 55 L82 102 H38 V55 L26 60 L20 34 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M46 19 L55 32 L60 28 L65 32 L74 19" fill="none" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="60" y1="28" x2="60" y2="102" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="60" cy="44" r="1.4" fill="${stroke}"/>
          <circle cx="60" cy="60" r="1.4" fill="${stroke}"/>
          <circle cx="60" cy="76" r="1.4" fill="${stroke}"/>
        `;
    }

    return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${shapes}</svg>`;
  };

  App.renderFlatLaySVG = function (items = [], width = 320, height = 190) {
    const slots = [
      { x: 18, y: 12, s: 102 },
      { x: 118, y: 20, s: 104 },
      { x: 222, y: 14, s: 82 },
      { x: 222, y: 98, s: 74 },
      { x: 18, y: 116, s: 64 },
    ];
    const pieces = items.slice(0, 5);
    const rendered = pieces.map((it, idx) => {
      const pos = slots[idx] || { x: 20, y: 20, s: 70 };
      const inner = App.renderGarmentSVG(it.silhouette || "shirt", it.color_hex || "#F4EFE6", pos.s)
        .replace(/^<svg[^>]*>/, "")
        .replace(/<\/svg>$/, "");
      return `<g transform="translate(${pos.x}, ${pos.y}) scale(${(pos.s / 120).toFixed(3)})">${inner}</g>`;
    }).join("");

    return `
      <svg viewBox="0 0 320 190" style="width:100%;height:${height}px;display:block;" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="320" height="190" rx="10" fill="#F5F1EA"/>
        <circle cx="275" cy="36" r="52" fill="#EDE6DA" opacity="0.55"/>
        <circle cx="52" cy="160" r="44" fill="#EAE2D4" opacity="0.5"/>
        ${rendered}
      </svg>
    `;
  };

  App.renderBodyShapeSVG = function (shape) {
    const map = {
      Pear: `<path d="M22 10 H38 L44 50 H16 Z" fill="#EAE2D4" stroke="#46403A" stroke-width="1.4"/>`,
      Hourglass: `<path d="M16 10 H44 L34 30 L44 50 H16 L26 30 Z" fill="#EAE2D4" stroke="#46403A" stroke-width="1.4"/>`,
      Rectangle: `<rect x="19" y="10" width="22" height="40" rx="3" fill="#EAE2D4" stroke="#46403A" stroke-width="1.4"/>`,
      Apple: `<ellipse cx="30" cy="30" rx="15" ry="20" fill="#EAE2D4" stroke="#46403A" stroke-width="1.4"/>`,
      "Inverted triangle": `<path d="M15 10 H45 L37 50 H23 Z" fill="#EAE2D4" stroke="#46403A" stroke-width="1.4"/>`,
    };
    return `<svg width="46" height="46" viewBox="0 0 60 60" style="margin:0 auto;display:block;">${map[shape] || map.Rectangle}</svg>`;
  };
})(window.Skenain);
