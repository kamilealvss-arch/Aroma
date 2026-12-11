import React, { useEffect, useRef } from 'react';
import { mountReviewsMural } from '../../utils/muralGradeEngine.ts';
import './mural-grade.css';

export const LandingReviewsMural: React.FC = () => {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    return mountReviewsMural(rootEl);
  }, []);

  return (
    <section
      id="avaliacoes"
      ref={rootRef}
      className="aroma-mural-section bg-white border-t border-[#820b28]/10 py-10 sm:py-14"
      aria-label="Avaliações dos clientes Aroma"
    >
      {/* SEÇÃO LANDING PAGE (MURAL DE AVALIAÇÕES NA GRADE ARAMADA) */}
      <div className="lp-reviews-screen">
        {/* Topo compacto: marca + média + filtros + ações */}
        <header className="lp-topbar">
          <div className="lp-brand-block">
            <div className="lp-heading">
              <span className="lp-amarego">Aroma</span>
              <span className="lp-sub">mural de avaliações</span>
            </div>
            <div className="lp-rating-pill" title="Nota média da cafeteria">
              <span className="pill-score" id="avgScore">
                4,9
              </span>
              <span className="pill-stars" id="avgStars">
                ★★★★★
              </span>
              <span className="pill-count" id="totalCount">
                8 avaliações
              </span>
            </div>
          </div>

          <div className="lp-controls">
            <div className="filter-pills" id="filterPills" role="group" aria-label="Filtrar avaliações na grade">
              <button type="button" className="pill active" data-filter="all">
                Todas
              </button>
              <button type="button" className="pill" data-filter="5">
                5 ★
              </button>
              <button type="button" className="pill" data-filter="4">
                4 ★
              </button>
              <button type="button" className="pill" data-filter="photos">
                Com fotos
              </button>
            </div>

            <div className="lp-action-btns">
              <button type="button" className="btn-all-reviews" id="btnOpenAllModal">
                ver todas (<span id="btnAllCount">8</span>)
              </button>
              <button type="button" className="btn-new-review" id="btnOpenReviewModal">
                + avaliar ✦
              </button>
            </div>
          </div>
        </header>

        {/* GRADE ARAMADA DE 1 TELA */}
        <div className="wire-grid-frame" aria-label="Grade aramada com avaliações em destaque">
          <div className="wire-grid-canvas" id="wireGridCanvas">
            {/* 5 avaliações tortinhas + 1 notinha "+ avaliar" populadas dinamicamente */}
          </div>

          {/* Rodapé sutil sobre a borda inferior da grade */}
          <div className="grid-bottom-bar">
            <span className="grid-caption" id="gridCaption">
              mostrando 5 destaques na grade
            </span>
            <button type="button" className="grid-see-all-link" id="btnGridSeeAll">
              ver todas as avaliações →
            </button>
          </div>
        </div>
      </div>

      {/* MODAL 1: VER TODAS AS AVALIAÇÕES */}
      <div
        className="modal-backdrop"
        id="allReviewsModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="allModalTitle"
      >
        <div className="all-reviews-panel">
          <header className="all-panel-head">
            <div>
              <span className="all-eyebrow">EXPERIÊNCIAS REAIS NA AROMA</span>
              <h2 className="all-title" id="allModalTitle">
                Todas as Avaliações
              </h2>
            </div>
            <button type="button" className="panel-close" id="btnCloseAllModal" aria-label="Fechar">
              ✕
            </button>
          </header>

          {/* Resumo de notas com barras de distribuição */}
          <div className="all-summary-box">
            <div className="all-score-big">
              <div className="big-num" id="allAvgScore">
                4,9
              </div>
              <div className="big-stars" id="allAvgStars">
                ★★★★★
              </div>
              <div className="big-count" id="allTotalCount">
                8 avaliações
              </div>
            </div>
            <div className="all-bars" id="allRatingBars" />
            <div className="all-summary-cta">
              <p className="all-summary-note">
                Visitou a Aroma? Compartilhe como foi seu momento por aqui.
              </p>
              <button type="button" className="btn-new-review" id="btnNewFromAll">
                + escrever avaliação ✦
              </button>
            </div>
          </div>

          {/* Barra de filtros e ordenação dentro do modal */}
          <div className="all-toolbar">
            <div className="filter-pills" id="allFilterPills" role="group" aria-label="Filtrar lista completa">
              <button type="button" className="pill active" data-filter="all">
                Todas
              </button>
              <button type="button" className="pill" data-filter="5">
                5 ★
              </button>
              <button type="button" className="pill" data-filter="4">
                4 ★
              </button>
              <button type="button" className="pill" data-filter="3">
                3 ★ ou menos
              </button>
              <button type="button" className="pill" data-filter="photos">
                Com fotos
              </button>
            </div>
            <select id="allSortSelect" className="sort-select" aria-label="Ordenar avaliações">
              <option value="recent">Mais recentes</option>
              <option value="highest">Maior nota</option>
              <option value="lowest">Menor nota</option>
            </select>
          </div>

          {/* Lista limpa de todas as avaliações */}
          <div className="all-reviews-list" id="allReviewsList" />
        </div>
      </div>

      {/* MODAL 2: FORMULÁRIO DE NOVA AVALIAÇÃO */}
      <div
        className="modal-backdrop"
        id="reviewModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
      >
        <div className="review-sheet" id="reviewSheet">
          <button type="button" className="panel-close" id="btnCloseModal" aria-label="Fechar">
            ✕
          </button>

          <h2 className="sheet-title" id="modalTitle">
            deixar minha avaliação ✦
          </h2>
          <p className="sheet-subtitle">
            Dê suas estrelas, cole seus adesivos e prenda na nossa grade.
          </p>

          <form id="reviewForm" noValidate>
            {/* 1. Estrelas interativas */}
            <div className="form-block">
              <label className="form-label">sua nota para a Aroma *</label>
              <div className="star-picker-row">
                <div className="star-picker" id="starPicker" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
                  <button type="button" className="star-btn active" data-val="1" aria-label="1 estrela">
                    ★
                  </button>
                  <button type="button" className="star-btn active" data-val="2" aria-label="2 estrelas">
                    ★
                  </button>
                  <button type="button" className="star-btn active" data-val="3" aria-label="3 estrelas">
                    ★
                  </button>
                  <button type="button" className="star-btn active" data-val="4" aria-label="4 estrelas">
                    ★
                  </button>
                  <button type="button" className="star-btn active" data-val="5" aria-label="5 estrelas">
                    ★
                  </button>
                </div>
                <span className="star-mood" id="starMood">
                  Inesquecível ✦
                </span>
              </div>
            </div>

            {/* 2. O que mais gostou */}
            <div className="form-block">
              <label className="form-label">o que você pediu ou mais gostou? (opcional)</label>
              <div className="tag-chips" id="tagChips">
                <button type="button" className="tag-chip" data-tag="Cafés Especiais">
                  Cafés
                </button>
                <button type="button" className="tag-chip" data-tag="Matcha">
                  Matcha
                </button>
                <button type="button" className="tag-chip" data-tag="Folhados & Croissants">
                  Folhados
                </button>
                <button type="button" className="tag-chip" data-tag="Bolos & Doces">
                  Bolos &amp; Doces
                </button>
                <button type="button" className="tag-chip" data-tag="Ambiente">
                  Ambiente
                </button>
                <button type="button" className="tag-chip" data-tag="Atendimento">
                  Atendimento
                </button>
              </div>
              <input
                type="text"
                id="favItemInput"
                className="text-input"
                maxLength={60}
                placeholder="ex.: Matcha Latte gelado e Red Velvet…"
              />
            </div>

            {/* 3. Comentário */}
            <div className="form-block">
              <label className="form-label" htmlFor="reviewText">
                sua avaliação *
              </label>
              <textarea
                id="reviewText"
                className="text-area"
                maxLength={380}
                placeholder="conte o que você achou do sabor, do atendimento, do cantinho…"
              />
              <div className="char-counter" id="charCounter">
                0/380
              </div>
            </div>

            {/* 4. Nome / @instagram */}
            <div className="form-block">
              <label className="form-label" htmlFor="reviewAuthor">
                seu nome ou @instagram (opcional)
              </label>
              <input
                type="text"
                id="reviewAuthor"
                className="text-input"
                maxLength={50}
                placeholder="ex.: Ana Clara ou @anaclara"
              />
            </div>

            {/* 5. Adesivos em traço preto */}
            <div className="form-block">
              <div className="label-row">
                <label className="form-label">colar adesivos da Aroma (opcional)</label>
                <span className="sticker-count" id="stickerCount">
                  até 3
                </span>
              </div>
              <div className="sticker-picker" id="stickerPicker" role="group" aria-label="Adesivos Aroma" />
            </div>

            {/* 6. Foto opcional */}
            <div className="form-block">
              <label className="photo-upload-btn">
                <span>adicionar foto do seu pedido (opcional, até 3)</span>
                <input type="file" id="photoInput" accept="image/jpeg,image/png,image/webp" multiple />
              </label>
              <div className="photo-preview-row" id="photoPreviewRow" />
            </div>

            <div className="form-error" id="formError" aria-live="polite" />

            <div className="sheet-actions">
              <button type="button" className="btn-cancel" id="btnCancelModal">
                cancelar
              </button>
              <button type="submit" className="btn-submit">
                prender na grade ✦
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
