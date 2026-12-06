import { addInventoryItem, addJournalClue, hasInventoryItem, markJournalClueDone, removeInventoryItem } from './worldState.js';

export const SPEAKERS = {
  maren: { id: 'maren', name: 'MAREN VALE', role: 'Tide-Archivist' },
  orin: { id: 'orin', name: 'HARBORMASTER ORIN', role: 'Quay Warden' },
  tamsin: { id: 'tamsin', name: 'MASTER BELLFOUNDER TAMSIN', role: 'Oakhaven Foundry' },
  narrator: { id: 'narrator', name: 'ARCHIVIST LOG', role: 'Oakhaven Point' },
};

export function setDialogue(state, speakerId, text, choices = [], queue = []) {
  const speaker = SPEAKERS[speakerId] || SPEAKERS.maren;
  state.dialogue.speakerId = speaker.id;
  state.dialogue.speakerName = speaker.name;
  state.dialogue.speakerRole = speaker.role;
  state.dialogue.text = text;
  state.dialogue.choices = choices;
  state.dialogue.queue = queue;
}

export function advanceDialogue(state) {
  if (state.dialogue.queue.length > 0) {
    const next = state.dialogue.queue.shift();
    setDialogue(state, next.speakerId, next.text, next.choices || [], state.dialogue.queue);
    return true;
  }
  return false;
}

export function buildOrinDialogue(state) {
  const f = state.rememberedFacts;
  f.talkedOrin = true;

  if (f.bellRung) {
    const remembered = [];
    if (f.inspectedTideGauge) remembered.push('Mark VII on the obelisk');
    if (f.readNoticeBoard) remembered.push('the Kestrel bulletin');
    if (f.checkedVane) remembered.push('the shifting dawn wind from the belfry');
    const detail =
      remembered.length > 0
        ? `Even remembered ${remembered.join(' and ')}!`
        : 'Not a single wasted step all night.';
    return {
      speakerId: 'orin',
      text: `Look at her sails clearing the outer shoals, Maren! You brought the Tide-Bell back to life before sunrise. ${detail}`,
      choices: [],
    };
  }

  if (f.openedLocker) {
    return {
      speakerId: 'orin',
      text: f.readNoticeBoard
        ? "You've got Tamsin's prism and her wax-sealed note—and you saw the Kestrel's posting on the board. Step through the Quay Archway; Tamsin's furnace is still burning."
        : "You've got Tamsin's spare prism and sealed note out of the locker! Take them through the Quay Archway up to the Bellfounder's Foundry before the ebb tide turns.",
      choices: [],
    };
  }

  if (f.inspectedTideGauge) {
    return {
      speakerId: 'orin',
      text: "Mark VII on the obelisk—aye, that's the winter spring-tide notch! Dial the Mooring Locker to Mark VII and turn your Guild Harbor Key to claim Tamsin's prism and note.",
      choices: [
        {
          label: 'Ask about Bellfounder Tamsin',
          action: () =>
            setDialogue(
              state,
              'orin',
              "Tamsin cast Oakhaven's great Tide-Bell thirty years ago. She's up through the Quay Archway, watching her furnace and listening for a harbor bell that won't ring."
            ),
        },
        {
          label: 'Ask about the ship beyond the reef',
          action: () =>
            setDialogue(
              state,
              'orin',
              "The schooner Kestrel—loaded with winter flour and lantern oil. Without the Sea-Glass Fresnel beam and the Tide-Bell's fifth, she dares not thread the reef."
            ),
        },
      ],
    };
  }

  addJournalClue(
    state,
    'orin_locker',
    'Orin says Tamsin locked the spare Salt-Glass Prism and Bell Note in the Mooring Locker, set to the winter mark on the Tide-Gauge Obelisk.'
  );
  return {
    speakerId: 'orin',
    text: "The belfry prism cracked in last night's gale, Archivist. Tamsin stowed her spare Salt-Glass Prism in the Mooring Locker—read the high-tide mark on the obelisk, then turn your Harbor Key.",
    choices: [
      {
        label: 'Why won’t the Tide-Bell ring?',
        action: () =>
          setDialogue(
            state,
            'orin',
            "Its counterweight escapement locked tight when the storm jarred the tower. Only Tamsin's bronze chime-key, tuned to the bell's own interval, can release it."
          ),
      },
      {
        label: 'Where is Bellfounder Tamsin?',
        action: () =>
          setDialogue(
            state,
            'orin',
            "Right through the Quay Archway in her Foundry. Bring her wax-sealed note from the locker so she knows you're the Coastal Guild's archivist."
          ),
      },
    ],
  };
}

