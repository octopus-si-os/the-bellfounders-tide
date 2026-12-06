import { buildOrinDialogue, buildTamsinMemoryDialogue, setDialogue } from './dialogueEngine.js';
import { getItemDefinition } from './inventorySystem.js';
import {
  addInventoryItem, addJournalClue, hasInventoryItem,
  markJournalClueDone, removeInventoryItem, transitionToRoom,
} from './worldState.js';

const say = (state, text, speaker = 'maren') => setDialogue(state, speaker, text);

const STATIC_LOOK_LINES = {
  orin: 'Harbormaster Orin keeps his iron brazier roaring against the sea-chill, watching the fogbound harbor mouth.',
  quay_archway: 'An arched granite passage glowing with warm amber furnace light—the lane up to Bellfounder Tamsin’s Foundry.',
  tamsin: 'Master Bellfounder Tamsin—leather apron scorched by thirty winters of molten bronze, brass calipers always in reach.',
  belfry_stairs: 'Wrought-iron spiral stairs winding up into the wind-swept Sea-Glass Belfry overlooking Oakhaven Bay.',
  foundry_door: 'The timber archway leading back down to the Lantern Quay.',
  belfry_descent: 'The spiral stairs leading back down into Tamsin’s warm Foundry.',
  epilogue_kestrel: 'With every canvas reefed to the dawn breeze, the schooner Kestrel glides cleanly past the shoals into Oakhaven Harbor.',
  epilogue_lighthouse: 'The Sea-Glass Fresnel beam sweeps gold across the parting mist while the Tide-Bell’s fifth lingers over the water.',
};

const LOOK_CLUE_HANDLERS = {
  tide_gauge: {
    flag: 'inspectedTideGauge', clueId: 'mark_vii',
    clue: 'Tide-Gauge Obelisk: Highest winter spring-tide notch is carved "Mark VII — Three Bells & a Fifth".',
    line: 'Sea-worn granite inlaid with bronze tide-notches. The highest winter spring-tide mark reads "Mark VII — Three Bells & a Fifth"—that must be the locker dial code!',
  },
  notice_board: {
    flag: 'readNoticeBoard', clueId: 'kestrel_notice',
    clue: 'Harbor Notice Board: Schooner Kestrel is waiting beyond the fogged reef; Tamsin chalked "Bring my sealed chime-note to the Foundry".',
    line: 'A salt-curled bulletin warns that the schooner Kestrel is anchored outside the reef. Beneath it, Tamsin chalked: "Bring my sealed bell-note to the Foundry before midnight."',
  },
  blueprint_lectern: {
    flag: 'readBlueprint', clueId: 'harmonic_ratio',
    clue: 'Bell Blueprint Lectern: Great Oakhaven Tide-Bell (1894) unlocks its belfry escapement on a Perfect Fifth (3:2 ratio).',
    line: 'Tamsin’s 1894 drafting of the Great Oakhaven Tide-Bell: "Cast in silver-tin bronze; its belfry escapement opens only to a Perfect Fifth—ratio 3:2."',
  },
  weather_vane: {
    flag: 'checkedVane', clueId: 'dawn_wind',
    clue: 'Harbor Weather Vane: The wind has shifted east toward dawn; the Kestrel’s mast-lantern flickers just outside the shoals.',
    line: 'Far out in the silver mist, a single amber mast-lantern bobs—the schooner Kestrel! And the brass gull vane is turning east toward dawn.',
  },
};

export function getContextualVerbLabel(state, hotspot) {
  if (!hotspot) {
    if (state.selectedItemId) {
      const item = getItemDefinition(state.selectedItemId);
      return `HOLDING · ${item ? item.name : state.selectedItemId}`;
    }
    return 'WALK';
  }
  if (state.selectedItemId) {
    const item = getItemDefinition(state.selectedItemId);
    return `USE · ${item ? item.shortLabel : state.selectedItemId} → ${hotspot.name}`;
  }
  return `${hotspot.defaultVerb} · ${hotspot.name}`;
}

export function resolveInspectItem(state, itemId, audio) {
  const item = getItemDefinition(itemId);
  if (!item) return;
  audio.playUiClick();
  say(state, item.inspectLine);
}

export function resolveItemCombine(state, itemA, itemB, audio) {
  audio.playUiClick();
  const pair = [itemA, itemB].sort().join('+');
  if (pair === 'bell_note+tide_chart') {
    say(state, 'Matching Tamsin’s note to my chart: the outer reef channel opens right where the Belfry beam and Tide-Bell fifth overlap.');
    return;
  }
  say(state, 'Those two belong to different parts of Oakhaven’s tidework—better to use each where the story calls for it.');
}

