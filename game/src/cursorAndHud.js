import { renderSpeakerPortrait } from './dialogueEngine.js';
import { getItemDefinition, renderPaintedItemIcon } from './inventorySystem.js';
import { getContextualVerbLabel } from './puzzleLogic.js';
import { getRoom } from './roomsData.js';
import { countDiscoveredSecrets, getCurrentObjective } from './worldState.js';

export class CursorAndHud {
  constructor(handlers) {
    this.handlers = handlers;
    this.el = {
      stageFrame: document.getElementById('stageFrame'),
      roomTitle: document.getElementById('roomTitle'),
      roomSubtitle: document.getElementById('roomSubtitle'),
      btnHotspots: document.getElementById('btnHotspots'),
      btnJournal: document.getElementById('btnJournal'),
      btnMute: document.getElementById('btnMute'),
      muteLabel: document.getElementById('muteLabel'),
      clueCount: document.getElementById('clueCount'),
      journalDrawer: document.getElementById('journalDrawer'),
      btnCloseJournal: document.getElementById('btnCloseJournal'),
      journalObjective: document.getElementById('journalObjective'),
      journalClues: document.getElementById('journalClues'),
      tuningOverlay: document.getElementById('tuningOverlay'),
      btnCloseTuning: document.getElementById('btnCloseTuning'),
      epilogueBanner: document.getElementById('epilogueBanner'),
      epilogueStats: document.getElementById('epilogueStats'),
      btnPlayAgain: document.getElementById('btnPlayAgain'),
      dialoguePanel: document.getElementById('dialoguePanel'),
      portraitCanvas: document.getElementById('portraitCanvas'),
      speakerName: document.getElementById('speakerName'),
      speakerRole: document.getElementById('speakerRole'),
      dialogueHint: document.getElementById('dialogueHint'),
      dialogueText: document.getElementById('dialogueText'),
      dialogueChoices: document.getElementById('dialogueChoices'),
      inventorySlots: document.getElementById('inventorySlots'),
      selectedItemBanner: document.getElementById('selectedItemBanner'),
      customCursor: document.getElementById('customCursor'),
      cursorVerbPill: document.getElementById('cursorVerbPill'),
    };

    this.lastPortraitSpeaker = null;
    this.lastInventorySignature = '';
    this.lastDialogueSignature = '';
    this.lastJournalSignature = '';
    this.bindUiControls();
  }

  bindUiControls() {
    this.el.btnHotspots.addEventListener('click', () => this.handlers.onToggleHotspots());
    this.el.btnJournal.addEventListener('click', () => this.handlers.onToggleJournal());
    this.el.btnCloseJournal.addEventListener('click', () => this.handlers.onToggleJournal(false));
    this.el.btnMute.addEventListener('click', () => this.handlers.onToggleMute());
    this.el.btnCloseTuning.addEventListener('click', () => this.handlers.onCloseTuning());
    this.el.btnPlayAgain.addEventListener('click', () => this.handlers.onPlayAgain());
    this.el.dialoguePanel.addEventListener('click', (e) => {
      if (e.target.closest('.choice-btn')) return;
      this.handlers.onAdvanceDialogue();
    });

    for (const btn of this.el.tuningOverlay.querySelectorAll('.chime-btn')) {
      btn.addEventListener('click', () => {
        this.handlers.onChooseTuningRatio(btn.dataset.ratio);
      });
    }
  }

  sync(state) {
    const room = getRoom(state.roomId);
    this.el.stageFrame.dataset.room = state.roomId;
    this.el.roomTitle.textContent = room.title;
    this.el.roomSubtitle.textContent = room.subtitle;

    this.el.btnHotspots.classList.toggle('active', state.showHotspotHints);
    this.el.btnJournal.classList.toggle('active', state.journalOpen);
    this.el.muteLabel.textContent = state.muted ? 'Muted' : 'Sound On';
    this.el.clueCount.textContent = String(state.journalClues.length);

    this.el.journalDrawer.classList.toggle('hidden', !state.journalOpen);
    this.el.tuningOverlay.classList.toggle('hidden', !state.tuningOpen);

    const isEpilogue = state.roomId === 'epilogue';
    this.el.epilogueBanner.classList.toggle('hidden', !isEpilogue);
    if (isEpilogue) {
      const secrets = countDiscoveredSecrets(state);
      this.el.epilogueStats.textContent = `Clues archived: ${secrets}/5 · Perfect Fifth 3:2 restored · Kestrel safely berthed.`;
    }

    this.syncDialogue(state);
    this.syncInventory(state);
    this.syncJournal(state);
    this.syncCursor(state, room);
  }

