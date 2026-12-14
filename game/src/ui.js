// Sky HUD, Brass Weigh-In toast, Sunglass Boatyard Tackle Shop modal, and Species Field Guide.

import { formatCharterProgress } from './charters.js';
import { LINES, LURES, RODS } from './gear.js';
import { PHASES, SPECIES, SPOTS } from './species.js';
import { renderGearSvg, renderSpeciesSvg } from './ui-icons.js';

export class ReefUI {
  constructor(handlers) {
    this.handlers = handlers;
    this.spotSwitcher = document.getElementById('spot-switcher');
    this.phaseBtn = document.getElementById('phase-btn');
    this.catchesEl = document.getElementById('hud-catches');
    this.worthEl = document.getElementById('hud-worth');
    this.coinsEl = document.getElementById('hud-coins');
    this.weighEl = document.getElementById('hud-weigh');
    this.charterTextEl = document.getElementById('charter-text');
    this.charterProgEl = document.getElementById('charter-progress');
    this.shopBtn = document.getElementById('shop-btn');
    this.guideBtn = document.getElementById('guide-btn');
    this.muteBtn = document.getElementById('mute-btn');
    this.toastEl = document.getElementById('catch-toast');
    this.backdropEl = document.getElementById('modal-backdrop');
    this.panelEl = document.getElementById('modal-panel');
    this.activeModal = null;

    this.initHeader();
  }

  initHeader() {
    this.spotSwitcher.innerHTML = '';
    for (const spot of SPOTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spot-btn';
      btn.dataset.spot = spot.id;
      btn.textContent = spot.name;
      btn.addEventListener('click', () => this.handlers.onSelectSpot(spot.id));
      this.spotSwitcher.appendChild(btn);
    }

    this.phaseBtn.addEventListener('click', () => this.handlers.onCyclePhase());
    this.shopBtn.addEventListener('click', () => this.toggleModal('shop'));
    this.guideBtn.addEventListener('click', () => this.toggleModal('journal'));
    this.muteBtn.addEventListener('click', () => {
      const muted = this.handlers.onToggleMute();
      this.muteBtn.textContent = muted ? '🔇' : '🔊';
    });
    this.backdropEl.addEventListener('click', (e) => {
      if (e.target === this.backdropEl) this.closeModal();
    });
  }

  updateHud(profile, spotId, phaseId) {
    for (const btn of this.spotSwitcher.querySelectorAll('.spot-btn')) {
      btn.classList.toggle('active', btn.dataset.spot === spotId);
    }
    const phase = PHASES.find((p) => p.id === phaseId) || PHASES[0];
    this.phaseBtn.textContent = phase.name;
    this.catchesEl.textContent = String(profile.catchCount);
    this.worthEl.textContent = `$${profile.dayWorth}`;
    this.coinsEl.textContent = `$${profile.coins}`;
    const last = profile.recentCatches[0];
    this.weighEl.textContent = last ? `${last.weight} kg` : '—';
    const { charter, progressText } = formatCharterProgress(profile.charter);
    this.charterTextEl.textContent = `${charter.summary} · +$${charter.bonus}`;
    this.charterProgEl.textContent = progressText;
  }

  showCatchToast(catchRecord, isRecord) {
    this.toastEl.innerHTML = `
      <div class="catch-toast-head">
        <span class="rarity-tag rarity-${catchRecord.species.rarity}">${catchRecord.species.rarity}</span>
        <span class="catch-toast-value">+$${catchRecord.value}${isRecord ? ' · NEW BEST!' : ''}</span>
      </div>
      <h3>${catchRecord.species.name}</h3>
      <div class="catch-toast-meta">
        <span>Weigh-In: ${catchRecord.weight} kg · ${catchRecord.length} cm</span>
        <span>${catchRecord.spotName}</span>
      </div>
    `;
    this.toastEl.classList.remove('hidden');
  }

  hideCatchToast() {
    this.toastEl.classList.add('hidden');
  }

  toggleModal(kind, profile) {
    if (this.activeModal === kind) {
      this.closeModal();
      return;
    }
    this.openModal(kind, profile);
  }

  openModal(kind, profile) {
    this.activeModal = kind;
    this.backdropEl.classList.remove('hidden');
    if (kind === 'shop') this.renderShop(profile || this.handlers.getProfile());
    else this.renderJournal(profile || this.handlers.getProfile());
  }

  closeModal() {
    this.activeModal = null;
    this.backdropEl.classList.add('hidden');
  }

