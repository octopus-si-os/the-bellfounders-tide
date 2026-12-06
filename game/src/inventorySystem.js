export const INVENTORY_ITEMS = {
  compass: {
    id: 'compass',
    name: "Archivist's Compass",
    shortLabel: 'Tide Compass',
    inspectLine:
      'My brass Coastal Guild compass. Its needle trembles toward Oakhaven’s reef—proof the iron shoals pull strong tonight.',
  },
  harbor_key: {
    id: 'harbor_key',
    name: 'Harbor Key',
    shortLabel: 'Harbor Key',
    inspectLine:
      'A salt-bright brass key stamped with Oakhaven’s anchor crest. Fits the Quay’s Mooring Locker once its tide-dial is set.',
  },
  tide_chart: {
    id: 'tide_chart',
    name: 'Oakhaven Tide-Chart',
    shortLabel: 'Tide-Chart',
    inspectLine:
      'A waxed linen harbor chart showing the narrow reef gate outside Oakhaven Point where the schooner Kestrel waits in the fog.',
  },
  salt_prism: {
    id: 'salt_prism',
    name: 'Salt-Glass Prism',
    shortLabel: 'Salt-Glass Prism',
    inspectLine:
      'Tamsin’s spare sea-glass prism, ground in amber and sea-teal facets. Built for the Belfry’s Fresnel Lens Housing.',
  },
  bell_note: {
    id: 'bell_note',
    name: 'Wax-Sealed Bell Note',
    shortLabel: 'Bell Note',
    inspectLine:
      'Addressed in Tamsin’s brisk hand: "Bring this seal to my Foundry—I hold the bronze chime-key for the Belfry escapement."',
  },
  chime_key: {
    id: 'chime_key',
    name: 'Bronze Chime-Key',
    shortLabel: 'Chime-Key',
    inspectLine:
      'A twin-pronged bronze key cast by Tamsin. Unattuned—it must be set to the Tide-Bell’s harmonic ratio on the Acoustic Tuning Bench.',
  },
  resonance_key: {
    id: 'resonance_key',
    name: 'Resonance Key (3:2)',
    shortLabel: 'Resonance Key',
    inspectLine:
      'Attuned to the Perfect Fifth (3:2)! The bronze tines hum warmly in my palm—ready to unlock the Belfry Counterweight Chain.',
  },
};

export function getItemDefinition(itemId) {
  return INVENTORY_ITEMS[itemId] || null;
}

