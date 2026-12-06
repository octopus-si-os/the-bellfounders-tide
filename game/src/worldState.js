export function createInitialWorldState() {
  return {
    roomId: 'quay',
    time: 0,
    shotMode: null,
    player: {
      x: 410,
      y: 468,
      targetX: 410,
      targetY: 468,
      facing: 1,
      walking: false,
      walkPhase: 0,
      pendingAction: null,
    },
    inventory: ['compass', 'harbor_key', 'tide_chart'],
    selectedItemId: null,
    hoveredHotspotId: null,
    focusedHotspotIndex: -1,
    showHotspotHints: false,
    journalOpen: false,
    tuningOpen: false,
    muted: false,
    cursor: {
      x: 640,
      y: 360,
      visible: false,
      pinned: false,
    },
    dialogue: {
      speakerId: 'orin',
      speakerName: 'HARBORMASTER ORIN',
      speakerRole: 'Quay Warden',
      text: "Good evening, Archivist. The spring-tide fog has blinded the shoals—read the high-tide mark on the obelisk, then open Tamsin's mooring locker with your Guild key.",
      queue: [],
      choices: [],
    },
    rememberedFacts: {
      talkedOrin: false,
      inspectedTideGauge: false,
      readNoticeBoard: false,
      openedLocker: false,
      visitedFoundry: false,
      talkedTamsin: false,
      gaveBellNote: false,
      readBlueprint: false,
      inspectedCrucible: false,
      attunedKey: false,
      visitedBelfry: false,
      checkedVane: false,
      lensRestored: false,
      chainReleased: false,
      bellRung: false,
    },
    journalClues: [
      {
        id: 'arrival',
        text: 'Oakhaven Bay is shrouded in salt-fog; restore both the Sea-Glass Fresnel Lens and the Great Tide-Bell.',
        done: false,
      },
    ],
    effects: {
      bellPulse: 0,
      prismFlash: 0,
      transitionAlpha: 0,
      stepParticles: [],
    },
  };
}

export function addJournalClue(state, id, text, done = false) {
  const existing = state.journalClues.find((c) => c.id === id);
  if (existing) {
    existing.text = text;
    if (done) existing.done = true;
    return;
  }
  state.journalClues.push({ id, text, done });
}

export function markJournalClueDone(state, id) {
  const existing = state.journalClues.find((c) => c.id === id);
  if (existing) existing.done = true;
}

export function addInventoryItem(state, itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
  }
}

export function removeInventoryItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItemId === itemId) {
    state.selectedItemId = null;
  }
}

export function hasInventoryItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function getCurrentObjective(state) {
  const f = state.rememberedFacts;
  if (f.bellRung) return 'Dawn breaks over Oakhaven Bay. The schooner Kestrel sails safely home.';
  if (!f.inspectedTideGauge) return 'Inspect the Tide-Gauge Obelisk on the Quay to learn the winter tide-mark.';
  if (!f.openedLocker) return 'Use the Harbor Key on the Mooring Locker to retrieve Tamsin’s prism and sealed note.';
  if (!f.gaveBellNote) return 'Pass through the Quay Archway to the Foundry and deliver the Wax-Sealed Note to Tamsin.';
  if (!f.readBlueprint) return 'Consult the Bell Blueprint Lectern to find the Tide-Bell’s harmonic ratio.';
  if (!f.attunedKey) return 'Attune the Bronze Chime-Key at the Acoustic Tuning Bench.';
  if (!f.lensRestored) return 'Ascend to the Sea-Glass Belfry and fit the Salt-Glass Prism into the Fresnel Housing.';
  if (!f.chainReleased) return 'Use the Attuned Resonance Key on the Counterweight Chain in the Belfry.';
  return 'Strike the Tide-Bell Clapper to part the harbor fog and guide the Kestrel home!';
}

export function countDiscoveredSecrets(state) {
  const f = state.rememberedFacts;
  let n = 0;
  if (f.inspectedTideGauge) n++;
  if (f.readNoticeBoard) n++;
  if (f.inspectedCrucible) n++;
  if (f.readBlueprint) n++;
  if (f.checkedVane) n++;
  return n;
}

export function transitionToRoom(state, roomId, spawnX, spawnY, facing = 1) {
  state.roomId = roomId;
  state.player.x = spawnX;
  state.player.y = spawnY;
  state.player.targetX = spawnX;
  state.player.targetY = spawnY;
  state.player.facing = facing;
  state.player.walking = false;
  state.player.pendingAction = null;
  state.hoveredHotspotId = null;
  state.focusedHotspotIndex = -1;
  state.tuningOpen = false;
  state.effects.transitionAlpha = 0.85;
  if (roomId === 'foundry') state.rememberedFacts.visitedFoundry = true;
  if (roomId === 'belfry') state.rememberedFacts.visitedBelfry = true;
}