  renderShop(profile) {
    const renderCol = (title, items, category, equippedId) => {
      const cards = items
        .map((item) => {
          const owned = profile.owned[category].includes(item.id);
          const equipped = equippedId === item.id;
          let btnHtml = '';
          if (equipped) {
            btnHtml = `<button class="gear-btn active" disabled>Equipped</button>`;
          } else if (owned) {
            btnHtml = `<button class="gear-btn equip" data-cat="${category}" data-id="${item.id}">Equip</button>`;
          } else {
            const afford = profile.coins >= item.cost;
            btnHtml = `<button class="gear-btn buy" data-cat="${category}" data-id="${item.id}" ${afford ? '' : 'disabled'}>Buy ($${item.cost})</button>`;
          }
          return `
            <div class="gear-card ${equipped ? 'equipped' : ''}">
              <div class="gear-card-top">
                <div class="gear-title-row">
                  ${renderGearSvg(category, item)}
                  <strong>${item.name}</strong>
                </div>
                <span class="gear-cost">${item.cost === 0 ? 'Starter' : `$${item.cost}`}</span>
              </div>
              <p class="gear-desc">${item.desc}</p>
              ${btnHtml}
            </div>
          `;
        })
        .join('');
      return `<div class="shop-col"><h3>${title}</h3>${cards}</div>`;
    };

    const { charter, progressText } = formatCharterProgress(profile.charter);
    this.panelEl.innerHTML = `
      <div class="modal-header">
        <h2>Boatyard Tackle Shop</h2>
        <div class="modal-summary">
          <span class="summary-chip">${charter.title}: <strong>${progressText} (+$${charter.bonus})</strong></span>
          <span class="summary-chip">Day Worth: <strong>$${profile.dayWorth}</strong></span>
          <span class="summary-chip">Coins: <strong>$${profile.coins}</strong></span>
          <button class="close-btn" id="modal-close-btn" type="button">Close (Esc)</button>
        </div>
      </div>
      <div class="shop-columns">
        ${renderCol('Driftboat Rods', RODS, 'rod', profile.equipped.rod)}
        ${renderCol('Depth Lines', LINES, 'line', profile.equipped.line)}
        ${renderCol('Current Lures', LURES, 'lure', profile.equipped.lure)}
      </div>
    `;

    this.panelEl.querySelector('#modal-close-btn').addEventListener('click', () => this.closeModal());
    for (const btn of this.panelEl.querySelectorAll('.gear-btn[data-id]')) {
      btn.addEventListener('click', () => {
        this.handlers.onGearAction(btn.dataset.cat, btn.dataset.id);
        this.renderShop(this.handlers.getProfile());
      });
    }
  }

  renderJournal(profile) {
    const discovered = Object.keys(profile.bestWeights).length;
    const cards = SPECIES.map((sp) => {
      const best = profile.bestWeights[sp.id];
      const count = profile.speciesCounts[sp.id] || 0;
      return `
        <div class="species-card ${best ? 'caught' : ''}">
          <div class="species-card-head">
            <div class="species-title-row">
              ${renderSpeciesSvg(sp)}
              <h4>${sp.name}</h4>
            </div>
            <span class="rarity-tag rarity-${sp.rarity}">${sp.rarity}</span>
          </div>
          <p>${sp.blurb}</p>
          <div class="species-stats">
            <span>${sp.minDepth}–${sp.maxDepth}m · Base $${sp.baseValue}</span>
            <span>${best ? `Caught ${count}× · Best ${best} kg` : 'Undiscovered'}</span>
          </div>
        </div>
      `;
    }).join('');

    const recentRows =
      profile.recentCatches.length === 0
        ? '<p class="log-meta">No catches weighed in yet today. Cast into Sunglass Reef!</p>'
        : profile.recentCatches
            .slice(0, 9)
            .map(
              (c) => `
          <div class="log-row">
            <div>
              <strong>${c.species.name}</strong>
              <div class="log-meta">${c.weight} kg · ${c.length} cm · ${c.spotName} (${c.phaseName})</div>
            </div>
            <strong class="catch-toast-value">+$${c.value}</strong>
          </div>
        `
            )
            .join('');

    const { charter, progressText } = formatCharterProgress(profile.charter);
    this.panelEl.innerHTML = `
      <div class="modal-header">
        <h2>Weigh-In &amp; Field Guide</h2>
        <div class="modal-summary">
          <span class="summary-chip">${charter.title}: <strong>${progressText} (+$${charter.bonus})</strong></span>
          <span class="summary-chip">Day Worth: <strong>$${profile.dayWorth}</strong></span>
          <span class="summary-chip">Species: <strong>${discovered}/${SPECIES.length}</strong></span>
          <button class="close-btn" id="modal-close-btn" type="button">Close (Esc)</button>
        </div>
      </div>
      <div class="journal-layout">
        <div class="species-grid">${cards}</div>
        <div class="log-box">
          <h3>Today's Weigh-In Haul</h3>
          ${recentRows}
        </div>
      </div>
    `;
    this.panelEl.querySelector('#modal-close-btn').addEventListener('click', () => this.closeModal());
  }
}
