/**
 * ====================================================================
 * AROMA V1 DENTRO DO CADERNINHO INTERATIVO 3D
 * ====================================================================
 * Gera as 10 folhas físicas (20 páginas A4) do Cardápio Editorial Vinho:
 * - Folha 0 Frente: Capa Medalhão Verde (livro fechado)
 * - Folhas abertas (cur 1..9): Esq = Imagens (Rosé) | Dir = Descrições (Vinho)
 * - Folha 9 Verso: Contra-capa Índice (livro fechado atrás)
 */

(function () {
  var BRAND = window.AROMA_BRAND;
  var SPREADS = window.AROMA_SPREADS;
  var bookIn = document.getElementById("fdmBookIn");
  var tabbar = document.getElementById("fdmTabbar");
  var book = document.getElementById("fdmBook");
  if (!BRAND || !SPREADS || !bookIn) return;

  // Corrige caminhos relativos dos assets da pasta cardapios-aroma/
  var ASSET_BASE = "cardapios-aroma/";
  function fixPath(p) {
    if (!p) return "";
    if (p.indexOf("http") === 0) return p;
    return ASSET_BASE + p.replace(/^\.\//, "");
  }

  function titleCaseWord(word) {
    if (!word) return "";
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }

  function flattenItems(spread) {
    return spread.groups.reduce(function (acc, g) {
      return acc.concat(g.items);
    }, []);
  }

  function productImageTag(item) {
    var cls = item.isCutout ? "prod-img-cutout" : "prod-img-photo";
    return (
      '<img class="' + cls + '" src="' + item.img + '" alt="' + item.name +
      '" loading="eager" onerror="this.onerror=null;this.src=\'' + item.fallback +
      '\';this.className=\'prod-img-photo\';" />'
    );
  }

  function bleedSizeClass(word) {
    if (word.length >= 8) return "size-sm";
    if (word.length <= 5) return "size-lg";
    return "";
  }

  function galleryGridClass(count) {
    if (count <= 4) return "grid-4";
    if (count >= 7) return "grid-8";
    return "";
  }

  function densityClass(count) {
    return count >= 7 ? "density-7" : "";
  }

  function buildWavyOvalSvg() {
    var cx = 359, cy = 516, rx = 312, ry = 466, waves = 16, amp = 16, steps = 320;
    function makePath(inset, ampScale) {
      var pts = [];
      for (var i = 0; i < steps; i++) {
        var t = (i / steps) * Math.PI * 2;
        var wave = Math.cos(waves * t) * (amp * ampScale);
        var x = cx + (rx - inset + wave) * Math.cos(t);
        var y = cy + (ry - inset + wave) * Math.sin(t);
        pts.push((i === 0 ? "M" : "L") + " " + x.toFixed(1) + " " + y.toFixed(1));
      }
      return pts.join(" ") + " Z";
    }
    return (
      '<svg class="v1-medallion-svg" viewBox="0 0 718 1032" aria-hidden="true">' +
      '<path d="' + makePath(0, 1) + '" fill="#780a24" />' +
      '<path d="' + makePath(15, 0.88) + '" fill="#c8d4b4" />' +
      '<path d="' + makePath(28, 0.78) + '" fill="#f6efdd" />' +
      "</svg>"
    );
  }

  function renderFrontCover() {
    return (
      '<section class="menu-page v1-medallion-cover">' +
        '<div class="v1-medallion-wrap">' +
          buildWavyOvalSvg() +
          '<div class="v1-medallion-inner">' +
            '<div class="v1-medallion-sub">Cardápio Artesanal</div>' +
            '<img class="v1-medallion-logo" src="' + fixPath(BRAND.logoUrl) + '" alt="Aroma" />' +
            '<div class="v1-medallion-word">Aroma</div>' +
            '<div class="v1-medallion-divider"></div>' +
            '<p class="v1-medallion-quote">“Começa no aroma, conquista no sabor.”</p>' +
          "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderWelcomeGuardPage() {
    // Verso interno da capa limpo (guarda lisa rosé sem textos)
    return '<section class="menu-page v1-page v1-light"></section>';
  }

  function renderSummaryIndexPage() {
    var indexRows = SPREADS.map(function (s, i) {
      var p1 = String(i * 2 + 1).padStart(2, "0");
      var p2 = String(i * 2 + 2).padStart(2, "0");
      return (
        '<div class="v1-cover-row">' +
          "<span>" + s.spreadNumber + " · " + s.title + "</span>" +
          '<span style="color:var(--aroma-gold);">PÁG. ' + p1 + "–" + p2 + "</span>" +
        "</div>"
      );
    }).join("");

    return (
      '<section class="menu-page v1-page v1-dark">' +
        '<div class="v1-frame">' +
          '<div class="v1-page-num">SUMÁRIO • ÍNDICE</div>' +
          '<div class="v1-cover-center">' +
            '<div class="v1-kicker" style="color:var(--aroma-gold);">EXPERIÊNCIA GOURMET</div>' +
            '<div class="v1-script-sub" style="font-size:16px;">Cardápio Artesanal</div>' +
            '<img class="v1-cover-logo" src="' + fixPath(BRAND.logoUrl) + '" alt="Aroma" />' +
            '<div class="v1-cover-brand" style="font-size:74px;">Aroma</div>' +
            '<div style="font-size:13px;letter-spacing:0.2em;text-transform:uppercase;opacity:0.9;">CAFÉS ESPECIAIS • DOCES • SALGADOS</div>' +
            '<div class="v1-cover-index">' + indexRows + "</div>" +
            '<div style="font-size:12.5px;letter-spacing:0.1em;text-transform:uppercase;color:var(--aroma-gold);margin-top:4px;font-weight:700;">ESQUERDA: FOTOS &nbsp;•&nbsp; DIREITA: DESCRIÇÕES</div>' +
          "</div>" +
          '<div class="v1-bleed-brand size-lg">Menu</div>' +
        "</div>" +
      "</section>"
    );
  }

  function renderFinalBackCover() {
    return (
      '<section class="menu-page v1-back-stripes">' +
        '<div class="v1-back-seal">' +
          '<img class="v1-medallion-logo" style="width:62px;height:62px;" src="' + fixPath(BRAND.logoUrl) + '" alt="Aroma" />' +
          '<div class="v1-medallion-word" style="font-size:66px;">Aroma</div>' +
          '<div class="v1-medallion-sub" style="font-size:11px;">Cafeteria Artesanal</div>' +
        "</div>" +
      "</section>"
    );
  }

  function renderImagePage(spread, idx) {
    var items = flattenItems(spread);
    var needsFiller = items.length % 2 === 1;
    var fillerHtml = needsFiller
      ? '<div class="v1-editorial-filler"><div class="v1-filler-kicker">' + spread.fillerKicker + '</div><div class="v1-filler-text">' + spread.fillerText + "</div></div>"
      : "";

    var cards = items.map(function (item) {
      return (
        '<article class="v1-photo-card">' +
          '<div class="v1-photo-wrap">' +
            '<div class="v1-photo-halo"></div>' +
            '<span class="v1-num-badge">' + item.num + "</span>" +
            productImageTag(item) +
          "</div>" +
          '<div class="v1-photo-name">' + item.name + "</div>" +
          '<div class="v1-photo-price">' + item.price + "</div>" +
        "</article>"
      );
    }).join("") + fillerHtml;

    var pLeft = String(idx * 2 + 1).padStart(2, "0");
    return (
      '<section class="menu-page v1-page v1-light">' +
        '<div class="v1-frame">' +
          '<div class="v1-page-num">PÁG. ' + pLeft + " • IMAGENS</div>" +
          '<header class="v1-header">' +
            '<div class="v1-kicker">AROMA • GALERIA VISUAL</div>' +
            '<div class="v1-script-sub">Vitrine de</div>' +
            '<h1 class="v1-title">' + spread.title + "</h1>" +
            '<div class="v1-divider-line"></div>' +
          "</header>" +
          '<div class="v1-gallery-grid ' + galleryGridClass(items.length) + '">' + cards + "</div>" +
          '<div class="v1-bleed-brand ' + bleedSizeClass(spread.galleryScript) + '">' + titleCaseWord(spread.galleryScript) + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  function renderDescPage(spread, idx) {
    var items = flattenItems(spread);
    var pRight = String(idx * 2 + 2).padStart(2, "0");

    var groupsHtml = spread.groups.map(function (g) {
      return (
        "<div>" +
          '<div class="v1-group-title">' + g.name + "</div>" +
          g.items.map(function (item) {
            return (
              '<div class="v1-item">' +
                '<div class="v1-item-top">' +
                  '<div class="v1-item-name"><span class="v1-item-num">' + item.num + "</span>" + item.name + "</div>" +
                  '<div class="v1-item-price">' + item.price + "</div>" +
                "</div>" +
                (item.sizes ? '<div class="v1-item-sizes-row">' + item.sizes + "</div>" : "") +
                '<div class="v1-item-desc">' + item.desc + "</div>" +
              "</div>"
            );
          }).join("") +
        "</div>"
      );
    }).join("");

    var iconHtml = spread.cornerIcon
      ? '<img class="v1-corner-icon icon-' + spread.spreadNumber + '" src="' + fixPath(spread.cornerIcon) + '" alt="" aria-hidden="true" />'
      : "";

    return (
      '<section class="menu-page v1-page v1-dark">' +
        '<div class="v1-frame">' +
          '<div class="v1-page-num">PÁG. ' + pRight + " • DESCRIÇÕES</div>" +
          '<header class="v1-header">' +
            '<div class="v1-kicker" style="color:var(--aroma-gold);">AROMA • NOTAS &amp; SABORES</div>' +
            '<div class="v1-script-sub">Cardápio de</div>' +
            '<h1 class="v1-title">' + spread.title + "</h1>" +
            '<div class="v1-divider-line"></div>' +
          "</header>" +
          '<div class="v1-menu-list ' + densityClass(items.length) + '">' + groupsHtml + "</div>" +
          iconHtml +
          '<div class="v1-bleed-brand ' + bleedSizeClass(spread.scriptWord) + '">' + titleCaseWord(spread.scriptWord) + "</div>" +
        "</div>" +
      "</section>"
    );
  }

  // Monta as 11 folhas físicas (0..10):
  // - Fechado frente (cur 0): Capa Medalhão Verde
  // - Primeira abertura (cur 1): Esq = Sumário/Índice (2ª pág!) | Dir = Boas-vindas Rosé (ou vice-versa: Esq = Boas-vindas Rosé | Dir = Sumário Vinho)
  // - Aberturas 2..10 (cur 2..10): Esq = Imagens (Rosé) | Dir = Descrições (Vinho)
  // - Fechado atrás (cur 11): Contra-capa Listrada Vinho & Verde
  var leavesHtml = [];

  // Folha 0: Frente = Capa Medalhão Verde | Verso = Guarda Boas-vindas Rosé
  leavesHtml.push(
    '<div class="leaf" data-i="0">' +
      '<div class="face front aroma-face"><div class="aroma-face-clip">' + renderFrontCover() + "</div></div>" +
      '<div class="face back aroma-face"><div class="aroma-face-clip">' + renderWelcomeGuardPage() + "</div></div>" +
    "</div>"
  );

  // Folha 1: Frente = Sumário / Índice (logo ao abrir a capa!) | Verso = Pág. 01 Imagens (Cafés)
  leavesHtml.push(
    '<div class="leaf" data-i="1">' +
      '<div class="face front aroma-face"><div class="aroma-face-clip">' + renderSummaryIndexPage() + "</div></div>" +
      '<div class="face back aroma-face"><div class="aroma-face-clip">' + renderImagePage(SPREADS[0], 0) + "</div></div>" +
    "</div>"
  );

  // Folhas 2..10: Frente = Pág. Par Descrições (cat i-2) | Verso = Pág. Ímpar Imagens (cat i-1) ou Contra-capa final
  for (var i = 0; i < SPREADS.length; i++) {
    var curSpread = SPREADS[i];
    var nextSpread = SPREADS[i + 1];

    var backHtml = nextSpread
      ? renderImagePage(nextSpread, i + 1)
      : renderFinalBackCover();

    leavesHtml.push(
      '<div class="leaf" data-i="' + (i + 2) + '">' +
        '<div class="face front aroma-face">' +
          '<div class="aroma-face-clip">' + renderDescPage(curSpread, i) + "</div>" +
        "</div>" +
        '<div class="face back aroma-face">' +
          '<div class="aroma-face-clip">' + backHtml + "</div>" +
        "</div>" +
      "</div>"
    );
  }

  bookIn.innerHTML =
    '<div class="shadow l"></div>' +
    '<div class="shadow r"></div>' +
    leavesHtml.join("") +
    '<div class="spiral"></div>';

  if (tabbar) {
    tabbar.innerHTML = "";
  }

  // Escala dinâmica pixel-perfect para encaixar 794px exatamente na largura da folha 3D
  function syncScale() {
    var firstLeaf = bookIn.querySelector(".leaf");
    if (!firstLeaf || !book) return;
    var w = firstLeaf.offsetWidth;
    if (w > 0) {
      book.style.setProperty("--aroma-scale", (w / 794).toFixed(5));
    }
  }

  if (window.ResizeObserver) {
    new ResizeObserver(syncScale).observe(bookIn);
  }
  window.addEventListener("resize", syncScale);
  requestAnimationFrame(syncScale);
})();
