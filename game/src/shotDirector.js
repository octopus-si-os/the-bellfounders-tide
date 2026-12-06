import { setDialogue } from './dialogueEngine.js';
import { addJournalClue, createInitialWorldState } from './worldState.js';

export function getRequestedShotName() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function applyShotPreset(shotName) {
  const state = createInitialWorldState();
  state.shotMode = shotName;
  state.time = 2.4;

  if (shotName === 'cover') {
    state.roomId = 'quay';
    state.player.x = 344;
    state.player.y = 468;
    state.player.facing = 1;
    state.inventory = ['compass', 'harbor_key', 'tide_chart'];
    state.selectedItemId = 'harbor_key';
    state.hoveredHotspotId = 'mooring_locker';
    state.showHotspotHints = true;
    state.cursor = { x: 706, y: 392, visible: true, pinned: true };
    state.rememberedFacts.talkedOrin = true;
    state.rememberedFacts.inspectedTideGauge = true;
    setDialogue(
      state,
      'orin',
      "Mark VII on the obelisk—aye, that's the winter spring-tide notch! Dial the Mooring Locker to Mark VII and turn your Harbor Key for Tamsin's prism."
    );
    return state;
  }

  if (shotName === 'foundry') {
    state.roomId = 'foundry';
    state.player.x = 468;
    state.player.y = 466;
    state.player.facing = 1;
    state.inventory = ['compass', 'salt_prism', 'bell_note', 'chime_key'];
    state.selectedItemId = 'chime_key';
    state.hoveredHotspotId = 'tuning_bench';
    state.showHotspotHints = true;
    state.cursor = { x: 918, y: 378, visible: true, pinned: true };
    state.rememberedFacts.talkedOrin = true;
    state.rememberedFacts.inspectedTideGauge = true;
    state.rememberedFacts.readNoticeBoard = true;
    state.rememberedFacts.openedLocker = true;
    state.rememberedFacts.visitedFoundry = true;
    state.rememberedFacts.talkedTamsin = true;
    state.rememberedFacts.gaveBellNote = true;
    state.rememberedFacts.readBlueprint = true;
    setDialogue(
      state,
      'tamsin',
      'You spoke with Orin AND read Mark VII on the quay obelisk? Good—a real archivist. Lay the Chime-Key on the Acoustic Tuning Bench and strike the 3:2 Fifth.'
    );
    return state;
  }

  if (shotName === 'belfry') {
    state.roomId = 'belfry';
    state.player.x = 326;
    state.player.y = 468;
    state.player.facing = 1;
    state.inventory = ['compass', 'salt_prism', 'resonance_key'];
    state.selectedItemId = 'salt_prism';
    state.hoveredHotspotId = 'fresnel_housing';
    state.showHotspotHints = true;
    state.journalOpen = true;
    state.cursor = { x: 470, y: 274, visible: true, pinned: true };
    state.rememberedFacts.talkedOrin = true;
    state.rememberedFacts.inspectedTideGauge = true;
    state.rememberedFacts.openedLocker = true;
    state.rememberedFacts.gaveBellNote = true;
    state.rememberedFacts.readBlueprint = true;
    state.rememberedFacts.attunedKey = true;
    state.rememberedFacts.visitedBelfry = true;
    addJournalClue(state, 'mark_vii', 'Mark VII on Tide-Gauge Obelisk unlocked the Mooring Locker.', true);
    addJournalClue(state, 'harmonic_ratio', '1894 Bell Blueprint: Perfect Fifth (3:2) attuned onto Resonance Key.', true);
    addJournalClue(state, 'belfry_next', 'Seat Salt-Glass Prism into Fresnel Housing, then free Counterweight Chain.', false);
    setDialogue(
      state,
      'maren',
      'The shattered prism socket waits inside the brass Fresnel ribs—seat the Salt-Glass Prism, free the Counterweight Chain with the 3:2 key, and wake Oakhaven Bay.'
    );
    return state;
  }

  if (shotName === 'epilogue') {
    state.roomId = 'epilogue';
    state.player.x = 432;
    state.player.y = 468;
    state.player.facing = 1;
    state.inventory = ['compass', 'tide_chart'];
    state.selectedItemId = null;
    state.hoveredHotspotId = 'epilogue_kestrel';
    state.showHotspotHints = false;
    state.cursor = { x: 356, y: 274, visible: true, pinned: true };
    state.rememberedFacts.talkedOrin = true;
    state.rememberedFacts.inspectedTideGauge = true;
    state.rememberedFacts.readNoticeBoard = true;
    state.rememberedFacts.openedLocker = true;
    state.rememberedFacts.inspectedCrucible = true;
    state.rememberedFacts.readBlueprint = true;
    state.rememberedFacts.attunedKey = true;
    state.rememberedFacts.checkedVane = true;
    state.rememberedFacts.lensRestored = true;
    state.rememberedFacts.chainReleased = true;
    state.rememberedFacts.bellRung = true;
    setDialogue(
      state,
      'tamsin',
      'Hear that bronze fifth still humming off the cliffs, Maren? You caught Mark VII on the quay, honored the 1894 blueprint, and brought the Kestrel home before sunrise.'
    );
    return state;
  }

  return state;
}