  syncDialogue(state) {
    const d = state.dialogue;
    const sig = `${d.speakerId}|${d.text}|${d.choices.map((c) => c.label).join(',')}`;
    if (sig === this.lastDialogueSignature) return;
    this.lastDialogueSignature = sig;

    this.el.speakerName.textContent = d.speakerName;
    this.el.speakerRole.textContent = d.speakerRole;
    this.el.dialogueText.textContent = d.text;
    this.el.dialogueHint.textContent = d.queue.length > 0 ? 'Next [Space]' : 'Oakhaven Log';

    if (this.lastPortraitSpeaker !== d.speakerId) {
      this.lastPortraitSpeaker = d.speakerId;
      renderSpeakerPortrait(this.el.portraitCanvas, d.speakerId);
    }

    this.el.dialogueChoices.innerHTML = '';
    if (d.choices && d.choices.length > 0) {
      this.el.dialogueChoices.classList.remove('hidden');
      for (const choice of d.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = choice.label;
        btn.addEventListener('click', () => {
          choice.action();
          this.handlers.onStateMutated();
        });
        this.el.dialogueChoices.appendChild(btn);
      }
    } else {
      this.el.dialogueChoices.classList.add('hidden');
    }
  }

  syncInventory(state) {
    const sig = `${state.inventory.join(',')}|${state.selectedItemId || ''}`;
    if (sig === this.lastInventorySignature) return;
    this.lastInventorySignature = sig;

    const selected = state.selectedItemId ? getItemDefinition(state.selectedItemId) : null;
    this.el.selectedItemBanner.textContent = selected
      ? `Selected: ${selected.shortLabel}`
      : 'Click item or press 1-6';

    this.el.inventorySlots.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const itemId = state.inventory[i] || null;
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'inv-slot';
      slot.setAttribute('role', 'listitem');

      const hk = document.createElement('span');
      hk.className = 'inv-hotkey';
      hk.textContent = String(i + 1);
      slot.appendChild(hk);

      if (!itemId) {
        slot.classList.add('empty');
        slot.disabled = true;
        slot.setAttribute('aria-label', `Empty slot ${i + 1}`);
        const lbl = document.createElement('span');
        lbl.className = 'inv-label';
        lbl.textContent = '—';
        slot.appendChild(lbl);
      } else {
        const def = getItemDefinition(itemId);
        slot.dataset.itemId = itemId;
        slot.setAttribute('aria-label', def ? def.name : itemId);
        if (state.selectedItemId === itemId) {
          slot.classList.add('selected');
        }
        const icon = document.createElement('canvas');
        icon.className = 'inv-icon';
        icon.width = 82;
        icon.height = 52;
        renderPaintedItemIcon(icon, itemId);
        slot.appendChild(icon);

        const lbl = document.createElement('span');
        lbl.className = 'inv-label';
        lbl.textContent = def ? def.shortLabel : itemId;
        slot.appendChild(lbl);

        slot.addEventListener('click', () => this.handlers.onClickInventoryItem(itemId));
        slot.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          this.handlers.onInspectInventoryItem(itemId);
        });
      }
      this.el.inventorySlots.appendChild(slot);
    }
  }

  syncJournal(state) {
    const obj = getCurrentObjective(state);
    const sig = `${obj}|${state.journalClues.map((c) => `${c.id}:${c.done}`).join(',')}`;
    if (sig === this.lastJournalSignature) return;
    this.lastJournalSignature = sig;

    this.el.journalObjective.textContent = `Objective: ${obj}`;
    this.el.journalClues.innerHTML = '';
    for (const clue of state.journalClues) {
      const li = document.createElement('li');
      li.textContent = clue.done ? `✓ ${clue.text}` : clue.text;
      if (clue.done) li.style.opacity = '0.72';
      this.el.journalClues.appendChild(li);
    }
  }

  syncCursor(state, room) {
    const c = state.cursor;
    if (!c.visible) {
      this.el.customCursor.classList.add('hidden');
      this.el.stageFrame.classList.remove('cursor-active');
      return;
    }

    const hotspot = room.hotspots.find((h) => h.id === state.hoveredHotspotId) || null;
    const label = getContextualVerbLabel(state, hotspot);
    this.el.customCursor.classList.remove('hidden');
    this.el.stageFrame.classList.toggle('cursor-active', !c.pinned);
    this.el.cursorVerbPill.textContent = label;

    // Flip pill left near right edge so it never clips off-canvas
    const flipLeft = c.x > 960;
    this.el.customCursor.style.flexDirection = flipLeft ? 'row-reverse' : 'row';
    this.el.customCursor.style.transform = `translate(${Math.round(c.x)}px, ${Math.round(c.y)}px)`;
  }
}