export function resolveLookHotspot(state, hotspot, audio) {
  const f = state.rememberedFacts;
  audio.playUiClick();

  const clueEntry = LOOK_CLUE_HANDLERS[hotspot.id];
  if (clueEntry) {
    f[clueEntry.flag] = true;
    addJournalClue(state, clueEntry.clueId, clueEntry.clue);
    say(state, clueEntry.line);
    return;
  }
  if (STATIC_LOOK_LINES[hotspot.id]) {
    say(state, STATIC_LOOK_LINES[hotspot.id]);
    return;
  }
  if (hotspot.id === 'mooring_locker') {
    say(state, f.openedLocker
      ? 'The Mooring Locker stands open—its seven-notch tide-dial still resting on Mark VII.'
      : f.inspectedTideGauge
        ? 'A heavy brass-banded locker with an anchor keyhole and seven-notch tide-dial. Now that I know Mark VII, my Harbor Key will open it.'
        : 'A salt-crusted mooring locker fitted with an anchor keyhole and a seven-notch tide-dial. I need the winter high-tide mark from the obelisk before turning my key.');
    return;
  }
  if (hotspot.id === 'crucible_winch') {
    f.inspectedCrucible = true;
    audio.playBronzeHum();
    say(state, 'I tap the suspended bronze casting bell—it answers with a low, golden hum. Silver-tin alloy, poured for carrying five leagues through winter fog.');
    return;
  }
  if (hotspot.id === 'tuning_bench') {
    say(state, f.attunedKey
      ? 'The brass resonance rails still shimmer faintly with the 3:2 Perfect Fifth.'
      : 'An acoustic tuning bench fitted with three brass harmonic weights—Octave (2:1), Perfect Fifth (3:2), and Fourth (4:3).');
    return;
  }
  if (hotspot.id === 'fresnel_housing') {
    say(state, f.lensRestored
      ? 'The Salt-Glass Prism glows steadily inside the brass Fresnel ribs, throwing a warm amber beam through the sea-mist!'
      : 'A towering brass-ribbed Fresnel lens housing, dark where its central sea-glass prism shattered in last night’s gale.');
    return;
  }
  if (hotspot.id === 'counterweight_chain') {
    say(state, f.chainReleased
      ? 'The iron escapement jaws stand wide open and the counterweight hangs free.'
      : 'A heavy iron counterweight chain clamped by a resonant bronze escapement lock—built to receive an attuned chime-key.');
    return;
  }
  if (hotspot.id === 'bell_clapper') {
    say(state, f.chainReleased
      ? 'The Great Tide-Bell hangs poised over the bay, its braided strike-rope finally free to swing!'
      : 'The Great Oakhaven Tide-Bell—massive, verdigris-rimmed, and silent while the counterweight escapement holds its clapper fast.');
    return;
  }
  say(state, `I examine the ${hotspot.name}.`);
}

