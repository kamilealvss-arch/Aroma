/**
 * ====================================================================
 * CONFIGURAÇÃO E PERSONALIZAÇÃO (CADERNINHO + MURAL)
 * ====================================================================
 * Edite os campos abaixo para personalizar facilmente o seu caderninho
 * e o seu mural de recados!
 */

window.CADERNINHO_CONFIG = {
  // Configurações do Caderninho
  caderninho: {
    titulo: "Aroma • Caderninho Interativo 3D",
    dicaInicial: "clique pra folhear o cardápio Aroma ✦",

    // Cartinha dentro do bolso inicial
    cartinhaDoBolso: {
      saudacao: "oie, amiga!",
      paragrafos: [
        "espero que você esteja bem <3",
        "este é o seu espaço para planejar, sonhar e viver uma rotina leve com a sua cara!"
      ],
      assinatura: "com muito carinho,<br>seu nome",
      
      // 3 fotos da tirinha de cabine fotográfica (troque pelas suas imagens!)
      fotosCabine: [
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80"
      ]
    }
  },

  // Configurações do Mural de Recados (Cortiça)
  mural: {
    titulo: "mural de recados",
    aviso: "esse cantinho é nosso. deixe aqui um recadinho, uma foto especial ou um pensamento bonito ✦",
    assinatura: "com carinho ✦",
    botaoTexto: "mural de recados"
  }
};

// Sincronização automática das configurações na página
document.addEventListener("DOMContentLoaded", function() {
  var cfg = window.CADERNINHO_CONFIG;
  if (!cfg) return;

  // Atualizar título da página e dica
  if (cfg.caderninho) {
    if (cfg.caderninho.titulo) document.title = cfg.caderninho.titulo;
    var hintEl = document.getElementById("fdmHint");
    if (hintEl && cfg.caderninho.dicaInicial) hintEl.textContent = cfg.caderninho.dicaInicial;

    // Atualizar cartinha do bolso
    if (cfg.caderninho.cartinhaDoBolso) {
      var cartaEl = document.querySelector("#flordemim-rascunho .bolso .it.carta");
      if (cartaEl) {
        var linhas = cfg.caderninho.cartinhaDoBolso.paragrafos.map(function(p) {
          return "<p>" + p + "</p>";
        }).join("");
        cartaEl.innerHTML = "<p>" + cfg.caderninho.cartinhaDoBolso.saudacao + "</p>" +
          linhas +
          '<p class="ass">' + cfg.caderninho.cartinhaDoBolso.assinatura + '</p>';
      }

      if (cfg.caderninho.cartinhaDoBolso.fotosCabine && cfg.caderninho.cartinhaDoBolso.fotosCabine.length) {
        var cabineDivs = document.querySelectorAll("#flordemim-rascunho .bolso .it.cabine div");
        cfg.caderninho.cartinhaDoBolso.fotosCabine.forEach(function(url, idx) {
          if (cabineDivs[idx]) cabineDivs[idx].style.backgroundImage = "url(" + url + ")";
        });
      }
    }
  }

  // Atualizar texto do botão do mural
  if (cfg.mural && cfg.mural.botaoTexto) {
    var muralBtnText = document.querySelector(".mural-pill-btn .mural-text");
    if (muralBtnText) muralBtnText.textContent = cfg.mural.botaoTexto;
  }
});