export function buildTamsinMemoryDialogue(state, fromNoteHandover = false) {
  const f = state.rememberedFacts;
  f.talkedTamsin = true;

  if (f.bellRung) {
    const bits = [];
    if (f.inspectedCrucible) bits.push('tested my crucible alloy');
    if (f.readBlueprint) bits.push('honored the 1894 blueprint');
    if (f.inspectedTideGauge) bits.push('caught Mark VII on the quay');
    const tail =
      bits.length > 0
        ? `You ${bits.join(', ')}, and brought the Kestrel home before sunrise.`
        : 'You struck the Perfect Fifth true as any master founder.';
    return {
      speakerId: 'tamsin',
      text: `Hear that bronze fifth still humming off the cliffs, Maren? ${tail}`,
      choices: [],
    };
  }

  if (fromNoteHandover && !f.gaveBellNote) {
    f.gaveBellNote = true;
    removeInventoryItem(state, 'bell_note');
    addInventoryItem(state, 'chime_key');
    markJournalClueDone(state, 'locker_opened');
    addJournalClue(
      state,
      'tamsin_key',
      'Tamsin gave me the Bronze Chime-Key. Check the Bell Blueprint Lectern and attune it at the Acoustic Tuning Bench.'
    );
    const memoryLead =
      f.talkedOrin && f.inspectedTideGauge
        ? 'You spoke with Orin AND read Mark VII on the quay obelisk? Good—a real archivist.'
        : f.inspectedTideGauge
        ? 'So you deciphered Mark VII on the quay obelisk without even pestering Orin—sharp eyes.'
        : 'My own crimson wax seal—straight from the quay locker.';
    return {
      speakerId: 'tamsin',
      text: `${memoryLead} Take this Bronze Chime-Key, read my Bell Blueprint Lectern, and attune it on the Acoustic Tuning Bench.`,
      choices: [],
    };
  }

  if (f.attunedKey) {
    return {
      speakerId: 'tamsin',
      text: f.inspectedCrucible
        ? "That 3:2 Fifth rings clean as the silver-tin bronze you admired in my crucible! Climb the Belfry Spiral Stairs, seat the prism, unlock the chain, and ring her home."
        : "Listen to those tines—a clean 3:2 Perfect Fifth! Climb the Belfry Spiral Stairs, seat the Salt-Glass Prism into the Fresnel Housing, free the counterweight chain, and strike the bell.",
      choices: [],
    };
  }

  if (f.gaveBellNote) {
    if (f.readBlueprint) {
      return {
        speakerId: 'tamsin',
        text: "You've studied the 1894 blueprint—then you know the Tide-Bell answers only to a 3:2 Perfect Fifth. Use the Bronze Chime-Key on the Acoustic Tuning Bench beside me.",
        choices: [],
      };
    }
    return {
      speakerId: 'tamsin',
      text: f.inspectedCrucible
        ? "Still eyeing my crucible alloy? Good eye—now step over to the Bell Blueprint Lectern on the left for the harmonic ratio, then tune the Chime-Key at my bench."
        : "Before you strike the Acoustic Tuning Bench, read the Bell Blueprint Lectern on the left. One wrong ratio and the belfry escapement stays iron-fast.",
      choices: [],
    };
  }

  // First meeting before bringing the Wax-Sealed Note: dynamically references everything Maren did on the Quay!
  const recalls = [];
  if (f.talkedOrin) recalls.push('Orin sent you up from his brazier');
  if (f.inspectedTideGauge) recalls.push('you already measured Mark VII on the tide-gauge');
  if (f.readNoticeBoard) recalls.push("you read my chalk warning about the Kestrel");
  if (f.inspectedCrucible) recalls.push("you've been sizing up my bronze crucible");

  if (hasInventoryItem(state, 'bell_note')) {
    return buildTamsinMemoryDialogue(state, true);
  }

  const opening =
    recalls.length > 0
      ? `So ${recalls.join(' and ')}—yet you came without my Wax-Sealed Note!`
      : 'A Coastal Archivist in my foundry at dusk? Welcome—though you came empty-handed.';

  return {
    speakerId: 'tamsin',
    text: `${opening} Open the Mooring Locker back on the Lantern Quay using the obelisk's winter tide-mark and your Harbor Key, and bring me my sealed note.`,
    choices: [],
  };
}