export function resolveUseHotspot(state, hotspot, audio) {
  const f = state.rememberedFacts;
  switch (hotspot.id) {
    case 'orin':
    case 'epilogue_orin': {
      audio.playUiClick();
      const d = buildOrinDialogue(state);
      setDialogue(state, d.speakerId, d.text, d.choices);
      return;
    }
    case 'tamsin':
    case 'epilogue_tamsin': {
      audio.playUiClick();
      const d = buildTamsinMemoryDialogue(state, false);
      setDialogue(state, d.speakerId, d.text, d.choices);
      return;
    }
    case 'mooring_locker':
      if (f.openedLocker) return say(state, 'The Mooring Locker is already empty—I have Tamsin’s Salt-Glass Prism and note.');
      if (!f.inspectedTideGauge) {
        audio.playLatchFail();
        return say(state, 'The tide-dial won’t budge at random. I should inspect the Tide-Gauge Obelisk on the left to read Oakhaven’s highest winter mark.');
      }
      if (hasInventoryItem(state, 'harbor_key')) return openMooringLocker(state, audio);
      return say(state, 'It needs my Guild Harbor Key to turn the brass anchor cylinder.');

    case 'quay_archway': {
      audio.playRoomStep();
      transitionToRoom(state, 'foundry', 192, 466, 1);
      const d = buildTamsinMemoryDialogue(state, false);
      setDialogue(state, d.speakerId, d.text, d.choices);
      return;
    }
    case 'foundry_door':
      audio.playRoomStep();
      transitionToRoom(state, 'quay', 1020, 462, -1);
      return say(state, 'Back on the Lantern Quay. The sea-mist smells of kelp, wet granite, and Orin’s coal brazier.');

    case 'tuning_bench':
      if (f.attunedKey) {
        audio.playFifthChord();
        return say(state, 'The Resonance Key is already tuned to a singing 3:2 Perfect Fifth—ready for the Belfry Counterweight Chain.');
      }
      if (!hasInventoryItem(state, 'chime_key')) {
        audio.playUiClick();
        return say(state, 'A precision bronze tuning bench—I need Tamsin’s unattuned Chime-Key before I can strike a harmonic ratio here.');
      }
      audio.playUiClick();
      state.tuningOpen = true;
      return say(state, f.readBlueprint
        ? 'I lay the Bronze Chime-Key on the rails. According to the 1894 blueprint, the Tide-Bell answers to a Perfect Fifth (3:2).'
        : 'I lay the Bronze Chime-Key on the rails. Which harmonic ratio matches the Great Tide-Bell?');

    case 'belfry_stairs':
      audio.playRoomStep();
      transitionToRoom(state, 'belfry', 226, 468, 1);
      return say(state, f.lensRestored && f.chainReleased
        ? 'The Fresnel beam cuts golden across Oakhaven Bay and the escapement hangs open—only the Tide-Bell Clapper remains!'
        : 'Cold sea-wind sweeps the Sea-Glass Belfry. Below the moonlit arches lie the dark Fresnel Lens Housing, the locked Counterweight Chain, and the silent Tide-Bell.');

    case 'belfry_descent':
      audio.playRoomStep();
      transitionToRoom(state, 'foundry', 1018, 462, -1);
      return say(state, 'Warm furnace air welcomes me back into the Bellfounder’s Foundry.');

    case 'fresnel_housing':
      if (f.lensRestored) return say(state, 'The Salt-Glass Prism is seated cleanly in the brass ribs, sweeping warm light across the mist.');
      if (hasInventoryItem(state, 'salt_prism')) return installSaltPrism(state, audio);
      return say(state, 'The center of the Fresnel Lens Housing is shattered empty. I need Tamsin’s spare Salt-Glass Prism from the Quay locker.');

    case 'counterweight_chain':
      if (f.chainReleased) return say(state, 'The escapement lock is open and the iron counterweight is free.');
      if (hasInventoryItem(state, 'resonance_key')) return releaseCounterweight(state, audio);
      audio.playLatchFail();
      return say(state, hasInventoryItem(state, 'chime_key')
        ? 'My Bronze Chime-Key isn’t tuned yet—it slips silently off the lock. I must attune it at Tamsin’s Acoustic Tuning Bench first.'
        : 'The escapement jaws are locked tight. Only an attuned Resonance Key from Tamsin’s Foundry will open them.');

    case 'bell_clapper':
      if (!f.lensRestored) {
        audio.playLatchFail();
        return say(state, 'Wait—the Fresnel Lens is still dark! Ships need both the sea-glass beacon and the Tide-Bell’s voice to thread Oakhaven’s reef safely.');
      }
      if (!f.chainReleased) {
        audio.playLatchFail();
        return say(state, 'The heavy bronze clapper won’t swing while the Counterweight Chain is clamped shut. I need the Resonance Key on the escapement first.');
      }
      return ringGreatTideBell(state, audio);

    default:
      resolveLookHotspot(state, hotspot, audio);
  }
}

export function resolveUseItemOnHotspot(state, itemId, hotspot, audio) {
  const f = state.rememberedFacts;
  state.selectedItemId = null;

  if (itemId === 'harbor_key' && hotspot.id === 'mooring_locker') {
    if (f.openedLocker) return say(state, 'The Mooring Locker is already unlocked.');
    if (!f.inspectedTideGauge) {
      audio.playLatchFail();
      return say(state, 'The Harbor Key fits the anchor cylinder, but the seven-notch tide-dial still resists! I should check the Tide-Gauge Obelisk first.');
    }
    return openMooringLocker(state, audio);
  }
  if (itemId === 'bell_note' && hotspot.id === 'tamsin') {
    audio.playUiClick();
    const d = buildTamsinMemoryDialogue(state, true);
    setDialogue(state, d.speakerId, d.text, d.choices);
    return;
  }
  if (itemId === 'chime_key' && hotspot.id === 'tuning_bench') {
    audio.playUiClick();
    state.tuningOpen = true;
    return say(state, f.readBlueprint
      ? 'The Bronze Chime-Key rests cleanly on the bench. Now strike the Perfect Fifth (3:2) from the 1894 blueprint!'
      : 'The Bronze Chime-Key rests on the bench. Select the Tide-Bell’s harmonic ratio to attune it.');
  }
  if (itemId === 'salt_prism' && hotspot.id === 'fresnel_housing') return installSaltPrism(state, audio);
  if (itemId === 'resonance_key' && hotspot.id === 'counterweight_chain') return releaseCounterweight(state, audio);
  if (itemId === 'chime_key' && hotspot.id === 'counterweight_chain') {
    audio.playLatchFail();
    return say(state, 'The unattuned Chime-Key gives a dull clink—the escapement needs a tuned 3:2 Perfect Fifth from Tamsin’s bench.');
  }
  if (itemId === 'compass' && (hotspot.id === 'weather_vane' || hotspot.id === 'tide_gauge')) {
    audio.playUiClick();
    return say(state, 'Holding my Archivist’s Compass up to the sea-breeze: true east-northeast—right along the Kestrel’s reef approach.');
  }
  const item = getItemDefinition(itemId);
  audio.playLatchFail();
  say(state, `Using the ${item ? item.name : itemId} on the ${hotspot.name} doesn’t seem right—I’ll keep my wits on the story clues.`);
}

