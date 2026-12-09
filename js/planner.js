/**
 * ====================================================================
 * CADERNINHO 3D - MOTOR DE INTERAÇÃO
 * ====================================================================
 * Gerencia a física de virada de páginas 3D, perspectiva, sombras,
 * cliques nas abas divisórias, gestos de toque no celular e teclado.
 */

(function() {
  var P = 'https://acdn-us.mitiendanube.com/stores/950/031/products/';

  // Mapeamento e coordenadas de corte das imagens de alta qualidade
  var IM = {
    cover: [P + 'mockup-fundo-perfeito-02cfba45ae8a8194ef17882695793931.png', 0.3315, 0.214, 0.748, 0.803],
    back: [P + 'mockup-contracapa-fundo-perfeito-755f21618bd1a601d617882695790704.png', 0.258, 0.21, 0.678, 0.804],
    inner: [P + '30-1738e4ad5a0bcd908a17924229928044.jpg', 0.118, 0.278, 0.44, 0.73],
    cal: ['https://flordeminers.com/wp-content/uploads/2026/11/fdm-calendario-2027.webp'],
    first: ['https://flordeminers.com/wp-content/uploads/2026/11/fdm-pagina-dados.webp'],
    bolso: [P + '30-1738e4ad5a0bcd908a17924229928044.jpg', 0.512, 0.263, 0.826, 0.745],
    bolsoBack: [P + '29-c6d03f41ac8784ea8017924229918730.jpg', 0.132, 0.256, 0.45, 0.721],
    innerback: [P + '01-fef77b423b64ee69fb17924229890342.jpg', 0.532, 0.25, 0.9, 0.761],
    d1: ['https://flordeminers.com/wp-content/uploads/2026/11/fdm-div3-loja.webp'],
    d2: ['https://flordeminers.com/wp-content/uploads/2026/11/fdm-div3-metodo.webp'],
    d3: ['https://flordeminers.com/wp-content/uploads/2026/11/fdm-div3-ouvir.webp'],
    d4: ['https://flordeminers.com/wp-content/uploads/2026/11/fdm-div3-conversar.webp'],
    d5: ['https://flordeminers.com/wp-content/uploads/2026/11/fdm-div3-eventos.webp']
  };

  var root = document.getElementById('flordemim-rascunho');
  if (!root) return;

  // Aplica as imagens de fundo com os recortes exatos
  root.querySelectorAll('[data-img]').forEach(function(f) {
    var c = IM[f.getAttribute('data-img')];
    if (!c) return;
    f.style.backgroundImage = 'url(' + c[0] + ')';
    if (c[1] === 'div') {
      f.style.backgroundSize = '110.85% 102.9%';
      f.style.backgroundPosition = '0% 50%';
    } else if (c.length > 1) {
      var w = c[3] - c[1], h = c[4] - c[2];
      f.style.backgroundSize = (100 / w) + '% ' + (100 / h) + '%';
      f.style.backgroundPosition = (c[1] / (1 - w) * 100) + '% ' + (c[2] / (1 - h) * 100) + '%';
    }
  });

  var book = document.getElementById('fdmBook');
  var bin = document.getElementById('fdmBookIn');
  if (!book || !bin) return;

  var wrap = book.parentNode;
  var tabbar = document.getElementById('fdmTabbar');
  var leaves = [].slice.call(root.querySelectorAll('.leaf'));
  var END = leaves.length;
  var cur = 0;
  var side = 'right';
  var mq = window.matchMedia('(max-width:760px)');
  var hint = document.getElementById('fdmHint');
  var prev = document.getElementById('fdmPrev');
  var next = document.getElementById('fdmNext');
  var bclose = document.getElementById('fdmClose');
  var auto = null;

  leaves.forEach(function(L, i) {
    L.style.zIndex = 100 - i;
    var t = L.querySelector('.face.front .tab');
    var bk = L.querySelector('.face.back');
    if (t && bk) bk.appendChild(t.cloneNode(true));
  });

  function setLeaves() {
    leaves.forEach(function(L, i) {
      var f = cur > i;
      L.classList.toggle('flipped', f);
      L.style.zIndex = f ? (10 + i) : (100 - i);
    });
  }

  function mgo(t, s) {
    t = Math.max(0, Math.min(END, t));
    if (t === 0) s = 'right';
    if (t === END) s = 'left';
    if (t === cur && s === side) return;

    var dir = t > cur ? 1 : (cur > t ? -1 : (s === 'right' ? 1 : -1));
    var c = book.cloneNode(true);
    c.removeAttribute('id');
    [].forEach.call(c.querySelectorAll('[id]'), function(e) { e.removeAttribute('id'); });
    [].forEach.call(c.querySelectorAll('iframe'), function(e) { e.parentNode.removeChild(e); });
    c.classList.add('turn');
    wrap.appendChild(c);

    cur = t;
    side = s;
    setLeaves();
    update();

    void c.offsetWidth;
    c.classList.add(dir > 0 ? 'fwd' : 'bwd');
    setTimeout(function() {
      if (c.parentNode) c.parentNode.removeChild(c);
    }, 640);
  }

  function go(t, viaTab) {
    if (mq.matches) {
      clearTimeout(auto);
      if (viaTab) {
        if (t >= 1) {
          mgo(t, 'left');
          return;
        }
        mgo(t, 'right');
        return;
      }
      mgo(t, t > cur ? 'left' : 'right');
      return;
    }

    var dir = t > cur ? 1 : -1;
    t = Math.max(0, Math.min(END, t));
    if (t === cur) {
      update();
      return;
    }

    var seq = [], i;
    if (dir > 0) {
      for (i = cur; i < t; i++) seq.push(i);
    } else {
      for (i = cur - 1; i >= t; i--) seq.push(i);
    }

    seq.forEach(function(idx, n) {
      setTimeout(function() {
        var L = leaves[idx];
        L.style.zIndex = 300 + n;
        if (dir > 0) L.classList.add('flipped');
        else L.classList.remove('flipped');
        setTimeout(function() {
          L.style.zIndex = L.classList.contains('flipped') ? (10 + idx) : (100 - idx);
        }, 950);
      }, n * 170);
    });

    cur = t;
    side = 'left';
    update();
  }

  function mid() {
    return cur > 0 && cur < END;
  }

  function fwd() {
    clearTimeout(auto);
    if (mq.matches) {
      if (mid() && side === 'left') {
        mgo(cur, 'right');
        return;
      }
      mgo(cur + 1, 'left');
      return;
    }
    go(cur + 1);
  }

  function back() {
    clearTimeout(auto);
    if (mq.matches) {
      if (mid() && side === 'right') {
        mgo(cur, 'left');
        return;
      }
      mgo(cur - 1, 'right');
      return;
    }
    go(cur - 1);
  }

  function layoutTabs() {
    if (!tabbar || !leaves[0]) return;
    var W = leaves[0].offsetWidth, H = leaves[0].offsetHeight;
    [].forEach.call(tabbar.querySelectorAll('button'), function(b) {
      b.style.backgroundSize = (W * 1.1085) + 'px ' + (H * 1.029) + 'px';
      b.style.backgroundPosition = (-W) + 'px ' + (-(tabbar.offsetTop + b.offsetTop) - H * 0.0145) + 'px';
    });
  }

  function update() {
    book.classList.toggle('closed', cur === 0);
    book.classList.toggle('closedback', cur === END);

    if (mq.matches && leaves[0]) {
      var s = cur === 0 ? 'right' : (cur === END ? 'left' : side);
      bin.style.transform = s === 'right' ? 'translateX(-' + leaves[0].offsetWidth + 'px)' : 'translateX(0)';
      layoutTabs();
    } else {
      bin.style.transform = '';
    }

    if (hint) {
      if (cur === 0) {
        hint.textContent = 'clique pra folhear o cardápio Aroma ✦';
      } else if (cur === 1) {
        hint.textContent = 'sumário • índice do cardápio';
      } else if (cur === END) {
        hint.textContent = 'aroma • cafeteria artesanal';
      } else if (window.AROMA_SPREADS && window.AROMA_SPREADS[cur - 2]) {
        var sp = window.AROMA_SPREADS[cur - 2];
        hint.textContent = sp.spreadNumber + ' · ' + sp.title;
      } else {
        hint.textContent = 'clique na folha para virar ✦';
      }
    }

    if (prev) prev.disabled = (cur === 0);
    if (next) next.disabled = (cur === END);
    if (bclose) bclose.disabled = (cur === 0);

    root.querySelectorAll('[data-go]').forEach(function(b) {
      b.classList.toggle('on', +b.getAttribute('data-go') === cur);
    });
  }

  // Cliques nas abas laterais
  root.querySelectorAll('[data-go]').forEach(function(b) {
    b.addEventListener('click', function(e) {
      e.stopPropagation();
      go(+b.getAttribute('data-go'), true);
    });
  });

  // Cliques para folhear as páginas
  leaves.forEach(function(L, i) {
    L.addEventListener('click', function(e) {
      if (e.target.closest('a, .tab, button, input, iframe')) return;
      if (mq.matches) {
        if (cur === END) back();
        else fwd();
        return;
      }
      if (L.classList.contains('flipped')) go(i);
      else go(i + 1);
    });
  });

  if (prev) prev.addEventListener('click', back);
  if (next) next.addEventListener('click', fwd);
  if (bclose) bclose.addEventListener('click', function() { go(0); });

  // Navegação pelo teclado (setas esquerda e direita)
  document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowRight') fwd();
    if (e.key === 'ArrowLeft') back();
  });

  // Gestos de toque no celular (arrastar para passar de página)
  var sx = null;
  book.addEventListener('touchstart', function(e) {
    sx = e.touches[0].clientX;
  }, { passive: true });

  book.addEventListener('touchend', function(e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) {
      if (dx > 0) back();
      else fwd();
    }
    sx = null;
  });

  window.addEventListener('resize', update);
  update();
})();

