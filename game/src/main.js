import { AudioEngine } from './audioEngine.js';
import { CursorAndHud } from './cursorAndHud.js';
import { advanceDialogue } from './dialogueEngine.js';
import { InputController } from './inputController.js';
import { PainterlyRenderer } from './painterlyRenderer.js';
import { stepPlayerMovement } from './pathfinding.js';
import { resolveInspectItem, resolveTuningRatio } from './puzzleLogic.js';
import { applyShotPreset, getRequestedShotName } from './shotDirector.js';
import { createInitialWorldState } from './worldState.js';

function fitStageToViewport() {
  const frame = document.getElementById('stageFrame');
  if (!frame) return;
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  frame.style.transform = `scale(${scale})`;
}

export function bootstrapAdventureGame() {
  const canvas = document.getElementById('stageCanvas');
  const audio = new AudioEngine();
  const renderer = new PainterlyRenderer(canvas);
  const shotName = getRequestedShotName();

  let state = shotName ? applyShotPreset(shotName) : createInitialWorldState();

  let hud = null;
  let input = null;

  const syncAll = () => {
    if (hud) hud.sync(state);
  };

  hud = new CursorAndHud({
    onToggleHotspots: () => {
      state.showHotspotHints = !state.showHotspotHints;
      audio.playUiClick();
      syncAll();
    },
    onToggleJournal: (force) => {
      state.journalOpen = typeof force === 'boolean' ? force : !state.journalOpen;
      audio.playUiClick();
      syncAll();
    },
    onToggleMute: () => {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      syncAll();
    },
    onCloseTuning: () => {
      state.tuningOpen = false;
      audio.playUiClick();
      syncAll();
    },
    onChooseTuningRatio: (ratio) => {
      resolveTuningRatio(state, ratio, audio);
      syncAll();
    },
    onClickInventoryItem: (itemId) => {
      if (input) input.handleClickInventoryItem(itemId);
    },
    onInspectInventoryItem: (itemId) => {
      resolveInspectItem(state, itemId, audio);
      syncAll();
    },
    onAdvanceDialogue: () => {
      if (advanceDialogue(state)) {
        audio.playUiClick();
        syncAll();
      }
    },
    onPlayAgain: () => {
      state = createInitialWorldState();
      if (input) input.state = state;
      audio.playRoomStep();
      syncAll();
    },
    onStateMutated: () => syncAll(),
  });

  input = new InputController(canvas, state, audio, syncAll);

  fitStageToViewport();
  window.addEventListener('resize', fitStageToViewport);

  // Expose lightweight runtime inspection handle for automated E2E verification
  window.__BELLFOUNDER_STATE = () => state;

  syncAll();
  renderer.renderScene(state);

  if (shotName) {
    // Deterministic static frame for crisp screenshot capture
    window.__SHOT_READY = true;
    return;
  }

  let lastTs = performance.now();
  const frameLoop = (ts) => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    state.time += dt;

    input.updateKeyboardMovement(dt);
    stepPlayerMovement(
      state,
      dt,
      (action) => input.executePendingAction(action),
      () => audio.playFootstep()
    );

    if (state.effects.transitionAlpha > 0) {
      state.effects.transitionAlpha = Math.max(0, state.effects.transitionAlpha - dt * 2.4);
    }
    if (state.effects.prismFlash > 0) {
      state.effects.prismFlash = Math.max(0, state.effects.prismFlash - dt * 1.4);
    }
    if (state.effects.stepParticles.length > 0) {
      for (const p of state.effects.stepParticles) p.life -= dt;
      state.effects.stepParticles = state.effects.stepParticles.filter((p) => p.life > 0);
    }

    renderer.renderScene(state);
    hud.sync(state);
    requestAnimationFrame(frameLoop);
  };

  requestAnimationFrame(frameLoop);
}

bootstrapAdventureGame();