export function resolveTuningRatio(state, ratio, audio) {
  if (ratio === '3:2') {
    state.tuningOpen = false;
    state.rememberedFacts.attunedKey = true;
    removeInventoryItem(state, 'chime_key');
    addInventoryItem(state, 'resonance_key');
    markJournalClueDone(state, 'tamsin_key');
    addJournalClue(state, 'key_attuned', 'Resonance Key attuned to the Perfect Fifth (3:2). Ready to release the Belfry Counterweight Chain.', true);
    audio.playFifthChord();
    say(state, 'Ha! Hear that pure 3:2 Perfect Fifth sing off the rafters! Your Resonance Key is live—take the Spiral Stairs to the Sea-Glass Belfry!', 'tamsin');
    return true;
  }
  audio.playWrongChime(ratio === '2:1' ? 520 : 280);
  say(state, ratio === '2:1'
    ? 'Too shrill! An Octave (2:1) will rattle right past the escapement pins. Check my Bell Blueprint Lectern on the left.'
    : 'Too low! A Fourth (4:3) dies in the fog. Check the 1894 blueprint—the Oakhaven bell answers to a Fifth.', 'tamsin');
  return false;
}

function openMooringLocker(state, audio) {
  state.rememberedFacts.openedLocker = true;
  removeInventoryItem(state, 'harbor_key');
  addInventoryItem(state, 'salt_prism');
  addInventoryItem(state, 'bell_note');
  markJournalClueDone(state, 'mark_vii');
  addJournalClue(state, 'locker_opened', 'Unlocked the Mooring Locker at Mark VII! Recovered Tamsin’s Salt-Glass Prism and Wax-Sealed Bell Note.', false);
  audio.playLatchUnlock();
  say(state, 'Click! Dialed to Mark VII and turned with the Harbor Key—the locker springs open! Inside sit Tamsin’s faceted Salt-Glass Prism and her Wax-Sealed Bell Note.');
}

function installSaltPrism(state, audio) {
  state.rememberedFacts.lensRestored = true;
  removeInventoryItem(state, 'salt_prism');
  state.effects.prismFlash = 1.0;
  addJournalClue(state, 'lens_restored', 'Fitted the Salt-Glass Prism into the Fresnel Lens Housing—Oakhaven’s amber beam sweeps the bay again!', true);
  audio.playPrismIgnite();
  say(state, state.rememberedFacts.chainReleased
    ? 'The Salt-Glass Prism locks home and ignites a golden beam across the fog! Now strike the Tide-Bell Clapper!'
    : 'The Salt-Glass Prism clicks cleanly into the brass ribs—warm amber light floods the bay! Next, release the Counterweight Chain with the Resonance Key.');
}

function releaseCounterweight(state, audio) {
  state.rememberedFacts.chainReleased = true;
  removeInventoryItem(state, 'resonance_key');
  addJournalClue(state, 'chain_released', 'Used the attuned 3:2 Resonance Key to unlock the Counterweight Chain—the Tide-Bell Clapper is free!', true);
  audio.playFifthChord();
  say(state, state.rememberedFacts.lensRestored
    ? 'The 3:2 fifth vibrates through the iron jaws and the counterweight drops free! Now strike the Tide-Bell Clapper!'
    : 'The Resonance Key hums and the escapement jaws spring wide! Once the Salt-Glass Prism is seated in the Fresnel Housing, I can ring the bell.');
}

function ringGreatTideBell(state, audio) {
  state.rememberedFacts.bellRung = true;
  markJournalClueDone(state, 'arrival');
  state.effects.bellPulse = 1.0;
  audio.playGreatTideBell();
  transitionToRoom(state, 'epilogue', 426, 468, 1);
  const d = buildTamsinMemoryDialogue(state, false);
  setDialogue(state, d.speakerId, d.text, []);
}
