import { drawBellfounderTamsin, drawHarbormasterOrin, drawMarenVale } from './characterRenderer.js';
import { getPerspectiveScale } from './pathfinding.js';
import { getRoom } from './roomsData.js';

export class PainterlyRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.paperPattern = this.createPaperTextureCanvas();
  }

  createPaperTextureCanvas() {
    const off = document.createElement('canvas');
    off.width = 256;
    off.height = 256;
    const octx = off.getContext('2d');
    let seed = 1337;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    for (let i = 0; i < 2200; i++) {
      const a = 0.018 + rand() * 0.03;
      octx.fillStyle = rand() > 0.5 ? `rgba(255,244,220,${a})` : `rgba(18,16,24,${a})`;
      octx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 2.4, 1 + rand() * 2);
    }
    octx.lineWidth = 1.4;
    for (let i = 0; i < 140; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      octx.strokeStyle = rand() > 0.5 ? 'rgba(255,238,205,0.032)' : 'rgba(12,16,24,0.032)';
      octx.beginPath();
      octx.moveTo(x, y);
      octx.lineTo(x + 12 + rand() * 26, y + (rand() - 0.5) * 6);
      octx.stroke();
    }
    return off;
  }

  fillGradientRect(ctx, x, y, w, h, stops, horizontal = false) {
    const g = horizontal
      ? ctx.createLinearGradient(x, y, x + w, y)
      : ctx.createLinearGradient(x, y, x, y + h);
    for (const [pos, col] of stops) g.addColorStop(pos, col);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  drawGlowOrb(ctx, x, y, innerR, outerR, stops) {
    const g = ctx.createRadialGradient(x, y, innerR, x, y, outerR);
    for (const [pos, col] of stops) g.addColorStop(pos, col);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, outerR, 0, Math.PI * 2);
    ctx.fill();
  }

  drawGouacheStrokes(ctx, strokes) {
    ctx.save();
    ctx.lineCap = 'round';
    for (const [x1, y1, x2, y2, w, col] of strokes) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderScene(state) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (state.roomId === 'quay') this.renderQuayScene(ctx, state, false);
    else if (state.roomId === 'foundry') this.renderFoundryScene(ctx, state);
    else if (state.roomId === 'belfry') this.renderBelfryScene(ctx, state);
    else this.renderQuayScene(ctx, state, true);

    this.renderRoomCharacters(ctx, state);
    this.renderStepParticles(ctx, state);
    this.renderHotspotAffordances(ctx, state);

    ctx.save();
    const pat = ctx.createPattern(this.paperPattern, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    const vig = ctx.createRadialGradient(640, 300, 320, 640, 330, 820);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10,14,22,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);

    if (state.effects.prismFlash > 0.01) {
      ctx.fillStyle = `rgba(255,232,162,${state.effects.prismFlash * 0.42})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    if (state.effects.transitionAlpha > 0.01) {
      ctx.fillStyle = `rgba(11,16,24,${state.effects.transitionAlpha})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    ctx.restore();
  }

  renderQuayScene(ctx, state, isDawn) {
    const t = state.time;

    // 1. Rich luminous gouache coastal sky wash (lifted twilight amber vs radiant golden sunrise)
    this.fillGradientRect(
      ctx,
      0,
      0,
      1280,
      350,
      isDawn
        ? [
            [0, '#2e587c'],
            [0.32, '#7d8a98'],
            [0.58, '#e38d58'],
            [0.82, '#f9c26c'],
            [1, '#ffebb2'],
          ]
        : [
            [0, '#182b47'],
            [0.34, '#274666'],
            [0.64, '#44687a'],
            [0.84, '#9b7b62'],
            [1, '#e8a260'],
          ]
    );

    // Painterly gouache sky brushstrokes & sunlit cloud banks
    this.drawPaintedCloud(ctx, 210, 108, 250, 42, isDawn ? 'rgba(255,214,148,0.56)' : 'rgba(165,186,204,0.28)');
    this.drawPaintedCloud(ctx, 560, 84, 320, 48, isDawn ? 'rgba(246,162,106,0.52)' : 'rgba(112,146,168,0.32)');
    this.drawPaintedCloud(ctx, 975, 118, 270, 40, isDawn ? 'rgba(255,226,162,0.56)' : 'rgba(222,164,112,0.34)');
    this.drawGouacheStrokes(ctx, [
      [80, 194, 340, 186, 16, isDawn ? 'rgba(255,212,138,0.28)' : 'rgba(228,162,102,0.16)'],
      [410, 174, 720, 180, 18, isDawn ? 'rgba(244,154,96,0.24)' : 'rgba(148,184,202,0.14)'],
      [760, 198, 1160, 188, 16, isDawn ? 'rgba(255,232,166,0.28)' : 'rgba(235,168,98,0.2)'],
    ]);

    if (isDawn) {
      this.drawGlowOrb(ctx, 495, 252, 16, 250, [
        [0, 'rgba(255,252,224,0.98)'],
        [0.24, 'rgba(255,212,126,0.72)'],
        [0.62, 'rgba(238,136,72,0.26)'],
        [1, 'rgba(238,136,72,0)'],
      ]);
    } else {
      // Warm dusk afterglow behind headland + crisp crescent moon & stars
      this.drawGlowOrb(ctx, 790, 274, 24, 260, [
        [0, 'rgba(255,196,112,0.44)'],
        [0.5, 'rgba(226,134,74,0.18)'],
        [1, 'rgba(226,134,74,0)'],
      ]);
      ctx.fillStyle = 'rgba(252,245,222,0.82)';
      for (const [sx, sy] of [[126, 62], [284, 48], [412, 74], [656, 56], [894, 52], [1082, 72]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fbf0cb';
      ctx.beginPath();
      ctx.arc(216, 94, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#213a58';
      ctx.beginPath();
      ctx.arc(224, 89, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Layered coastal headlands + harbor village cottages with warm lit windows
    ctx.fillStyle = isDawn ? '#51677d' : '#243a50';
    ctx.beginPath();
    ctx.moveTo(0, 294);
    ctx.quadraticCurveTo(185, 236, 392, 268);
    ctx.quadraticCurveTo(560, 292, 712, 258);
    ctx.quadraticCurveTo(886, 218, 1080, 272);
    ctx.lineTo(1280, 296);
    ctx.lineTo(1280, 326);
    ctx.lineTo(0, 326);
    ctx.closePath();
    ctx.fill();

    // Closer rocky headland holding Oakhaven Point Lighthouse (Focal Point)
    ctx.fillStyle = isDawn ? '#3d4c5b' : '#1b2b3d';
    ctx.beginPath();
    ctx.moveTo(665, 314);
    ctx.quadraticCurveTo(778, 244, 868, 238);
    ctx.quadraticCurveTo(966, 248, 1030, 314);
    ctx.closePath();
    ctx.fill();

    // Distant coastal harbor cottages with glowing amber windows along left headland
    this.drawCoastalCottages(ctx, isDawn);

    // Oakhaven Point Lighthouse + golden acoustic rings in dawn epilogue
    this.drawDistantLighthouse(ctx, 838, 244, t, isDawn);
    if (isDawn) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const r = 34 + i * 36 + ((t * 18) % 24);
        ctx.strokeStyle = `rgba(255, 236, 166, ${0.42 - i * 0.12})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(838, 152, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Shimmering harbor bay water with rich teal-and-amber gouache reflections
    this.fillGradientRect(
      ctx,
      0,
      304,
      1280,
      132,
      isDawn
        ? [
            [0, '#dc9d66'],
            [0.32, '#4f8291'],
            [1, '#264d60'],
          ]
        : [
            [0, '#4f6d7d'],
            [0.42, '#2a4a5e'],
            [1, '#193042'],
          ]
    );

    for (let i = 0; i < 30; i++) {
      const wy = 312 + i * 4.0;
      const sway = Math.sin(t * 1.6 + i * 0.7) * 11;
      const rx = isDawn ? 495 + sway : 835 + sway;
      const rw = (isDawn ? 156 : 78) + (i % 5) * 16;
      ctx.fillStyle = isDawn
        ? `rgba(255,228,144,${0.4 - i * 0.009})`
        : `rgba(255,204,116,${0.34 - i * 0.007})`;
      ctx.fillRect(rx - rw * 0.5, wy, rw, 2.4);
    }

    if (isDawn) {
      this.drawSchoonerKestrel(ctx, 356 + Math.sin(t * 0.6) * 6, 304, t);
    } else {
      this.drawFogBand(ctx, 190 + Math.sin(t * 0.35) * 26, 322, 420, 34, 0.28);
      this.drawFogBand(ctx, 645 - Math.sin(t * 0.28) * 24, 338, 480, 36, 0.24);
    }

    // Moored wooden coastal fishing dory gently bobbing beside pier
    this.drawMooredDory(ctx, 294, 376 + Math.sin(t * 2.2) * 2, isDawn);
    this.drawSeabirds(ctx, t, isDawn);

    // 4. Foreground granite quay wall & perspective sunlit/lantern-lit cobblestone pier
    this.fillGradientRect(
      ctx,
      0,
      406,
      1280,
      214,
      isDawn
        ? [
            [0, '#877a6c'],
            [0.45, '#6a5d52'],
            [1, '#3f3630'],
          ]
        : [
            [0, '#4f5a68'],
            [0.45, '#38424f'],
            [1, '#202833'],
          ]
    );

    // Stone coping & gouache cobble courses
    ctx.fillStyle = isDawn ? '#a69683' : '#677484';
    ctx.fillRect(0, 396, 1280, 14);
    ctx.strokeStyle = isDawn ? 'rgba(58,42,30,0.28)' : 'rgba(14,20,30,0.38)';
    ctx.lineWidth = 1.4;
    for (let x = 20; x < 1280; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, 396);
      ctx.lineTo(x - 10, 410);
      ctx.stroke();
    }
    for (let row = 0; row < 6; row++) {
      const y = 418 + row * 22;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1280, y);
      ctx.stroke();
      for (let x = (row % 2) * 34; x < 1280; x += 76) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 14, y + 22);
        ctx.stroke();
      }
    }

    // Warm wrought-iron quay lantern posts illuminating pier & water
    this.drawHarborLanternPost(ctx, 274, 404, t, isDawn);
    this.drawHarborLanternPost(ctx, 792, 404, t, isDawn);

    // Festive coastal pennant line in dawn epilogue
    if (isDawn) {
      ctx.strokeStyle = '#4e3725';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(274, 294);
      ctx.quadraticCurveTo(532, 330, 792, 294);
      ctx.stroke();
      const colors = ['#d95838', '#f2c15a', '#4a9896', '#f7ebd2'];
      for (let i = 1; i <= 11; i++) {
        const u = i / 12;
        const px = 274 + u * 518;
        const py = 294 + Math.sin(u * Math.PI) * 18;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.moveTo(px - 6, py);
        ctx.lineTo(px + 6, py);
        ctx.lineTo(px, py + 14);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Timber mooring bollards
    for (const bx of [86, 336, 796]) {
      ctx.fillStyle = '#33261f';
      ctx.strokeStyle = '#120d0b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx - 12, 376, 24, 34, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dca24b';
      ctx.fillRect(bx - 14, 374, 28, 6);
    }

    // Key usable hotspots
    this.drawTideGaugeObelisk(ctx, 182, 434, state.rememberedFacts.inspectedTideGauge, isDawn);
    this.drawQuayBrazier(ctx, 438, 432, t, isDawn);
    this.drawMooringLocker(ctx, 706, 444, state.rememberedFacts.openedLocker, isDawn);
    this.drawNoticeBoard(ctx, 908, 426, isDawn);
    this.drawQuayArchway(ctx, 1134, 456, t, isDawn);
  }

  drawCoastalCottages(ctx, isDawn) {
    const houses = [
      [118, 284, 34, 24],
      [158, 278, 42, 30],
      [206, 286, 32, 22],
      [584, 288, 36, 22],
    ];
    for (const [hx, hy, hw, hh] of houses) {
      ctx.fillStyle = isDawn ? '#5c595c' : '#223142';
      ctx.fillRect(hx, hy, hw, hh);
      ctx.fillStyle = isDawn ? '#8d4c3b' : '#3a2b2b';
      ctx.beginPath();
      ctx.moveTo(hx - 4, hy);
      ctx.lineTo(hx + hw * 0.5, hy - 14);
      ctx.lineTo(hx + hw + 4, hy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd67d';
      ctx.fillRect(hx + 7, hy + 7, 5, 6);
      ctx.fillRect(hx + hw - 13, hy + 7, 5, 6);
    }
  }

  drawMooredDory(ctx, x, y, isDawn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = isDawn ? '#8b5136' : '#533529';
    ctx.strokeStyle = '#19120e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-44, -6);
    ctx.lineTo(44, -6);
    ctx.quadraticCurveTo(34, 14, 0, 15);
    ctx.quadraticCurveTo(-34, 14, -44, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#e5b86a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-40, -2);
    ctx.lineTo(40, -2);
    ctx.stroke();
    ctx.restore();
  }

  drawHarborLanternPost(ctx, x, y, t, isDawn) {
    const pulse = 1 + Math.sin(t * 4.1 + x) * 0.04;
    this.drawGlowOrb(ctx, x, y - 108, 6, (isDawn ? 78 : 112) * pulse, [
      [0, 'rgba(255,238,168,0.82)'],
      [0.36, 'rgba(244,176,78,0.32)'],
      [1, 'rgba(244,176,78,0)'],
    ]);
    // Warm pool on cobblestones below post
    this.drawGlowOrb(ctx, x, y + 36, 8, 95, [
      [0, isDawn ? 'rgba(255,212,126,0.22)' : 'rgba(255,196,102,0.28)'],
      [1, 'rgba(255,196,102,0)'],
    ]);
    ctx.strokeStyle = '#1b2028';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 116);
    ctx.stroke();
    ctx.fillStyle = '#fff2be';
    ctx.strokeStyle = '#332412';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x - 7, y - 118, 14, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#252c36';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 118);
    ctx.lineTo(x, y - 128);
    ctx.lineTo(x + 10, y - 118);
    ctx.closePath();
    ctx.fill();
  }

  drawDistantLighthouse(ctx, x, y, t, isDawn) {
    const sweep = Math.sin(t * 0.7) * 0.12;
    ctx.save();
    ctx.translate(x, y - 94);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -520, -34);
    beam.addColorStop(0, isDawn ? 'rgba(255,246,192,0.82)' : 'rgba(255,230,148,0.52)');
    beam.addColorStop(0.55, isDawn ? 'rgba(255,218,132,0.26)' : 'rgba(242,196,112,0.14)');
    beam.addColorStop(1, 'rgba(255,214,128,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(-520, -82);
    ctx.lineTo(-520, 48);
    ctx.lineTo(0, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const tower = ctx.createLinearGradient(x - 22, y - 108, x + 22, y);
    tower.addColorStop(0, isDawn ? '#f7e6c8' : '#a8b2ba');
    tower.addColorStop(0.65, isDawn ? '#c5a682' : '#586776');
    tower.addColorStop(1, '#293440');
    ctx.fillStyle = tower;
    ctx.strokeStyle = '#151d26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 21, y + 6);
    ctx.lineTo(x - 13, y - 84);
    ctx.lineTo(x + 13, y - 84);
    ctx.lineTo(x + 22, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDawn ? '#d65a3a' : '#a54430';
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 34);
    ctx.lineTo(x - 15, y - 56);
    ctx.lineTo(x + 15, y - 56);
    ctx.lineTo(x + 17, y - 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#25313e';
    ctx.fillRect(x - 17, y - 86, 34, 5);
    ctx.fillStyle = '#fff5c8';
    ctx.fillRect(x - 11, y - 104, 22, 18);
    ctx.fillStyle = '#24313d';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 104);
    ctx.quadraticCurveTo(x, y - 122, x + 15, y - 104);
    ctx.closePath();
    ctx.fill();
  }

  drawSchoonerKestrel(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2.1) * 2.5);
    ctx.fillStyle = '#332620';
    ctx.strokeStyle = '#120d0b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-78, -8);
    ctx.lineTo(76, -10);
    ctx.lineTo(56, 14);
    ctx.lineTo(-58, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f0b85a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-70, -2);
    ctx.lineTo(68, -3);
    ctx.stroke();

    ctx.strokeStyle = '#402c1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.lineTo(-18, -108);
    ctx.moveTo(22, -10);
    ctx.lineTo(22, -94);
    ctx.stroke();

    const sail = ctx.createLinearGradient(-40, -104, 46, -22);
    sail.addColorStop(0, '#fff9e6');
    sail.addColorStop(1, '#ebc182');
    ctx.fillStyle = sail;
    ctx.strokeStyle = '#6c5033';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, -100);
    ctx.quadraticCurveTo(10, -64, 14, -22);
    ctx.lineTo(-16, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(24, -86);
    ctx.quadraticCurveTo(56, -52, 64, -18);
    ctx.lineTo(24, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#dd5636';
    ctx.beginPath();
    ctx.moveTo(-18, -108);
    ctx.lineTo(-44, -102);
    ctx.lineTo(-18, -96);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawTideGaugeObelisk(ctx, x, y, inspected, isDawn) {
    const stone = ctx.createLinearGradient(x - 32, y - 180, x + 34, y);
    stone.addColorStop(0, isDawn ? '#bcb0a2' : '#85929e');
    stone.addColorStop(0.6, isDawn ? '#85786b' : '#53606e');
    stone.addColorStop(1, '#2f3742');
    ctx.fillStyle = stone;
    ctx.strokeStyle = '#151b22';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 4);
    ctx.lineTo(x - 24, y - 150);
    ctx.lineTo(x, y - 184);
    ctx.lineTo(x + 24, y - 150);
    ctx.lineTo(x + 34, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDawn ? '#786c60' : '#3d4753';
    ctx.fillRect(x - 42, y - 10, 84, 18);
    ctx.strokeRect(x - 42, y - 10, 84, 18);

    for (let i = 0; i < 7; i++) {
      const ny = y - 34 - i * 17;
      const isTop = i === 6;
      ctx.fillStyle = isTop ? '#ffe28a' : '#cc9444';
      ctx.fillRect(x - (isTop ? 16 : 11), ny, isTop ? 32 : 22, isTop ? 4.8 : 2.8);
    }
    ctx.fillStyle = inspected ? '#fff5c2' : '#f7ca6e';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('VII', x, y - 146);
  }

  drawQuayBrazier(ctx, x, y, t, isDawn) {
    const flicker = Math.sin(t * 7.5) * 6;
    this.drawGlowOrb(ctx, x, y - 28, 8, isDawn ? 136 : 220, [
      [0, 'rgba(255,218,128,0.82)'],
      [0.38, 'rgba(240,128,48,0.34)'],
      [1, 'rgba(240,128,48,0)'],
    ]);
    ctx.strokeStyle = '#1b1d22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 2);
    ctx.lineTo(x - 8, y - 30);
    ctx.moveTo(x + 16, y + 2);
    ctx.lineTo(x + 8, y - 30);
    ctx.moveTo(x, y + 4);
    ctx.lineTo(x, y - 28);
    ctx.stroke();

    ctx.fillStyle = '#282528';
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 42);
    ctx.lineTo(x + 22, y - 42);
    ctx.lineTo(x + 14, y - 26);
    ctx.lineTo(x - 14, y - 26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ef7130';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 42);
    ctx.quadraticCurveTo(x - 6, y - 72 - flicker * 0.4, x, y - 56);
    ctx.quadraticCurveTo(x + 8, y - 78 + flicker * 0.4, x + 15, y - 42);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffeb99';
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 42);
    ctx.quadraticCurveTo(x, y - 65 + flicker * 0.3, x + 9, y - 42);
    ctx.closePath();
    ctx.fill();
  }

  drawMooringLocker(ctx, x, y, opened, isDawn) {
    ctx.fillStyle = 'rgba(8,12,18,0.44)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 56, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createLinearGradient(x - 52, y - 66, x + 52, y);
    body.addColorStop(0, isDawn ? '#578086' : '#3d6973');
    body.addColorStop(1, '#203740');
    ctx.fillStyle = body;
    ctx.strokeStyle = '#11181e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 64, 104, 68, 6);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    if (opened) {
      ctx.translate(x - 50, y - 64);
      ctx.rotate(-0.35);
      ctx.translate(-(x - 50), -(y - 64));
    }
    ctx.fillStyle = isDawn ? '#6d959b' : '#4a7a85';
    ctx.beginPath();
    ctx.roundRect(x - 55, y - 78, 110, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#dfa347';
    ctx.fillRect(x - 36, y - 64, 10, 68);
    ctx.fillRect(x + 26, y - 64, 10, 68);
    ctx.fillStyle = '#fad075';
    ctx.strokeStyle = '#3b240c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y - 38, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#201812';
    ctx.beginPath();
    ctx.arc(x, y - 38, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawNoticeBoard(ctx, x, y, isDawn) {
    ctx.fillStyle = '#473022';
    ctx.strokeStyle = '#17100c';
    ctx.lineWidth = 2;
    ctx.fillRect(x - 46, y - 146, 11, 152);
    ctx.strokeRect(x - 46, y - 146, 11, 152);
    ctx.fillRect(x + 35, y - 146, 11, 152);
    ctx.strokeRect(x + 35, y - 146, 11, 152);

    ctx.fillStyle = '#603f2c';
    ctx.beginPath();
    ctx.moveTo(x - 62, y - 140);
    ctx.lineTo(x, y - 166);
    ctx.lineTo(x + 62, y - 140);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDawn ? '#78553d' : '#5d412f';
    ctx.fillRect(x - 48, y - 138, 96, 86);
    ctx.strokeRect(x - 48, y - 138, 96, 86);

    ctx.fillStyle = '#faf0d7';
    ctx.fillRect(x - 38, y - 128, 36, 44);
    ctx.fillStyle = '#efe0be';
    ctx.fillRect(x + 4, y - 122, 34, 38);
    ctx.fillStyle = '#2b3440';
    ctx.fillRect(x - 32, y - 118, 24, 3);
    ctx.fillRect(x - 32, y - 110, 20, 2.5);
    ctx.fillRect(x + 10, y - 112, 22, 3);
    ctx.fillStyle = '#d1482f';
    ctx.beginPath();
    ctx.arc(x - 20, y - 125, 3.2, 0, Math.PI * 2);
    ctx.arc(x + 21, y - 119, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawQuayArchway(ctx, x, y, t, isDawn) {
    ctx.fillStyle = isDawn ? '#7d746d' : '#404c5a';
    ctx.strokeStyle = '#141a22';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 102, y + 12);
    ctx.lineTo(x - 102, y - 234);
    ctx.quadraticCurveTo(x, y - 284, x + 136, y - 252);
    ctx.lineTo(x + 148, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const archGlow = ctx.createRadialGradient(x + 12, y - 104, 16, x + 12, y - 96, 138);
    archGlow.addColorStop(0, '#ffecb5');
    archGlow.addColorStop(0.55, '#dd7a38');
    archGlow.addColorStop(1, '#3b1e16');
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.moveTo(x - 62, y + 6);
    ctx.lineTo(x - 62, y - 146);
    ctx.arc(x + 8, y - 146, 70, Math.PI, 0);
    ctx.lineTo(x + 78, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,222,168,0.34)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x + 8, y - 146, 78, Math.PI, 0);
    ctx.stroke();

    const sway = Math.sin(t * 1.4) * 0.05;
    ctx.save();
    ctx.translate(x - 74, y - 208);
    ctx.rotate(sway);
    ctx.strokeStyle = '#181c22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-26, 0);
    ctx.stroke();
    ctx.fillStyle = '#e6aa4d';
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(-8, 28);
    ctx.lineTo(-28, 28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  renderFoundryScene(ctx, state) {
    const t = state.time;

    // 1. Radiant warm amber-terracotta timber & kiln-brick hall
    this.fillGradientRect(ctx, 0, 0, 1280, 445, [
      [0, '#33221d'],
      [0.45, '#593525'],
      [1, '#3c241b'],
    ]);

    // Warm painterly brick courses
    ctx.fillStyle = 'rgba(182, 92, 48, 0.24)';
    for (let row = 0; row < 12; row++) {
      for (let col = 0; col < 18; col++) {
        if ((row + col) % 3 === 0) {
          ctx.fillRect(col * 74 + (row % 2) * 30, 56 + row * 30, 62, 22);
        }
      }
    }

    // Tall twilight-blue clerestory arched windows with cool diagonal shafts
    for (const wx of [290, 880]) {
      const win = ctx.createLinearGradient(wx, 64, wx, 226);
      win.addColorStop(0, '#2a567d');
      win.addColorStop(0.58, '#5a94ab');
      win.addColorStop(1, '#a9bbc0');
      ctx.fillStyle = win;
      ctx.beginPath();
      ctx.moveTo(wx - 60, 228);
      ctx.lineTo(wx - 60, 124);
      ctx.arc(wx, 124, 60, Math.PI, 0);
      ctx.lineTo(wx + 60, 228);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#241714';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx, 64);
      ctx.lineTo(wx, 228);
      ctx.moveTo(wx - 60, 150);
      ctx.lineTo(wx + 60, 150);
      ctx.stroke();

      const shaft = ctx.createLinearGradient(wx, 120, wx + 65, 425);
      shaft.addColorStop(0, 'rgba(162,216,236,0.22)');
      shaft.addColorStop(1, 'rgba(162,216,236,0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(wx - 54, 228);
      ctx.lineTo(wx + 54, 228);
      ctx.lineTo(wx + 138, 434);
      ctx.lineTo(wx - 8, 434);
      ctx.closePath();
      ctx.fill();
    }

    // Timber beams & wall-mounted brass foundry sconces
    ctx.fillStyle = '#2a1a15';
    ctx.fillRect(0, 44, 1280, 22);
    for (const bx of [190, 445, 765, 1020]) {
      ctx.fillRect(bx - 12, 44, 24, 396);
      this.drawGlowOrb(ctx, bx, 178, 4, 58, [
        [0, 'rgba(255,228,150,0.68)'],
        [0.45, 'rgba(240,152,62,0.22)'],
        [1, 'rgba(240,152,62,0)'],
      ]);
      ctx.fillStyle = '#2a1a15';
    }

    // Roaring golden furnace hearth behind the suspended bronze bell
    const pulse = 1 + Math.sin(t * 4.2) * 0.05;
    this.drawGlowOrb(ctx, 618, 316, 22, 340 * pulse, [
      [0, 'rgba(255,244,178,0.96)'],
      [0.3, 'rgba(248,144,54,0.64)'],
      [0.68, 'rgba(182,74,28,0.24)'],
      [1, 'rgba(182,74,28,0)'],
    ]);

    ctx.fillStyle = '#3a221b';
    ctx.strokeStyle = '#150c0a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(524, 424);
    ctx.lineTo(524, 312);
    ctx.arc(618, 312, 94, Math.PI, 0);
    ctx.lineTo(712, 424);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const coals = ctx.createLinearGradient(540, 326, 696, 420);
    coals.addColorStop(0, '#fff2b2');
    coals.addColorStop(0.55, '#f28636');
    coals.addColorStop(1, '#9e3319');
    ctx.fillStyle = coals;
    ctx.beginPath();
    ctx.moveTo(546, 420);
    ctx.lineTo(546, 336);
    ctx.arc(618, 336, 72, Math.PI, 0);
    ctx.lineTo(690, 420);
    ctx.closePath();
    ctx.fill();

    // Workshop timber-and-stone floor lit warmly by hearth
    this.fillGradientRect(ctx, 0, 416, 1280, 204, [
      [0, '#624232'],
      [0.5, '#462e23'],
      [1, '#261813'],
    ]);
    this.drawGlowOrb(ctx, 618, 456, 20, 290, [
      [0, 'rgba(255,196,94,0.48)'],
      [1, 'rgba(255,196,94,0)'],
    ]);

    // Focal bronze bell, door, lectern, tuning bench, spiral stairs
    this.drawSuspendedBronzeBell(ctx, 618, 286, t);

    ctx.fillStyle = '#253d56';
    ctx.strokeStyle = '#211410';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(56, 434);
    ctx.lineTo(56, 268);
    ctx.arc(108, 268, 52, Math.PI, 0);
    ctx.lineTo(160, 434);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    this.drawBlueprintLectern(ctx, 290, 434, state.rememberedFacts.readBlueprint);
    this.drawTuningBench(ctx, 918, 438, state.rememberedFacts.attunedKey, t);
    this.drawSpiralStairs(ctx, 1126, 448);

    for (let i = 0; i < 20; i++) {
      const ex = 544 + ((i * 37) % 150) + Math.sin(t * 2 + i) * 14;
      const ey = 412 - ((t * 42 + i * 26) % 290);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,234,148,0.88)' : 'rgba(252,134,58,0.78)';
      ctx.beginPath();
      ctx.arc(ex, ey, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawSuspendedBronzeBell(ctx, x, y, t) {
    const sway = Math.sin(t * 1.1) * 0.025;
    ctx.save();
    ctx.translate(x, 66);
    ctx.rotate(sway);

    ctx.strokeStyle = '#1f1c1d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 108);
    ctx.stroke();

    ctx.fillStyle = '#5c3823';
    ctx.strokeStyle = '#190f0a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-64, 92, 128, 24, 5);
    ctx.fill();
    ctx.stroke();

    const bellGrad = ctx.createLinearGradient(-78, 116, 78, 256);
    bellGrad.addColorStop(0, '#ffe89c');
    bellGrad.addColorStop(0.28, '#dd9a44');
    bellGrad.addColorStop(0.68, '#8d5624');
    bellGrad.addColorStop(1, '#462a16');
    ctx.fillStyle = bellGrad;
    ctx.strokeStyle = '#1c1008';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-38, 116);
    ctx.quadraticCurveTo(-50, 198, -88, 256);
    ctx.quadraticCurveTo(0, 276, 88, 256);
    ctx.quadraticCurveTo(50, 198, 38, 116);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-56, 212);
    ctx.quadraticCurveTo(0, 224, 56, 212);
    ctx.stroke();
    ctx.fillStyle = '#fff0b8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OAKHAVEN · 1894', 0, 196);
    ctx.fillStyle = '#332012';
    ctx.beginPath();
    ctx.arc(0, 268, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBlueprintLectern(ctx, x, y, read) {
    this.drawGlowOrb(ctx, x, y - 110, 8, 92, [
      [0, 'rgba(255,228,158,0.44)'],
      [1, 'rgba(255,228,158,0)'],
    ]);
    ctx.fillStyle = '#5c3a25';
    ctx.strokeStyle = '#190f0a';
    ctx.lineWidth = 2;
    ctx.fillRect(x - 10, y - 92, 20, 96);
    ctx.strokeRect(x - 10, y - 92, 20, 96);
    ctx.fillRect(x - 36, y - 6, 72, 12);
    ctx.strokeRect(x - 36, y - 6, 72, 12);

    ctx.fillStyle = '#6d452b';
    ctx.beginPath();
    ctx.moveTo(x - 62, y - 82);
    ctx.lineTo(x + 58, y - 96);
    ctx.lineTo(x + 64, y - 134);
    ctx.lineTo(x - 56, y - 122);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = read ? '#fff8e2' : '#f6e7c6';
    ctx.beginPath();
    ctx.moveTo(x - 48, y - 88);
    ctx.lineTo(x + 48, y - 100);
    ctx.lineTo(x + 52, y - 128);
    ctx.lineTo(x - 44, y - 118);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#2d4c63';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x - 6, y - 108, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#a83c23';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('3:2', x + 26, y - 106);
  }

  drawTuningBench(ctx, x, y, attuned, t) {
    this.drawGlowOrb(ctx, x, y - 88, 6, 102, [
      [0, 'rgba(255,222,132,0.44)'],
      [1, 'rgba(255,222,132,0)'],
    ]);
    ctx.fillStyle = '#5a3824';
    ctx.strokeStyle = '#180f0a';
    ctx.lineWidth = 2.2;
    ctx.fillRect(x - 84, y - 66, 168, 16);
    ctx.strokeRect(x - 84, y - 66, 168, 16);
    ctx.fillRect(x - 74, y - 50, 14, 54);
    ctx.fillRect(x + 60, y - 50, 14, 54);

    const heights = [40, 54, 34];
    const xs = [-44, 0, 44];
    for (let i = 0; i < 3; i++) {
      const cx = x + xs[i];
      const h = heights[i];
      const grad = ctx.createLinearGradient(cx - 9, y - 66 - h, cx + 9, y - 66);
      grad.addColorStop(0, '#fff4b8');
      grad.addColorStop(1, '#b57228');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - 10, y - 66 - h, 20, h);
      ctx.strokeRect(cx - 10, y - 66 - h, 20, h);

      if (i === 1) {
        const ring = 14 + Math.sin(t * 4.5) * 4;
        ctx.strokeStyle = attuned ? 'rgba(255,238,158,0.88)' : 'rgba(255,212,126,0.48)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, y - 66 - h * 0.6, ring, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#e5ab4b';
    ctx.fillRect(x - 36, y - 61, 72, 7);
  }

  drawSpiralStairs(ctx, x, y) {
    ctx.fillStyle = '#1e2128';
    ctx.fillRect(x - 7, 134, 14, y - 126);
    for (let i = 0; i < 9; i++) {
      const sy = y - 16 - i * 31;
      const dir = i % 2 === 0 ? -1 : 1;
      ctx.fillStyle = i % 2 === 0 ? '#494e5a' : '#353944';
      ctx.strokeStyle = '#111318';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(dir < 0 ? x - 64 : x - 8, sy, 72, 11, 3);
      ctx.fill();
      ctx.stroke();
    }
    this.drawGlowOrb(ctx, x, 150, 10, 96, [
      [0, 'rgba(176,232,238,0.58)'],
      [1, 'rgba(176,232,238,0)'],
    ]);
  }

  renderBelfryScene(ctx, state) {
    const t = state.time;
    const f = state.rememberedFacts;

    // 1. Luminous moonlit coastal sky over Oakhaven Bay
    this.fillGradientRect(ctx, 0, 0, 1280, 428, [
      [0, '#132740'],
      [0.42, '#274d6e'],
      [0.78, '#467a8c'],
      [1, '#7ea2a4'],
    ]);

    this.drawPaintedCloud(ctx, 260, 114, 240, 38, 'rgba(182,216,226,0.26)');
    this.drawPaintedCloud(ctx, 680, 96, 280, 42, 'rgba(202,232,236,0.28)');

    // Full harvest-silver coastal moon & bright halo
    this.drawGlowOrb(ctx, 848, 126, 18, 220, [
      [0, 'rgba(255,252,232,0.98)'],
      [0.26, 'rgba(198,236,240,0.56)'],
      [1, 'rgba(130,192,212,0)'],
    ]);
    ctx.fillStyle = '#fffbe8';
    ctx.beginPath();
    ctx.arc(848, 126, 32, 0, Math.PI * 2);
    ctx.fill();

    // Distant headland & shimmering moonlit sea + waiting Kestrel mast-lantern
    ctx.fillStyle = '#1d364b';
    ctx.fillRect(0, 316, 1280, 116);
    for (let i = 0; i < 18; i++) {
      const sy = 322 + i * 5.1;
      ctx.fillStyle = `rgba(218,244,244,${0.34 - i * 0.014})`;
      ctx.fillRect(794 + Math.sin(t + i) * 9, sy, 110 - i * 3, 2.3);
    }

    const blink = 0.72 + 0.28 * Math.sin(t * 3.8);
    this.drawGlowOrb(ctx, 1068, 336, 2, 18, [
      [0, `rgba(255,222,126,${blink})`],
      [1, 'rgba(255,222,126,0)'],
    ]);

    // Dramatic diagonal silver-teal moonlight beams across the chamber
    const moonBeam = ctx.createLinearGradient(848, 126, 470, 500);
    moonBeam.addColorStop(0, 'rgba(214,244,246,0.24)');
    moonBeam.addColorStop(1, 'rgba(214,244,246,0)');
    ctx.fillStyle = moonBeam;
    ctx.beginPath();
    ctx.moveTo(770, 126);
    ctx.lineTo(930, 126);
    ctx.lineTo(620, 510);
    ctx.lineTo(310, 510);
    ctx.closePath();
    ctx.fill();

    // 2. Vaulted stone belfry pillars & low parapet
    ctx.fillStyle = '#314252';
    ctx.strokeStyle = '#141c24';
    ctx.lineWidth = 3;
    ctx.fillRect(0, 0, 82, 440);
    ctx.fillRect(1198, 0, 82, 440);
    ctx.fillRect(0, 0, 1280, 66);
    for (const px of [276, 610, 964]) {
      ctx.fillRect(px - 18, 56, 36, 368);
      ctx.strokeRect(px - 18, 56, 36, 368);
    }
    ctx.fillStyle = '#415568';
    ctx.fillRect(0, 368, 1280, 62);
    ctx.strokeRect(0, 368, 1280, 62);

    // 3. Moonlit flagstone floor
    this.fillGradientRect(ctx, 0, 420, 1280, 200, [
      [0, '#546678'],
      [0.5, '#394857'],
      [1, '#202b36'],
    ]);

    // 4. Spiral descent hatch
    ctx.fillStyle = '#202833';
    ctx.strokeStyle = '#dfa348';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(74, 344, 108, 92, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#687686';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(84, 362 + i * 18);
      ctx.lineTo(172, 362 + i * 18);
      ctx.stroke();
    }

    // Focal Fresnel Lens, Great Tide-Bell, Counterweight Chain & Weather Vane
    this.drawFresnelHousing(ctx, 470, 286, f.lensRestored, t);
    this.drawBelfryTideBell(ctx, 725, 258, f.chainReleased, t);
    this.drawCounterweightChain(ctx, 900, 312, f.chainReleased);
    this.drawWeatherVane(ctx, 1086, 300, t);
  }

  drawFresnelHousing(ctx, x, y, restored, t) {
    // Always cast a luminous sea-glass optical aura (dramatically warmer when restored)
    this.drawGlowOrb(ctx, x, y - 16, 12, restored ? 300 : 175, restored
      ? [
          [0, 'rgba(255,248,204,0.96)'],
          [0.34, 'rgba(248,202,102,0.52)'],
          [0.7, 'rgba(110,214,206,0.2)'],
          [1, 'rgba(110,214,206,0)'],
        ]
      : [
          [0, 'rgba(134,234,228,0.54)'],
          [0.45, 'rgba(84,174,186,0.22)'],
          [1, 'rgba(84,174,186,0)'],
        ]);

    ctx.fillStyle = '#2d3946';
    ctx.strokeStyle = '#10151c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 62, y + 132);
    ctx.lineTo(x - 42, y + 66);
    ctx.lineTo(x + 42, y + 66);
    ctx.lineTo(x + 62, y + 132);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const glass = ctx.createRadialGradient(x, y - 18, 10, x, y - 18, 92);
    if (restored) {
      glass.addColorStop(0, '#fffde6');
      glass.addColorStop(0.45, '#f8cc6e');
      glass.addColorStop(0.8, '#66c9c2');
      glass.addColorStop(1, '#2d5c68');
    } else {
      glass.addColorStop(0, '#78c9cc');
      glass.addColorStop(0.55, '#3b6d7c');
      glass.addColorStop(1, '#1d3746');
    }
    ctx.fillStyle = glass;
    ctx.strokeStyle = '#e0a548';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(x, y - 16, 78, 86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = restored ? '#ffea9e' : '#c69344';
    ctx.lineWidth = 2.2;
    for (const r of [24, 46, 66]) {
      ctx.beginPath();
      ctx.ellipse(x, y - 16, r, r * 1.08, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!restored) {
      ctx.fillStyle = '#13222e';
      ctx.strokeStyle = '#92f0e8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y - 44);
      ctx.lineTo(x + 24, y - 4);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x - 24, y - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      const shimmer = 0.86 + 0.14 * Math.sin(t * 4);
      ctx.fillStyle = `rgba(255,250,214,${shimmer})`;
      ctx.beginPath();
      ctx.moveTo(x, y - 44);
      ctx.lineTo(x + 24, y - 4);
      ctx.lineTo(x, y + 10);
      ctx.lineTo(x - 24, y - 4);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawBelfryTideBell(ctx, x, y, unlocked, t) {
    const sway = unlocked ? Math.sin(t * 2.2) * 0.04 : 0;
    ctx.save();
    ctx.translate(x, 68);
    ctx.rotate(sway);
    ctx.fillStyle = '#4a2e1f';
    ctx.fillRect(-74, 26, 148, 20);

    const bell = ctx.createLinearGradient(-74, 48, 74, 200);
    bell.addColorStop(0, '#e5b662');
    bell.addColorStop(0.4, '#9b8356');
    bell.addColorStop(0.75, '#54807b');
    bell.addColorStop(1, '#2b4346');
    ctx.fillStyle = bell;
    ctx.strokeStyle = '#12191e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-36, 48);
    ctx.quadraticCurveTo(-50, 134, -84, 196);
    ctx.quadraticCurveTo(0, 216, 84, 196);
    ctx.quadraticCurveTo(50, 134, 36, 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2c164';
    ctx.beginPath();
    ctx.arc(0, 204, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e6c58b';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 214);
    ctx.quadraticCurveTo(10, 268, 4, 326);
    ctx.stroke();
    ctx.restore();
  }

  drawCounterweightChain(ctx, x, y, released) {
    ctx.strokeStyle = '#1e252e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 70);
    ctx.lineTo(x, y + 106);
    ctx.stroke();
    for (let cy = 92; cy < y + 100; cy += 18) {
      ctx.strokeStyle = '#8b99a6';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x, cy, 5, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = released ? '#58a38c' : '#dfa044';
    ctx.strokeStyle = '#18130e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y - 10, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = released ? '#e7f8da' : '#1b1410';
    ctx.fillRect(x - 4, y - 20, 8, 20);
    const wy = released ? y + 86 : y + 48;
    ctx.fillStyle = '#3f4b58';
    ctx.strokeStyle = '#10151b';
    ctx.fillRect(x - 20, wy, 40, 44);
    ctx.strokeRect(x - 20, wy, 40, 44);
  }

  drawWeatherVane(ctx, x, y, t) {
    ctx.strokeStyle = '#1b2430';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x, y + 72);
    ctx.lineTo(x, y - 82);
    ctx.moveTo(x - 36, y - 34);
    ctx.lineTo(x + 36, y - 34);
    ctx.stroke();

    const tilt = Math.sin(t * 1.8) * 0.08;
    ctx.save();
    ctx.translate(x, y - 74);
    ctx.rotate(tilt);
    ctx.fillStyle = '#f4c86a';
    ctx.strokeStyle = '#2d1c0c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-36, 2);
    ctx.quadraticCurveTo(-8, -14, 34, -4);
    ctx.lineTo(14, 10);
    ctx.quadraticCurveTo(-8, 6, -36, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  renderRoomCharacters(ctx, state) {
    const list = [];
    const pScale = getPerspectiveScale(state.roomId, state.player.y);
    const rim = state.roomId === 'foundry' ? '#ffbe5e' : state.roomId === 'belfry' ? '#9cf0ea' : '#ffe194';
    list.push({
      y: state.player.y,
      draw: () =>
        drawMarenVale(
          ctx,
          state.player.x,
          state.player.y,
          pScale,
          state.player.facing,
          state.player.walkPhase,
          state.player.walking,
          state.time,
          rim
        ),
    });

    if (state.roomId === 'quay') {
      list.push({ y: 462, draw: () => drawHarbormasterOrin(ctx, 518, 462, getPerspectiveScale('quay', 462), -1, state.time) });
    } else if (state.roomId === 'foundry') {
      list.push({ y: 462, draw: () => drawBellfounderTamsin(ctx, 752, 462, getPerspectiveScale('foundry', 462), -1, state.time) });
    } else if (state.roomId === 'epilogue') {
      list.push({ y: 462, draw: () => drawHarbormasterOrin(ctx, 610, 462, getPerspectiveScale('epilogue', 462), -1, state.time) });
      list.push({ y: 464, draw: () => drawBellfounderTamsin(ctx, 728, 464, getPerspectiveScale('epilogue', 464), -1, state.time) });
    }

    list.sort((a, b) => a.y - b.y);
    for (const item of list) item.draw();
  }

  renderStepParticles(ctx, state) {
    for (const p of state.effects.stepParticles) {
      const a = Math.max(0, p.life / p.maxLife) * 0.45;
      ctx.fillStyle = `rgba(226,216,198,${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 + (1 - p.life / p.maxLife) * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderHotspotAffordances(ctx, state) {
    const room = getRoom(state.roomId);
    const pulse = 0.68 + 0.32 * Math.sin(state.time * 3.1);

    for (const h of room.hotspots) {
      const isHovered = state.hoveredHotspotId === h.id;
      if (!isHovered && !state.showHotspotHints && h.kind === 'npc') continue;

      const mx = h.marker.x;
      const my = h.marker.y;

      if (isHovered || state.showHotspotHints) {
        ctx.save();
        ctx.strokeStyle = isHovered ? 'rgba(255,232,144,0.92)' : `rgba(248,204,112,${0.48 * pulse})`;
        ctx.lineWidth = isHovered ? 2.6 : 1.6;
        ctx.setLineDash(isHovered ? [] : [6, 5]);
        ctx.beginPath();
        ctx.roundRect(h.box.x + 3, h.box.y + 3, h.box.w - 6, h.box.h - 6, 8);
        ctx.stroke();
        ctx.restore();
      }

      this.drawGlowOrb(ctx, mx, my, 2, isHovered ? 20 : 14, [
        [0, isHovered ? 'rgba(255,238,156,0.95)' : `rgba(248,202,106,${0.68 * pulse})`],
        [1, 'rgba(248,202,106,0)'],
      ]);

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = isHovered ? '#fff6cb' : '#f5c462';
      ctx.strokeStyle = '#24180d';
      ctx.lineWidth = 1.6;
      const s = isHovered ? 6 : 4.6;
      ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.restore();

      if (state.showHotspotHints && !isHovered) {
        ctx.save();
        ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
        const label = h.name.replace(/\s*→.*$/, '');
        const tw = ctx.measureText(label).width + 18;
        const tx = Math.max(12, Math.min(1268 - tw, mx - tw / 2));
        const ty = Math.max(56, my - 30);
        ctx.fillStyle = 'rgba(15,22,34,0.9)';
        ctx.strokeStyle = 'rgba(242,196,104,0.82)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, 23, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff3d6';
        ctx.textAlign = 'center';
        ctx.fillText(label, tx + tw / 2, ty + 16);
        ctx.restore();
      }
    }
  }

  drawPaintedCloud(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(x - w * 0.24, y + 6, w * 0.34, h * 0.42, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.28, y + 5, w * 0.36, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFogBand(ctx, x, y, w, h, alpha) {
    const g = ctx.createRadialGradient(x, y, 12, x, y, w * 0.5);
    g.addColorStop(0, `rgba(202,220,226,${alpha})`);
    g.addColorStop(1, 'rgba(202,220,226,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSeabirds(ctx, t, isDawn) {
    ctx.strokeStyle = isDawn ? '#3d332d' : '#14202e';
    ctx.lineWidth = 2;
    for (const [x, y, s, p] of [[310, 122, 1, 0], [356, 138, 0.78, 1.4], [642, 108, 0.85, 2.3]]) {
      const bx = x + Math.sin(t * 0.5 + p) * 18;
      const by = y + Math.cos(t * 0.7 + p) * 6;
      const flap = Math.sin(t * 4.2 + p) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 12 * s, by - flap);
      ctx.quadraticCurveTo(bx - 5 * s, by - 7 * s, bx, by);
      ctx.quadraticCurveTo(bx + 5 * s, by - 7 * s, bx + 12 * s, by - flap);
      ctx.stroke();
    }
  }
}