export function renderSpeakerPortrait(canvas, speakerId) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Painterly backdrop gradient per speaker
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 6, w * 0.5, h * 0.55, 48);
  if (speakerId === 'orin') {
    bg.addColorStop(0, '#5a3d28');
    bg.addColorStop(0.6, '#233144');
    bg.addColorStop(1, '#121a26');
  } else if (speakerId === 'tamsin') {
    bg.addColorStop(0, '#8d4323');
    bg.addColorStop(0.65, '#3b2019');
    bg.addColorStop(1, '#18100f');
  } else {
    bg.addColorStop(0, '#3d636e');
    bg.addColorStop(0.65, '#1e3040');
    bg.addColorStop(1, '#111924');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle gouache rim glow
  ctx.fillStyle = 'rgba(249, 206, 118, 0.14)';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.28, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (speakerId === 'orin') {
    // Broad indigo greatcoat shoulders
    ctx.fillStyle = '#25364d';
    ctx.beginPath();
    ctx.moveTo(8, 76);
    ctx.quadraticCurveTo(38, 48, 68, 76);
    ctx.closePath();
    ctx.fill();
    // Warm scarf
    ctx.fillStyle = '#a8442a';
    ctx.fillRect(26, 51, 24, 9);
    // Face
    ctx.fillStyle = '#dca982';
    ctx.beginPath();
    ctx.arc(38, 36, 14, 0, Math.PI * 2);
    ctx.fill();
    // Salt-and-pepper beard
    ctx.fillStyle = '#cfd4d8';
    ctx.beginPath();
    ctx.moveTo(25, 38);
    ctx.quadraticCurveTo(38, 57, 51, 38);
    ctx.quadraticCurveTo(38, 45, 25, 38);
    ctx.fill();
    // Knitted sea-cap
    ctx.fillStyle = '#1d2b3c';
    ctx.beginPath();
    ctx.arc(38, 27, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#334a63';
    ctx.fillRect(22, 24, 32, 6);
    // Expressive eyes
    ctx.fillStyle = '#18212c';
    ctx.fillRect(32, 33, 3, 3);
    ctx.fillRect(42, 33, 3, 3);
  } else if (speakerId === 'tamsin') {
    // Leather founder's apron & crimson sleeve
    ctx.fillStyle = '#8b2f24';
    ctx.beginPath();
    ctx.moveTo(10, 76);
    ctx.quadraticCurveTo(38, 50, 66, 76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5c3822';
    ctx.fillRect(25, 53, 26, 23);
    // Silver-streaked hair bun
    ctx.fillStyle = '#3a2c29';
    ctx.beginPath();
    ctx.arc(48, 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(38, 32, 16, Math.PI, 0);
    ctx.fill();
    // Face
    ctx.fillStyle = '#e3b38d';
    ctx.beginPath();
    ctx.ellipse(38, 37, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Silver streak & warm amber brass goggles resting on brow
    ctx.strokeStyle = '#d9dce0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(27, 25);
    ctx.quadraticCurveTo(36, 20, 44, 24);
    ctx.stroke();
    ctx.strokeStyle = '#e5b052';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(32, 26, 4.5, 0, Math.PI * 2);
    ctx.arc(44, 26, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    // Eyes & slight confident smile
    ctx.fillStyle = '#1e1613';
    ctx.fillRect(32, 36, 3, 3);
    ctx.fillRect(42, 36, 3, 3);
    ctx.strokeStyle = '#7a3e28';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(38, 43, 4, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else {
    // Maren Vale: Ochre oilskin collar & wide-brimmed coastal sou'wester hat
    ctx.fillStyle = '#c8872f';
    ctx.beginPath();
    ctx.moveTo(10, 76);
    ctx.quadraticCurveTo(38, 50, 66, 76);
    ctx.closePath();
    ctx.fill();
    // Satchel strap
    ctx.strokeStyle = '#4d2c19';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(22, 56);
    ctx.lineTo(48, 76);
    ctx.stroke();
    // Dark coastal hair
    ctx.fillStyle = '#2a201d';
    ctx.beginPath();
    ctx.arc(38, 36, 15, 0, Math.PI * 2);
    ctx.fill();
    // Face
    ctx.fillStyle = '#eac09d';
    ctx.beginPath();
    ctx.ellipse(38, 38, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ochre oilskin hat brim & crown
    ctx.fillStyle = '#d99838';
    ctx.strokeStyle = '#523111';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(38, 27, 23, 6, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38, 25, 13, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    // Eyes
    ctx.fillStyle = '#1a232e';
    ctx.fillRect(32, 36, 3, 3);
    ctx.fillRect(42, 36, 3, 3);
  }

  ctx.restore();
}