export function renderPaintedItemIcon(canvas, itemId) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle warm vignette halo behind each illustrated relic
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.52, 4, w * 0.5, h * 0.52, 34);
  halo.addColorStop(0, 'rgba(244, 198, 108, 0.28)');
  halo.addColorStop(1, 'rgba(244, 198, 108, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (itemId === 'compass') {
    // Brass compass ring + rose dial
    const cx = w * 0.5;
    const cy = h * 0.54;
    ctx.beginPath();
    ctx.arc(cx, cy - 18, 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#e7b95c';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const brass = ctx.createLinearGradient(cx - 18, cy - 16, cx + 18, cy + 16);
    brass.addColorStop(0, '#f8db8b');
    brass.addColorStop(0.5, '#c88c34');
    brass.addColorStop(1, '#7a4d1a');
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a220c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#f5e8cc';
    ctx.beginPath();
    ctx.arc(cx, cy, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Compass rose cross
    ctx.strokeStyle = '#32485c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 10);
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.stroke();

    // Vermilion north needle
    ctx.fillStyle = '#cf462a';
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 7);
    ctx.lineTo(cx - 2, cy - 2);
    ctx.lineTo(cx + 2, cy + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#22364c';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 7);
    ctx.lineTo(cx - 2, cy - 2);
    ctx.lineTo(cx + 2, cy + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffe59c';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'harbor_key') {
    // Ornate anchor-bow brass key
    ctx.translate(w * 0.5, h * 0.54);
    ctx.rotate(-0.24);
    const keyGrad = ctx.createLinearGradient(-26, -10, 26, 10);
    keyGrad.addColorStop(0, '#ffe499');
    keyGrad.addColorStop(0.55, '#cf9138');
    keyGrad.addColorStop(1, '#84501a');

    ctx.strokeStyle = '#311d0b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 9);
    ctx.moveTo(21, 0);
    ctx.lineTo(21, 11);
    ctx.stroke();

    ctx.strokeStyle = keyGrad;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 9);
    ctx.moveTo(21, 0);
    ctx.lineTo(21, 11);
    ctx.stroke();

    ctx.fillStyle = keyGrad;
    ctx.strokeStyle = '#311d0b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-18, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e1612';
    ctx.beginPath();
    ctx.arc(-18, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Small gleam
    ctx.fillStyle = '#fff5d1';
    ctx.fillRect(-4, -1.6, 12, 1.3);
  } else if (itemId === 'tide_chart') {
    // Rolled waxed coastal chart with vermilion ribbon
    ctx.translate(w * 0.5, h * 0.52);
    ctx.rotate(-0.14);
    const paper = ctx.createLinearGradient(-24, -14, 24, 14);
    paper.addColorStop(0, '#f6e7c5');
    paper.addColorStop(0.6, '#dfc38d');
    paper.addColorStop(1, '#b69058');

    ctx.fillStyle = paper;
    ctx.strokeStyle = '#473018';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-24, -14, 48, 28, 5);
    ctx.fill();
    ctx.stroke();

    // Inked wave lines & reef dots
    ctx.strokeStyle = '#355c6e';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.quadraticCurveTo(-8, -9, 2, -4);
    ctx.quadraticCurveTo(10, 1, 18, -5);
    ctx.moveTo(-16, 6);
    ctx.quadraticCurveTo(-5, 1, 5, 6);
    ctx.stroke();

    // Vermilion tie & compass mark
    ctx.fillStyle = '#c84b2d';
    ctx.fillRect(-3, -14, 6, 28);
    ctx.fillStyle = '#f2c76a';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'salt_prism') {
    // Faceted glowing sea-glass prism
    const cx = w * 0.5;
    const cy = h * 0.53;
    const glow = ctx.createRadialGradient(cx, cy, 3, cx, cy, 24);
    glow.addColorStop(0, 'rgba(130, 232, 224, 0.58)');
    glow.addColorStop(1, 'rgba(130, 232, 224, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();

    // Left facet (cool sea-teal)
    ctx.fillStyle = '#5ebcb7';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 19);
    ctx.lineTo(cx - 19, cy + 12);
    ctx.lineTo(cx - 2, cy + 16);
    ctx.closePath();
    ctx.fill();

    // Right facet (warm amber refraction)
    ctx.fillStyle = '#f0be64';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 19);
    ctx.lineTo(cx + 19, cy + 12);
    ctx.lineTo(cx - 2, cy + 16);
    ctx.closePath();
    ctx.fill();

    // Center crystal highlight
    ctx.fillStyle = 'rgba(255, 252, 236, 0.72)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 17);
    ctx.lineTo(cx - 6, cy + 4);
    ctx.lineTo(cx + 5, cy + 6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#1b353c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 19);
    ctx.lineTo(cx + 19, cy + 12);
    ctx.lineTo(cx - 2, cy + 16);
    ctx.lineTo(cx - 19, cy + 12);
    ctx.closePath();
    ctx.moveTo(cx, cy - 19);
    ctx.lineTo(cx - 2, cy + 16);
    ctx.stroke();
  } else if (itemId === 'bell_note') {
    // Folded cream letter with crimson wax bell seal
    const cx = w * 0.5;
    const cy = h * 0.53;
    ctx.fillStyle = '#f4e6c8';
    ctx.strokeStyle = '#52381c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 22, cy - 14, 44, 28, 3);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#a48252';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 14);
    ctx.lineTo(cx, cy + 2);
    ctx.lineTo(cx + 22, cy - 14);
    ctx.stroke();

    // Crimson wax seal
    ctx.fillStyle = '#be3a2b';
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#701c13';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Tiny gold bell stamp inside seal
    ctx.fillStyle = '#f8d27c';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 2);
    ctx.lineTo(cx + 3.5, cy + 5);
    ctx.lineTo(cx - 3.5, cy + 5);
    ctx.closePath();
    ctx.fill();
  } else if (itemId === 'chime_key' || itemId === 'resonance_key') {
    // Twin-pronged bronze tuning-fork key (glowing golden ripples if attuned!)
    const attuned = itemId === 'resonance_key';
    const cx = w * 0.5;
    const cy = h * 0.53;

    if (attuned) {
      ctx.strokeStyle = 'rgba(255, 224, 128, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 4, 12, -0.9, 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 15, cy - 4, 17, -0.75, 0.75);
      ctx.stroke();
    }

    ctx.translate(cx, cy);
    ctx.rotate(-0.28);
    const bronze = ctx.createLinearGradient(-22, -8, 22, 8);
    bronze.addColorStop(0, attuned ? '#fff0ad' : '#e6b86a');
    bronze.addColorStop(0.5, attuned ? '#e8a238' : '#b77930');
    bronze.addColorStop(1, '#6f4216');

    ctx.strokeStyle = '#2d190a';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(0, 0);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -9, 22, -7);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, 9, 22, 7);
    ctx.stroke();

    ctx.strokeStyle = bronze;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(0, 0);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, -9, 22, -7);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, 9, 22, 7);
    ctx.stroke();

    ctx.fillStyle = attuned ? '#fff5c8' : '#d89a44';
    ctx.beginPath();
    ctx.arc(-22, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
