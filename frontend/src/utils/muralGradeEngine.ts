/**
 * ====================================================================
 * AROMA • AVALIAÇÕES NA GRADE ARAMADA (1 TELA) + MODAL TODAS AS AVALIAÇÕES
 * ====================================================================
 * - Grade aramada ocupa exatamente 1 tela com até 5 destaques "tortinhos" + card "+ avaliar"
 * - Texturas reais de fibra/grão de papel, papel rasgado, pautado, quadriculado, kraft, ingresso e polaroid
 * - 4 grampinhos fotorrealistas + 10 adesivos em traço preto da Aroma
 * - Filtros na grade + botão "ver todas" abrindo visualização editorial limpa (sem grade)
 */
// @ts-nocheck
export function mountReviewsMural(root: HTMLElement): () => void {
  var controller = new AbortController();
  var STORAGE_KEY = "aroma_avaliacoes_grade_v4";

  var CLIPS = {
    "binder-vinho": { src: "/mural-assets/clips/clip-binder-vinho.png", cls: "clip-binder" },
    "binder-verde": { src: "/mural-assets/clips/clip-binder-verde.png", cls: "clip-binder" },
    "bulldog-ondulado": { src: "/mural-assets/clips/clip-bulldog-ondulado.png", cls: "clip-bulldog" },
    "bulldog-reto": { src: "/mural-assets/clips/clip-bulldog-reto.png", cls: "clip-bulldog" }
  };
  var CLIP_KEYS = Object.keys(CLIPS);

  // Fitas washi e detalhes de scrapbook 100% automáticos (só aparecem em ALGUMAS folhas!)
  var DECO_TAPES = {
    "fita-verde": "/mural-assets/stickers-deco/deco-fita-verde.png",
    "fita-quadriculada": "/mural-assets/stickers-deco/deco-fita-quadriculada.png"
  };

  var AUTO_DECOS = {
    "asterisco":       { src: "/mural-assets/stickers-deco/deco-asterisco.png",       w: 44 },
    "estrela-preta":   { src: "/mural-assets/stickers-deco/deco-estrela-preta.png",   w: 44 },
    "barcode-rasgado": { src: "/mural-assets/stickers-deco/deco-barcode-rasgado.png", w: 54 },
    "barcode-dobrado": { src: "/mural-assets/stickers-deco/deco-barcode-dobrado.png", w: 54 },
    "estrela-botao":   { src: "/mural-assets/stickers-deco/deco-estrela-botao.png",   w: 56 }
  };

  // Somente os 10 desenhos da Aroma em traço preto ficam no seletor do cliente!
  var STICKERS = {
    "logo-aroma": "/mural-assets/stickers/logo-aroma.png?v=3",
    "moka": "/mural-assets/stickers/moka.png?v=3",
    "matcha": "/mural-assets/stickers/matcha.png?v=3",
    "leitura": "/mural-assets/stickers/leitura.png?v=3",
    "paes": "/mural-assets/stickers/paes.png?v=3",
    "bolos": "/mural-assets/stickers/bolos.png?v=3",
    "donuts": "/mural-assets/stickers/donuts.png?v=3",
    "cookie": "/mural-assets/stickers/cookie.png?v=3",
    "laranjas": "/mural-assets/stickers/laranjas.png?v=3",
    "bule": "/mural-assets/stickers/bule.png?v=3"
  };

  var STAR_MOODS = {
    1: "Pode melhorar",
    2: "Razoável",
    3: "Gostei!",
    4: "Amei muito ✦",
    5: "Inesquecível ✦"
  };

  // Posições orgânicas "tortinhas" bem espaçadas na grade de 1 tela (sem cortar embaixo nem sobrepor texto)
  var COLLAGE_SLOTS = [
    { x: "3%",    y: "5.5%", w: "27%",   rot: "-4.5deg", z: 3 },
    { x: "35.5%", y: "7.5%", w: "26.5%", rot: "3.4deg",  z: 4 },
    { x: "66.5%", y: "9%",   w: "30%",   rot: "-3.2deg", z: 3 },
    { x: "5.5%",  y: "50%",  w: "26.5%", rot: "4.1deg",  z: 5 },
    { x: "37.5%", y: "51%",  w: "27%",   rot: "-3.8deg", z: 4 }
  ];
  var CTA_SLOT = { x: "70%", y: "48%", w: "24%", rot: "4.6deg", z: 5 };

  // Folhas reais recortadas das referências:
  // - img + imgClass: renderizadas como <img> separada do texto (zero bug de filter/transform no Chrome!)
  // - fastener: "tape" OU "clip" (nunca os dois juntos)
  // - autoDeco: detalhe de scrapbook automático só em ALGUMAS folhas (null nas demais!)
  var PAPER_STYLES = [
    { type: "pautado-rasgado", img: "/mural-assets/papers/paper-pautado-rasgado.png", imgClass: "",                    dark: false, fastener: "tape", tape: "fita-verde",        tapePos: "tape-top",       backing: false, autoDeco: "estrela-botao",   decoPos: "pos-bl" },
    { type: "espiral-vinho",   img: "/mural-assets/papers/paper-espiral-creme.png",   imgClass: "",                    dark: false, fastener: "clip", tape: null,                tapePos: "",               backing: true,  autoDeco: null,              decoPos: "" },
    { type: "tag-vintage",     img: "/mural-assets/papers/paper-tag.png",             imgClass: "",                    dark: false, fastener: "clip", tape: null,                tapePos: "",               backing: false, autoDeco: "asterisco",       decoPos: "pos-tr" },
    { type: "oliva-chanfrado", img: "/mural-assets/papers/paper-oliva.png",           imgClass: "is-cover clip-oliva", dark: true,  fastener: "tape", tape: "fita-quadriculada", tapePos: "tape-corner-tr", backing: false, autoDeco: "barcode-dobrado", decoPos: "pos-bl" },
    { type: "algodao-rasgado", img: "/mural-assets/papers/paper-algodao.png",         imgClass: "is-cover clip-rasgado", dark: false, fastener: "clip", tape: null,              tapePos: "",               backing: false, autoDeco: null,              decoPos: "" },
    { type: "pautado-salvia",  img: "/mural-assets/papers/paper-pautado-salvia.png",  imgClass: "",                    dark: false, fastener: "tape", tape: "fita-verde",        tapePos: "tape-top",       backing: false, autoDeco: "estrela-preta",   decoPos: "pos-tr" },
    { type: "salvia-liso",     img: "/mural-assets/papers/paper-salvia.png",          imgClass: "is-cover",            dark: false, fastener: "clip", tape: null,                tapePos: "",               backing: false, autoDeco: "barcode-rasgado", decoPos: "pos-bl" }
  ];

  var STARTER_REVIEWS = [
    {
      id: 101,
      stars: 5,
      fav: "Matcha Latte Gelado",
      texto: "O cheirinho de café passado na hora já abraça na entrada! Pedi Matcha Latte e croissant folhado — perfeito.",
      author: "Mariana S.",
      date: "há 2 dias",
      clip: "binder-vinho",
      paperIdx: 0,
      stickers: ["matcha"],
      photos: []
    },
    {
      id: 102,
      stars: 5,
      fav: "Cappuccino Artesanal",
      texto: "Meu cantinho favorito para ler à tarde. Espuma cremosa e atendimento super carinhoso!",
      author: "@camila.ferreira",
      date: "há 4 dias",
      clip: "binder-vinho",
      paperIdx: 4,
      stickers: [],
      photos: [
        "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_cappuccino-main-1795635749969.jpg"
      ]
    },
    {
      id: 103,
      stars: 5,
      fav: "Red Velvet & Donuts",
      texto: "Bolo Red Velvet que derrete na boca e donuts quentinhos!",
      author: "Beatriz & Lucas",
      date: "há 5 dias",
      clip: "binder-verde",
      paperIdx: 2,
      stickers: [],
      photos: []
    },
    {
      id: 104,
      stars: 5,
      fav: "Ambiente & Atendimento",
      texto: "Começa no aroma e conquista no sabor mesmo! Cada detalhe do cardápio parece feito com carinho.",
      author: "Fernanda M.",
      date: "há 1 semana",
      clip: "bulldog-reto",
      paperIdx: 3,
      stickers: ["logo-aroma"],
      photos: []
    },
    {
      id: 105,
      stars: 4,
      fav: "Chá da Tarde & Cookies",
      texto: "Os cookies com gotas de chocolate são absurdos de bons! Amei o chá quentinho na porcelana.",
      author: "@juliana.cafe",
      date: "há 1 semana",
      clip: "binder-vinho",
      paperIdx: 1,
      stickers: ["bule"],
      photos: []
    },
    {
      id: 106,
      stars: 5,
      fav: "Folhados & Suco Fresco",
      texto: "Café da manhã de domingo impecável! Croissant crocante e suco natural geladinho.",
      author: "Rafael O.",
      date: "há 2 semanas",
      clip: "binder-vinho",
      paperIdx: 5,
      stickers: ["paes"],
      photos: []
    },
    {
      id: 107,
      stars: 5,
      fav: "Cinnamon Roll",
      texto: "O melhor cinnamon roll que já comi! Quentinho, macio e cobertura na medida certa.",
      author: "Letícia P.",
      date: "há 2 semanas",
      clip: "bulldog-ondulado",
      paperIdx: 6,
      stickers: ["donuts"],
      photos: []
    },
    {
      id: 108,
      stars: 4,
      fav: "Toast & Café Coado",
      texto: "Lugar super aconchegante para trabalhar à tarde. Café coado aromático demais!",
      author: "@pedro.henrique",
      date: "há 3 semanas",
      clip: "binder-verde",
      paperIdx: 4,
      stickers: ["leitura"],
      photos: []
    }
  ];

  // ============================================================
  // TEXTURAS PROCEDURAIS DE PAPEL (FIBRAS + GRÃO DA VERSÃO ORIGINAL)
  // ============================================================
  function seededRand(seed) {
    var t = (seed >>> 0) || 1;
    return function () {
      t = (t + 1831565813) | 0;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeFiberTexture() {
    var s = 220;
    var c = document.createElement("canvas");
    c.width = c.height = s;
    var ctx = c.getContext("2d");
    var rng = seededRand(5);
    for (var i = 0; i < 420; i++) {
      var x = rng() * s;
      var y = rng() * s;
      var len = 3 + 14 * rng();
      var ang = rng() * Math.PI;
      ctx.strokeStyle = rng() > 0.5
        ? "rgba(56,47,45," + (0.05 + 0.12 * rng()) + ")"
        : "rgba(175,124,87," + (0.08 + 0.16 * rng()) + ")";
      ctx.lineWidth = 0.3 + 0.7 * rng();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + Math.cos(ang) * len * 0.5 + 4 * (rng() - 0.5),
        y + Math.sin(ang) * len * 0.5 + 4 * (rng() - 0.5),
        x + Math.cos(ang) * len,
        y + Math.sin(ang) * len
      );
      ctx.stroke();
    }
    for (var j = 0; j < 90; j++) {
      ctx.fillStyle = "rgba(56,47,45," + (0.06 + 0.14 * rng()) + ")";
      ctx.beginPath();
      ctx.arc(rng() * s, rng() * s, 0.4 + 0.9 * rng(), 0, Math.PI * 2);
      ctx.fill();
    }
    return c.toDataURL("image/png");
  }

  function makeNoiseTexture() {
    var c = document.createElement("canvas");
    c.width = c.height = 140;
    var ctx = c.getContext("2d");
    var img = ctx.createImageData(140, 140);
    var rng = seededRand(3);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = 200 + 55 * rng();
      img.data[i] = v;
      img.data[i + 1] = 0.97 * v;
      img.data[i + 2] = 0.9 * v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL("image/png");
  }

  root.style.setProperty("--paper-fibra", "url(" + makeFiberTexture() + ")");
  root.style.setProperty("--paper-noise", "url(" + makeNoiseTexture() + ")");

  // ============================================================
  // ESTADO E DOM
  // ============================================================
  var reviews = loadReviews();
  var gridFilter = "all";
  var allModalFilter = "all";
  var allModalSort = "recent";

  var selectedStars = 5;
  var selectedClip = "binder-vinho";
  var selectedStickers = [];
  var selectedTags = [];
  var uploadedPhotos = [];

  var wireGridCanvas = root.querySelector("#wireGridCanvas");
  var gridCaption = root.querySelector("#gridCaption");
  var avgScoreEl = root.querySelector("#avgScore");
  var avgStarsEl = root.querySelector("#avgStars");
  var totalCountEl = root.querySelector("#totalCount");
  var btnAllCount = root.querySelector("#btnAllCount");
  var filterPills = root.querySelector("#filterPills");

  // Modal "Todas as Avaliações"
  var allModal = root.querySelector("#allReviewsModal");
  var allAvgScore = root.querySelector("#allAvgScore");
  var allAvgStars = root.querySelector("#allAvgStars");
  var allTotalCount = root.querySelector("#allTotalCount");
  var allRatingBars = root.querySelector("#allRatingBars");
  var allFilterPills = root.querySelector("#allFilterPills");
  var allSortSelect = root.querySelector("#allSortSelect");
  var allReviewsList = root.querySelector("#allReviewsList");

  // Modal "Nova Avaliação"
  var reviewModal = root.querySelector("#reviewModal");
  var reviewForm = root.querySelector("#reviewForm");
  var starPicker = root.querySelector("#starPicker");
  var starMood = root.querySelector("#starMood");
  var tagChips = root.querySelector("#tagChips");
  var favItemInput = root.querySelector("#favItemInput");
  var reviewText = root.querySelector("#reviewText");
  var charCounter = root.querySelector("#charCounter");
  var reviewAuthor = root.querySelector("#reviewAuthor");
  var clipPicker = root.querySelector("#clipPicker");
  var stickerPicker = root.querySelector("#stickerPicker");
  var stickerCount = root.querySelector("#stickerCount");
  var photoInput = root.querySelector("#photoInput");
  var photoPreviewRow = root.querySelector("#photoPreviewRow");
  var formError = root.querySelector("#formError");
  if (!wireGridCanvas || !gridCaption || !avgScoreEl || !avgStarsEl || !totalCountEl || !btnAllCount || !filterPills || !allModal || !allAvgScore || !allAvgStars || !allTotalCount || !allRatingBars || !allFilterPills || !allSortSelect || !allReviewsList || !reviewModal || !reviewForm || !starPicker || !starMood || !tagChips || !favItemInput || !reviewText || !charCounter || !reviewAuthor || !stickerPicker || !stickerCount || !photoInput || !photoPreviewRow || !formError) {
    return function () {};
  }
  void selectedClip;
  void clipPicker;

  function loadReviews() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return STARTER_REVIEWS.slice();
  }

  function saveReviews() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch (e) {}
  }

  function applyFilter(list, filterKey) {
    return list.filter(function (r) {
      if (filterKey === "5") return r.stars === 5;
      if (filterKey === "4") return r.stars === 4;
      if (filterKey === "3") return r.stars <= 3;
      if (filterKey === "photos") return r.photos && r.photos.length > 0;
      return true;
    });
  }

  function renderSummaryNumbers() {
    var count = reviews.length;
    var sum = reviews.reduce(function (acc, r) { return acc + (Number(r.stars) || 5); }, 0);
    var avg = count ? sum / count : 5;
    var avgText = avg.toFixed(1).replace(".", ",");
    var starsStr = "★".repeat(Math.round(avg)) + "☆".repeat(5 - Math.round(avg));
    var countText = count === 1 ? "1 avaliação" : count + " avaliações";

    avgScoreEl.textContent = avgText;
    avgStarsEl.textContent = starsStr;
    totalCountEl.textContent = countText;
    btnAllCount.textContent = String(count);

    allAvgScore.textContent = avgText;
    allAvgStars.textContent = starsStr;
    allTotalCount.textContent = countText;

    // Barras de distribuição 5★ -> 1★ no modal completo
    allRatingBars.innerHTML = "";
    for (var s = 5; s >= 1; s--) {
      var c = reviews.filter(function (r) { return r.stars === s; }).length;
      var pct = count ? Math.round((c / count) * 100) : 0;
      var row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML =
        "<span>" + s + " ★</span>" +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
        "<span>" + c + "</span>";
      allRatingBars.appendChild(row);
    }
  }

  // ============================================================
  // RENDERIZAÇÃO DA GRADE DE 1 TELA (NOTINHAS TORTINHAS EM PAPEL REAL)
  // ============================================================
  function truncateText(str, maxLen) {
    if (!str || str.length <= maxLen) return str || "";
    return str.slice(0, maxLen).replace(/\s+\S*$/, "") + "…";
  }

  function buildCtaNote() {
    var note = document.createElement("article");
    note.className = "pinned-note is-cta t-pautado-salvia";
    note.style.setProperty("--x", CTA_SLOT.x);
    note.style.setProperty("--y", CTA_SLOT.y);
    note.style.setProperty("--w", CTA_SLOT.w);
    note.style.setProperty("--rot", CTA_SLOT.rot);
    note.style.setProperty("--z", CTA_SLOT.z);
    note.setAttribute("role", "button");
    note.setAttribute("tabindex", "0");

    var clip = document.createElement("img");
    clip.src = CLIPS["bulldog-ondulado"].src;
    clip.alt = "";
    clip.className = "card-clip clip-bulldog";
    clip.style.setProperty("--clip-rot", "-4deg");
    note.appendChild(clip);

    var stage = document.createElement("div");
    stage.className = "paper-stage";

    var bgImg = document.createElement("img");
    bgImg.src = "/mural-assets/papers/paper-pautado-salvia.png";
    bgImg.alt = "";
    bgImg.className = "paper-bg-img";
    stage.appendChild(bgImg);

    var content = document.createElement("div");
    content.className = "paper-content";
    content.innerHTML =
      '<span class="cta-plus">+</span>' +
      '<span class="cta-title">deixar avaliação</span>' +
      '<span class="cta-sub">dê suas estrelas e prenda seu papelzinho aqui ✦</span>';
    stage.appendChild(content);
    note.appendChild(stage);

    note.addEventListener("click", openReviewModal);
    note.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openReviewModal();
      }
    });
    return note;
  }

  function buildPinnedNote(item, slot, isNew, overridePaperIdx) {
    var rng = seededRand(item.id || 1);
    var hasPhotos = item.photos && item.photos.length > 0;
    var chosenIdx = overridePaperIdx != null ? overridePaperIdx : (item.paperIdx != null ? item.paperIdx : Math.floor(rng() * PAPER_STYLES.length));
    var pStyle = PAPER_STYLES[chosenIdx % PAPER_STYLES.length];
    var paperType = (hasPhotos && !pStyle.backing) ? "polaroid" : pStyle.type;

    var note = document.createElement("article");
    note.className = "pinned-note t-" + paperType + (pStyle.dark && !hasPhotos ? " is-dark" : "") + (isNew ? " is-new" : "");
    note.style.setProperty("--x", slot.x);
    note.style.setProperty("--y", slot.y);
    note.style.setProperty("--w", slot.w);
    note.style.setProperty("--rot", slot.rot);
    note.style.setProperty("--z", slot.z);

    // Folha dupla com cartão vinho deslocado atrás (estilo referência 5)
    if (pStyle.backing) {
      var back = document.createElement("div");
      back.className = "paper-backing";
      note.appendChild(back);
    }

    // Prendedor natural: ou grampinho real OU fita washi (nunca sobrepostos!)
    if (pStyle.fastener === "clip" || !pStyle.tape) {
      var clipKey = CLIPS[item.clip] ? item.clip : CLIP_KEYS[Math.floor(rng() * CLIP_KEYS.length)];
      var clipInfo = CLIPS[clipKey];
      var clipImg = document.createElement("img");
      clipImg.src = clipInfo.src;
      clipImg.alt = "";
      clipImg.className = "card-clip " + clipInfo.cls;
      clipImg.style.setProperty("--clip-rot", (rng() * 10 - 5).toFixed(1) + "deg");
      note.appendChild(clipImg);
    } else if (DECO_TAPES[pStyle.tape]) {
      var tapeImg = document.createElement("img");
      tapeImg.src = DECO_TAPES[pStyle.tape];
      tapeImg.alt = "";
      tapeImg.className = "sheet-tape " + (pStyle.tapePos || "tape-top");
      tapeImg.style.setProperty("--tape-rot", (rng() * 6 - 3).toFixed(1) + "deg");
      note.appendChild(tapeImg);
    }

    // Folha real separada da camada de texto (sombra real na folha + texto sempre 100% visível)
    var stage = document.createElement("div");
    stage.className = "paper-stage";

    var bgImg = document.createElement("img");
    bgImg.src = paperType === "polaroid" ? "/mural-assets/papers/paper-algodao.png" : pStyle.img;
    bgImg.alt = "";
    bgImg.className = "paper-bg-img" + (paperType === "polaroid" ? " is-cover" : (pStyle.imgClass ? " " + pStyle.imgClass : ""));
    stage.appendChild(bgImg);

    var content = document.createElement("div");
    content.className = "paper-content";

    if (hasPhotos) {
      var pf = document.createElement("div");
      pf.className = "note-photo-frame";
      var pImg = document.createElement("img");
      pImg.src = item.photos[0];
      pImg.alt = "Foto da visita na Aroma";
      pImg.loading = "lazy";
      pf.appendChild(pImg);
      content.appendChild(pf);
    }

    // Estrelas
    var head = document.createElement("div");
    head.className = "note-head";
    var stDiv = document.createElement("div");
    stDiv.className = "note-stars";
    for (var s = 1; s <= 5; s++) {
      var sp = document.createElement("span");
      sp.className = s <= item.stars ? "s-on" : "s-off";
      sp.textContent = "★";
      stDiv.appendChild(sp);
    }
    head.appendChild(stDiv);
    content.appendChild(head);

    if (item.fav) {
      var fav = document.createElement("div");
      fav.className = "note-fav";
      fav.textContent = "✦ " + item.fav;
      content.appendChild(fav);
    }

    var maxChars = paperType === "polaroid" ? 95 : (paperType === "tag-vintage" ? 80 : 125);
    var p = document.createElement("p");
    p.className = "note-text";
    p.textContent = truncateText(item.texto, maxChars);
    content.appendChild(p);

    var aut = document.createElement("div");
    aut.className = "note-author";
    aut.textContent = "de : " + (item.author || "Cliente Aroma");
    content.appendChild(aut);

    stage.appendChild(content);
    note.appendChild(stage);

    // Detalhe de scrapbook automático (asterisco, código de barras, botão) — apenas em ALGUMAS folhas!
    var usedCorner = "";
    if (!hasPhotos && pStyle.autoDeco && AUTO_DECOS[pStyle.autoDeco]) {
      var decoInfo = AUTO_DECOS[pStyle.autoDeco];
      var decoImg = document.createElement("img");
      decoImg.src = decoInfo.src;
      decoImg.alt = "";
      usedCorner = pStyle.decoPos || "pos-bl";
      decoImg.className = "sheet-deco " + usedCorner;
      decoImg.style.setProperty("--deco-w", decoInfo.w + "px");
      decoImg.style.setProperty("--deco-rot", (rng() * 14 - 7).toFixed(0) + "deg");
      note.appendChild(decoImg);
    }

    // Desenhos pretos da Aroma escolhidos pelo cliente (colados nos cantos livres, sem tampar o texto)
    var freeCorners = ["pos-br", "pos-tr", "pos-bl"].filter(function (c) { return c !== usedCorner; });
    var stickers = (item.stickers || []).filter(function (k) { return !!STICKERS[k]; }).slice(0, 2);
    stickers.forEach(function (k, idx) {
      var st = document.createElement("img");
      st.src = STICKERS[k];
      st.alt = "";
      st.className = "note-sticker " + (freeCorners[idx] || "pos-br");
      st.style.setProperty("--st-w", (56 + Math.floor(rng() * 10)) + "px");
      st.style.setProperty("--st-rot", (rng() * 18 - 9).toFixed(0) + "deg");
      note.appendChild(st);
    });

    return note;
  }

  function renderWireGrid(newestId) {
    renderSummaryNumbers();
    wireGridCanvas.innerHTML = "";

    var filtered = applyFilter(reviews, gridFilter);
    var shown = filtered.slice(0, COLLAGE_SLOTS.length);

    if (shown.length === 0) {
      var empty = document.createElement("div");
      empty.className = "grid-empty";
      empty.textContent = "Nenhuma avaliação nesse filtro ainda ✦";
      wireGridCanvas.appendChild(empty);
    } else {
      // Garante que NENHUMA das 5 folhas na grade se repita (nem igual à notinha CTA pautado-salvia idx 5)
      var availablePool = [0, 1, 2, 3, 4, 6];
      var usedIdx = {};
      usedIdx[5] = true; // reservado para o "+ deixar avaliação"
      shown.forEach(function (item, idx) {
        var hasPhotos = item.photos && item.photos.length > 0;
        var chosenIdx = item.paperIdx != null ? (item.paperIdx % PAPER_STYLES.length) : availablePool[idx % availablePool.length];
        if (!hasPhotos) {
          if (usedIdx[chosenIdx]) {
            var nextFree = availablePool.find(function (p) { return !usedIdx[p]; });
            if (nextFree != null) chosenIdx = nextFree;
          }
          usedIdx[chosenIdx] = true;
        }
        wireGridCanvas.appendChild(buildPinnedNote(item, COLLAGE_SLOTS[idx], newestId && item.id === newestId, chosenIdx));
      });
    }

    wireGridCanvas.appendChild(buildCtaNote());

    gridCaption.textContent = filtered.length > shown.length
      ? "mostrando " + shown.length + " de " + filtered.length + " avaliações na grade"
      : "mostrando " + shown.length + (shown.length === 1 ? " avaliação" : " avaliações") + " na grade";
  }

  // ============================================================
  // RENDERIZAÇÃO DO MODAL "TODAS AS AVALIAÇÕES" (LIMPO, SEM GRADE)
  // ============================================================
  function renderAllReviewsModal() {
    renderSummaryNumbers();
    var list = applyFilter(reviews, allModalFilter).slice();

    if (allModalSort === "highest") {
      list.sort(function (a, b) { return b.stars - a.stars || b.id - a.id; });
    } else if (allModalSort === "lowest") {
      list.sort(function (a, b) { return a.stars - b.stars || b.id - a.id; });
    }

    allReviewsList.innerHTML = "";
    if (list.length === 0) {
      var emp = document.createElement("div");
      emp.className = "list-empty";
      emp.textContent = "Nenhuma avaliação encontrada para este filtro.";
      allReviewsList.appendChild(emp);
      return;
    }

    list.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "list-review-card";

      var top = document.createElement("div");
      top.className = "list-card-top";
      var info = document.createElement("div");
      info.className = "list-author-info";
      info.innerHTML =
        '<span class="list-author"></span>' +
        '<span class="list-date"></span>';
      info.querySelector(".list-author").textContent = item.author || "Cliente Aroma";
      info.querySelector(".list-date").textContent = item.date || "agora";

      var stars = document.createElement("div");
      stars.className = "list-stars";
      for (var s = 1; s <= 5; s++) {
        var sp = document.createElement("span");
        sp.className = s <= item.stars ? "s-on" : "s-off";
        sp.textContent = "★";
        stars.appendChild(sp);
      }

      top.appendChild(info);
      top.appendChild(stars);
      card.appendChild(top);

      if (item.fav) {
        var fav = document.createElement("span");
        fav.className = "list-fav";
        fav.textContent = "✦ " + item.fav;
        card.appendChild(fav);
      }

      var txt = document.createElement("p");
      txt.className = "list-text";
      txt.textContent = item.texto;
      card.appendChild(txt);

      if (item.photos && item.photos.length > 0) {
        var phWrap = document.createElement("div");
        phWrap.className = "list-photos";
        item.photos.forEach(function (src) {
          var im = document.createElement("img");
          im.src = src;
          im.alt = "Foto enviada pelo cliente";
          im.loading = "lazy";
          phWrap.appendChild(im);
        });
        card.appendChild(phWrap);
      }

      if (item.isUser) {
        var footer = document.createElement("div");
        footer.className = "list-footer";
        var del = document.createElement("button");
        del.type = "button";
        del.className = "list-delete-btn";
        del.textContent = "apagar minha avaliação";
        del.addEventListener("click", function () {
          reviews = reviews.filter(function (r) { return r.id !== item.id; });
          saveReviews();
          renderWireGrid();
          renderAllReviewsModal();
        });
        footer.appendChild(del);
        card.appendChild(footer);
      }

      allReviewsList.appendChild(card);
    });
  }

  // ============================================================
  // EVENTOS: FILTROS E MODAIS
  // ============================================================
  filterPills.addEventListener("click", function (e) {
    var btn = e.target.closest(".pill");
    if (!btn) return;
    gridFilter = btn.dataset.filter;
    filterPills.querySelectorAll(".pill").forEach(function (p) {
      p.classList.toggle("active", p === btn);
    });
    renderWireGrid();
  }, { signal: controller.signal });

  allFilterPills.addEventListener("click", function (e) {
    var btn = e.target.closest(".pill");
    if (!btn) return;
    allModalFilter = btn.dataset.filter;
    allFilterPills.querySelectorAll(".pill").forEach(function (p) {
      p.classList.toggle("active", p === btn);
    });
    renderAllReviewsModal();
  }, { signal: controller.signal });

  allSortSelect.addEventListener("change", function () {
    allModalSort = allSortSelect.value;
    renderAllReviewsModal();
  }, { signal: controller.signal });

  function openAllModal() {
    renderAllReviewsModal();
    allModal.classList.add("open");
  }

  function closeAllModal() {
    allModal.classList.remove("open");
  }

  function openReviewModal() {
    closeAllModal();
    formError.textContent = "";
    reviewModal.classList.add("open");
    setTimeout(function () { reviewText.focus(); }, 60);
  }

  function closeReviewModal() {
    reviewModal.classList.remove("open");
  }

  root.querySelector("#btnOpenAllModal")?.addEventListener("click", openAllModal, { signal: controller.signal });
  root.querySelector("#btnGridSeeAll")?.addEventListener("click", openAllModal, { signal: controller.signal });
  root.querySelector("#btnCloseAllModal")?.addEventListener("click", closeAllModal, { signal: controller.signal });
  root.querySelector("#btnNewFromAll")?.addEventListener("click", openReviewModal, { signal: controller.signal });
  root.querySelector("#btnOpenReviewModal")?.addEventListener("click", openReviewModal, { signal: controller.signal });
  root.querySelector("#btnCloseModal")?.addEventListener("click", closeReviewModal, { signal: controller.signal });
  root.querySelector("#btnCancelModal")?.addEventListener("click", closeReviewModal, { signal: controller.signal });

  allModal.addEventListener("click", function (e) { if (e.target === allModal) closeAllModal(); }, { signal: controller.signal });
  reviewModal.addEventListener("click", function (e) { if (e.target === reviewModal) closeReviewModal(); }, { signal: controller.signal });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (reviewModal.classList.contains("open")) closeReviewModal();
      else if (allModal.classList.contains("open")) closeAllModal();
    }
  }, { signal: controller.signal });

  // Estrelas interativas no formulário
  function paintStars(val, isHover) {
    starPicker.querySelectorAll(".star-btn").forEach(function (btn) {
      var n = Number(btn.dataset.val);
      btn.classList.toggle("active", !isHover && n <= selectedStars);
      btn.classList.toggle("hover", isHover && n <= val);
      if (isHover && n <= val) btn.classList.add("active");
    });
    starMood.textContent = STAR_MOODS[val || selectedStars] || "";
  }

  starPicker.querySelectorAll(".star-btn").forEach(function (btn) {
    var val = Number(btn.dataset.val);
    btn.addEventListener("mouseenter", function () { paintStars(val, true); }, { signal: controller.signal });
    btn.addEventListener("click", function () {
      selectedStars = val;
      paintStars(selectedStars, false);
    }, { signal: controller.signal });
  });
  starPicker.addEventListener("mouseleave", function () { paintStars(selectedStars, false); }, { signal: controller.signal });

  // Chips de favorito
  tagChips.querySelectorAll(".tag-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      var label = chip.dataset.tag;
      if (selectedTags[0] === label) {
        selectedTags = [];
        chip.classList.remove("active");
      } else {
        selectedTags = [label];
        tagChips.querySelectorAll(".tag-chip").forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
      }
    }, { signal: controller.signal });
  });

  reviewText.addEventListener("input", function () {
    charCounter.textContent = reviewText.value.length + "/380";
  }, { signal: controller.signal });

  // Adesivos da Aroma e de scrapbook no modal
  stickerPicker.innerHTML = "";
  Object.keys(STICKERS).forEach(function (key) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sticker-opt";
    btn.dataset.key = key;
    var img = document.createElement("img");
    img.src = STICKERS[key];
    img.alt = "";
    btn.appendChild(img);
    btn.addEventListener("click", function () {
      var idx = selectedStickers.indexOf(key);
      if (idx > -1) selectedStickers.splice(idx, 1);
      else {
        if (selectedStickers.length >= 3) {
          formError.textContent = "Escolha até 3 adesivos por avaliação ✦";
          return;
        }
        selectedStickers.push(key);
      }
      formError.textContent = "";
      updateStickerUI();
    });
    stickerPicker.appendChild(btn);
  });

  function updateStickerUI() {
    stickerPicker.querySelectorAll(".sticker-opt").forEach(function (btn) {
      btn.classList.toggle("active", selectedStickers.indexOf(btn.dataset.key) > -1);
    });
    stickerCount.textContent = selectedStickers.length
      ? selectedStickers.length + " de 3 escolhidos"
      : "até 3";
  }

  // Upload de fotos
  function compressPhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var maxSide = 760;
        var scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        var w = Math.round(img.naturalWidth * scale);
        var h = Math.round(img.naturalHeight * scale);
        var cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        var ctx = cv.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(cv.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(); };
      img.src = url;
    });
  }

  function renderPhotoPreviews() {
    photoPreviewRow.innerHTML = "";
    uploadedPhotos.forEach(function (src, idx) {
      var box = document.createElement("div");
      box.className = "photo-thumb";
      var img = document.createElement("img");
      img.src = src;
      img.alt = "Prévia";
      var rm = document.createElement("button");
      rm.type = "button";
      rm.textContent = "✕";
      rm.addEventListener("click", function () {
        uploadedPhotos.splice(idx, 1);
        renderPhotoPreviews();
      });
      box.appendChild(img);
      box.appendChild(rm);
      photoPreviewRow.appendChild(box);
    });
  }

  photoInput.addEventListener("change", function () {
    var files = Array.prototype.slice.call(photoInput.files || [], 0, 3);
    if (!files.length) return;
    Promise.all(files.map(compressPhoto)).then(function (urls) {
      uploadedPhotos = uploadedPhotos.concat(urls).slice(0, 3);
      renderPhotoPreviews();
      photoInput.value = "";
    }).catch(function () {
      formError.textContent = "Não consegui ler uma das fotos. Tente JPG ou PNG.";
    });
  }, { signal: controller.signal });

  // Envio
  reviewForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var txt = reviewText.value.trim();
    if (!txt && uploadedPhotos.length === 0) {
      formError.textContent = "Escreva um comentário curtinho ou adicione uma foto ✦";
      reviewText.focus();
      return;
    }

    var newId = Date.now();
    var newReview = {
      id: newId,
      stars: selectedStars,
      fav: favItemInput.value.trim() || selectedTags[0] || "",
      texto: txt,
      author: reviewAuthor.value.trim() || "Cliente Aroma",
      date: "agora",
      clip: CLIP_KEYS[newId % CLIP_KEYS.length],
      paperIdx: newId % PAPER_STYLES.length,
      stickers: selectedStickers.slice(),
      photos: uploadedPhotos.slice(),
      isUser: true
    };

    reviews.unshift(newReview);
    saveReviews();

    gridFilter = "all";
    filterPills.querySelectorAll(".pill").forEach(function (p) {
      p.classList.toggle("active", p.dataset.filter === "all");
    });

    reviewForm.reset();
    selectedStars = 5;
    paintStars(5, false);
    selectedTags = [];
    tagChips.querySelectorAll(".tag-chip").forEach(function (c) { c.classList.remove("active"); });
    selectedStickers = [];
    updateStickerUI();
    uploadedPhotos = [];
    renderPhotoPreviews();
    charCounter.textContent = "0/380";
    formError.textContent = "";

    closeReviewModal();
    renderWireGrid(newId);
  }, { signal: controller.signal });

  // Inicialização
  paintStars(5, false);
  renderWireGrid();
  return function cleanup() {
    controller.abort();
  };
}
