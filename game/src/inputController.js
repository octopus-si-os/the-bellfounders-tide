import { advanceDialogue } from './dialogueEngine.js';
import { commandWalkTo } from './pathfinding.js';
import {
  resolveInspectItem,
  resolveItemCombine,
  resolveLookHotspot,
  resolveUseHotspot,
  resolveUseItemOnHotspot,
} from './puzzleLogic.js';
import { findHotspotAt, getRoom } from './roomsData.js';

export class InputController {
  constructor(canvas, state, audio, onStateChange) {
    this.canvas = canvas;
    this.state = state;
    this.audio = audio;
    this.onStateChange = onStateChange;
    this.keysDown = new Set();
    this.lastClickTime = 0;
    this.lastClickPos = { x: 0, y: 0 };
    this.bindEvents();
  }

  toStageCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * 1280,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * 720,
    };
  }

  bindEvents() {
    this.canvas.addEventListener('mousemove', (e) => {
      if (this.state.cursor.pinned) return;
      const p = this.toStageCoords(e.clientX, e.clientY);
      this.state.cursor.x = p.x;
      this.state.cursor.y = p.y;
      this.state.cursor.visible = p.y < 516;
      const hit = p.y < 516 ? findHotspotAt(this.state.roomId, p.x, p.y) : null;
      this.state.hoveredHotspotId = hit ? hit.id : null;
    });

    this.canvas.addEventListener('mouseleave', () => {
      if (this.state.cursor.pinned) return;
      this.state.cursor.visible = false;
      this.state.hoveredHotspotId = null;
    });

    this.canvas.addEventListener('click', (e) => {
      this.audio.ensureContext();
      if (this.state.tuningOpen) return;
      const p = this.toStageCoords(e.clientX, e.clientY);
      if (p.y >= 516) return;

      const now = performance.now();
      const quickArrive =
        now - this.lastClickTime < 340 &&
        Math.hypot(p.x - this.lastClickPos.x, p.y - this.lastClickPos.y) < 34;
      this.lastClickTime = now;
      this.lastClickPos = p;

      const hit = findHotspotAt(this.state.roomId, p.x, p.y);
      if (hit) {
        this.interactWithHotspot(hit, 'use', quickArrive);
      } else {
        this.state.selectedItemId = null;
        commandWalkTo(this.state, p.x, p.y, null, quickArrive);
        this.onStateChange();
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.audio.ensureContext();
      const p = this.toStageCoords(e.clientX, e.clientY);
      if (this.state.selectedItemId) {
        this.state.selectedItemId = null;
        this.onStateChange();
        return;
      }
      const hit = findHotspotAt(this.state.roomId, p.x, p.y);
      if (hit) {
        this.interactWithHotspot(hit, 'look', false);
      }
    });

    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.keysDown.delete(e.code));
  }

  interactWithHotspot(hotspot, mode = 'use', instant = false) {
    const action = {
      hotspot,
      mode,
      itemId: mode === 'use' ? this.state.selectedItemId : null,
    };
    const arrived = commandWalkTo(
      this.state,
      hotspot.walkTo.x,
      hotspot.walkTo.y,
      action,
      instant
    );
    if (arrived) {
      this.state.player.pendingAction = null;
      this.executePendingAction(action);
    }
    this.onStateChange();
  }

  executePendingAction(action) {
    if (!action || !action.hotspot) return;
    this.state.player.facing = action.hotspot.facing;
    if (action.mode === 'look') {
      resolveLookHotspot(this.state, action.hotspot, this.audio);
    } else if (action.itemId) {
      resolveUseItemOnHotspot(this.state, action.itemId, action.hotspot, this.audio);
    } else {
      resolveUseHotspot(this.state, action.hotspot, this.audio);
    }
    this.onStateChange();
  }

  handleClickInventoryItem(itemId) {
    this.audio.ensureContext();
    if (this.state.selectedItemId && this.state.selectedItemId !== itemId) {
      resolveItemCombine(this.state, this.state.selectedItemId, itemId, this.audio);
      this.state.selectedItemId = null;
    } else if (this.state.selectedItemId === itemId) {
      this.state.selectedItemId = null;
      resolveInspectItem(this.state, itemId, this.audio);
    } else {
      this.state.selectedItemId = itemId;
      this.audio.playUiClick();
    }
    this.onStateChange();
  }

  handleKeyDown(e) {
    this.audio.ensureContext();
    this.keysDown.add(e.code);

    if (e.code === 'Tab') {
      e.preventDefault();
      const room = getRoom(this.state.roomId);
      this.state.showHotspotHints = true;
      this.state.focusedHotspotIndex = (this.state.focusedHotspotIndex + 1) % room.hotspots.length;
      const h = room.hotspots[this.state.focusedHotspotIndex];
      this.state.hoveredHotspotId = h.id;
      this.state.cursor.x = h.marker.x;
      this.state.cursor.y = h.marker.y;
      this.state.cursor.visible = true;
      this.audio.playUiClick();
      this.onStateChange();
      return;
    }

    if (e.code === 'KeyE' || e.code === 'Enter') {
      const room = getRoom(this.state.roomId);
      const target =
        room.hotspots.find((h) => h.id === this.state.hoveredHotspotId) ||
        room.hotspots[Math.max(0, this.state.focusedHotspotIndex)];
      if (target && !this.state.tuningOpen) {
        e.preventDefault();
        this.interactWithHotspot(target, 'use', false);
      }
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      if (advanceDialogue(this.state)) {
        this.audio.playUiClick();
        this.onStateChange();
      }
      return;
    }

    if (e.code === 'KeyJ') {
      this.state.journalOpen = !this.state.journalOpen;
      this.audio.playUiClick();
      this.onStateChange();
      return;
    }

    if (e.code === 'KeyM') {
      this.state.muted = !this.state.muted;
      this.audio.setMuted(this.state.muted);
      this.onStateChange();
      return;
    }

    if (e.code === 'Escape') {
      this.state.selectedItemId = null;
      this.state.journalOpen = false;
      this.state.tuningOpen = false;
      this.state.showHotspotHints = false;
      this.onStateChange();
      return;
    }

    if (e.code.startsWith('Digit')) {
      const idx = Number.parseInt(e.code.slice(5), 10) - 1;
      if (idx >= 0 && idx < this.state.inventory.length) {
        this.handleClickInventoryItem(this.state.inventory[idx]);
      }
    }
  }

  updateKeyboardMovement(dt) {
    if (this.state.tuningOpen) return;
    let dx = 0;
    let dy = 0;
    if (this.keysDown.has('ArrowLeft') || this.keysDown.has('KeyA')) dx -= 1;
    if (this.keysDown.has('ArrowRight') || this.keysDown.has('KeyD')) dx += 1;
    if (this.keysDown.has('ArrowUp') || this.keysDown.has('KeyW')) dy -= 1;
    if (this.keysDown.has('ArrowDown') || this.keysDown.has('KeyS')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      const nx = this.state.player.x + (dx / len) * 260 * dt;
      const ny = this.state.player.y + (dy / len) * 180 * dt;
      commandWalkTo(this.state, nx, ny, null, false);
    }
  }
}