// --- Efeito Orgânico de Rabiscos Manuscritos ---
(function() {
  var root = document.getElementById('flordemim-rascunho');
  if (!root) return;
  var els = [].slice.call(root.querySelectorAll('.rab'));

  var seed = 7;
  function rnd() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }

  els.forEach(function(el) {
    var svg = el.querySelector('svg');
    if (svg) el.removeChild(svg);
    var html = el.innerHTML.split(/<br\s*\/?>/i), out = [];
    html.forEach(function(line, li) {
      var t = line.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), w = '';
      for (var i = 0; i < t.length; i++) {
        var c = t.charAt(i);
        if (c === ' ') {
          w += '</span> <span style="white-space:nowrap">';
          continue;
        }
        var k = 0.35, r = (rnd() - 0.5) * 9 * k, y = ((rnd() - 0.5) * 2.6 + Math.sin(i * 0.55 + li) * 1.4) * k, s = 1 + (rnd() * 0.22 - 0.1) * k;
        w += '<span style="display:inline-block;transform:translateY(' + y.toFixed(1) + 'px) rotate(' + r.toFixed(1) + 'deg) scale(' + s.toFixed(2) + ')">' + (c === '<' ? '&lt;' : c) + '</span>';
      }
      out.push('<span class="ln" style="margin-left:' + (li * 0.6) + 'em"><span style="white-space:nowrap">' + w + '</span></span>');
    });
    el.innerHTML = out.join('<br>');
    if (svg) el.appendChild(svg);
  });
})();

// --- Proteção contra cliques acidentais durante arraste (Swipe Guard) ---
(function() {
  var root = document.getElementById("flordemim-rascunho");
  if (!root) return;
  var sx = 0, sy = 0, ate = 0;
  root.addEventListener("touchstart", function(e) {
    var t = e.touches[0];
    sx = t.clientX;
    sy = t.clientY;
  }, { passive: true });
  root.addEventListener("touchend", function(e) {
    var t = e.changedTouches[0];
    var dx = Math.abs(t.clientX - sx), dy = Math.abs(t.clientY - sy);
    if (dx > 30 && dx > dy) {
      ate = Date.now() + 450;
    }
  }, { passive: true });
  root.addEventListener("click", function(e) {
    if (ate > Date.now()) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
