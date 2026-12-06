export function drawContactShadow(ctx, x, y, scale, radiusX = 34) {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 2, x, y, radiusX * scale);
  grad.addColorStop(0, 'rgba(8, 12, 18, 0.52)');
  grad.addColorStop(0.65, 'rgba(8, 12, 18, 0.22)');
  grad.addColorStop(1, 'rgba(8, 12, 18, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(x, y + 2 * scale, radiusX * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMarenVale(ctx, x, y, scale, facing, walkPhase, walking, time, rimColor = '#ffcf76') {
  drawContactShadow(ctx, x, y, scale, 34);

  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 4.5 : Math.sin(time * 2.1) * 1.4;
  const stride = walking ? Math.sin(walkPhase) * 13 : 0;
  const armSwing = walking ? Math.sin(walkPhase + Math.PI) * 7 : Math.sin(time * 1.8) * 1.5;

  ctx.save();
  ctx.translate(x, y - bob * scale);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Lantern warm volumetric halo
  const lx = 26 + armSwing * 0.4;
  const ly = -50 + Math.sin(time * 3.2) * 1.2;
  const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 78);
  glow.addColorStop(0, 'rgba(255, 224, 134, 0.56)');
  glow.addColorStop(0.42, 'rgba(238, 162, 62, 0.18)');
  glow.addColorStop(1, 'rgba(238, 162, 62, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 78, 0, Math.PI * 2);
  ctx.fill();

  // Boots & stride legs
  ctx.strokeStyle = '#1b1715';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-9 - stride * 0.7, -3);
  ctx.moveTo(6, -34);
  ctx.lineTo(10 + stride * 0.7, -3);
  ctx.stroke();

  ctx.fillStyle = '#2d1e15';
  ctx.beginPath();
  ctx.ellipse(-8 - stride * 0.7, -2, 8, 4.2, 0, 0, Math.PI * 2);
  ctx.ellipse(12 + stride * 0.7, -2, 8.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back arm carrying brass storm-lantern
  ctx.strokeStyle = '#8b571e';
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(6, -86);
  ctx.quadraticCurveTo(18, -72, lx - 2, ly - 10);
  ctx.stroke();

  // Brass storm-lantern silhouette
  ctx.strokeStyle = '#d7a145';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx - 2, ly - 10);
  ctx.lineTo(lx, ly - 4);
  ctx.stroke();
  ctx.fillStyle = '#fff0b2';
  ctx.strokeStyle = '#3c250e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(lx - 6, ly - 4, 12, 16, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c4862f';
  ctx.fillRect(lx - 8, ly - 6, 16, 3.5);
  ctx.fillRect(lx - 7, ly + 11, 14, 3);

  // Flared ochre oilskin coat silhouette (iconic unmistakable hero silhouette)
  const coat = ctx.createLinearGradient(-24, -100, 26, -24);
  coat.addColorStop(0, '#f2b44b');
  coat.addColorStop(0.58, '#ce852b');
  coat.addColorStop(1, '#854e18');
  ctx.fillStyle = coat;
  ctx.strokeStyle = '#24160d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-11, -96);
  ctx.lineTo(13, -96);
  ctx.quadraticCurveTo(22, -62, 26, -28);
  ctx.quadraticCurveTo(0, -21, -28, -28);
  ctx.quadraticCurveTo(-20, -64, -11, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Oilskin shoulder capelet
  ctx.fillStyle = '#eab14d';
  ctx.beginPath();
  ctx.moveTo(-15, -96);
  ctx.quadraticCurveTo(0, -102, 16, -95);
  ctx.lineTo(22, -77);
  ctx.quadraticCurveTo(0, -71, -21, -77);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm rim highlight along front edge of oilskin
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(15, -94);
  ctx.quadraticCurveTo(21, -62, 24, -30);
  ctx.stroke();

  // Dark leather Tide-Archivist satchel & cross-strap
  ctx.strokeStyle = '#3d2214';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(11, -94);
  ctx.lineTo(-14, -56);
  ctx.stroke();

  ctx.fillStyle = '#5a321c';
  ctx.strokeStyle = '#23130a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-24, -64, 20, 17, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e7b85a';
  ctx.fillRect(-16, -56, 5, 4);

  // Scarf at collar
  ctx.fillStyle = '#2c5864';
  ctx.beginPath();
  ctx.roundRect(-11, -101, 22, 8, 4);
  ctx.fill();

  // Head & profile
  ctx.fillStyle = '#e8bd98';
  ctx.strokeStyle = '#2e1e15';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(2, -112, 11, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark hair tucked beneath sou'wester
  ctx.fillStyle = '#251c1a';
  ctx.beginPath();
  ctx.moveTo(-9, -115);
  ctx.quadraticCurveTo(-14, -104, -7, -99);
  ctx.lineTo(-2, -104);
  ctx.closePath();
  ctx.fill();

  // Eye
  ctx.fillStyle = '#18212b';
  ctx.fillRect(6, -114, 2.5, 2.8);

  // Iconic wide-brimmed ochre coastal sou'wester hat
  ctx.fillStyle = '#d99532';
  ctx.strokeStyle = '#29170a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, -117);
  ctx.quadraticCurveTo(2, -125, 23, -118);
  ctx.quadraticCurveTo(4, -112, -24, -117);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -119, 12.5, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Hat band
  ctx.strokeStyle = '#2a5661';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-11, -120);
  ctx.lineTo(11, -120);
  ctx.stroke();

  ctx.restore();
}

export function drawHarbormasterOrin(ctx, x, y, scale, facing, time) {
  drawContactShadow(ctx, x, y, scale, 38);
  const breathe = Math.sin(time * 1.7 + 0.8) * 1.4;

  ctx.save();
  ctx.translate(x, y - breathe * scale);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Heavy sea-boots
  ctx.fillStyle = '#17191f';
  ctx.fillRect(-14, -28, 10, 26);
  ctx.fillRect(4, -28, 10, 26);
  ctx.beginPath();
  ctx.ellipse(-9, -2, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.ellipse(10, -2, 9.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Broad indigo naval greatcoat
  const coat = ctx.createLinearGradient(-26, -108, 28, -22);
  coat.addColorStop(0, '#446082');
  coat.addColorStop(0.6, '#2b4059');
  coat.addColorStop(1, '#172232');
  ctx.fillStyle = coat;
  ctx.strokeStyle = '#0d141e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-17, -104);
  ctx.lineTo(18, -104);
  ctx.quadraticCurveTo(28, -62, 24, -24);
  ctx.lineTo(-24, -24);
  ctx.quadraticCurveTo(-27, -62, -17, -104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass double-breasted buttons & warm brazier rim light
  ctx.fillStyle = '#e7b85e';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(6, -86 + i * 14, 2.2, 0, Math.PI * 2);
    ctx.arc(-4, -86 + i * 14, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#f5a957';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-18, -102);
  ctx.quadraticCurveTo(-25, -62, -22, -26);
  ctx.stroke();

  // Rust-crimson wool scarf
  ctx.fillStyle = '#b4492d';
  ctx.beginPath();
  ctx.roundRect(-14, -108, 28, 11, 4);
  ctx.fill();
  ctx.fillRect(6, -101, 9, 26);

  // Brass harbor-hook staff in hand
  ctx.strokeStyle = '#6c492a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(22, -118);
  ctx.lineTo(25, -2);
  ctx.stroke();
  ctx.strokeStyle = '#e3b35a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(22, -122, 6, Math.PI * 0.2, Math.PI * 1.65);
  ctx.stroke();

  // Face & salt-and-pepper beard
  ctx.fillStyle = '#dba57d';
  ctx.beginPath();
  ctx.arc(1, -119, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d3d8dc';
  ctx.beginPath();
  ctx.moveTo(-10, -117);
  ctx.quadraticCurveTo(2, -98, 13, -117);
  ctx.quadraticCurveTo(2, -111, -10, -117);
  ctx.fill();

  // Knitted navy sea-cap
  ctx.fillStyle = '#1b2838';
  ctx.strokeStyle = '#0c121a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -126, 13.5, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#314761';
  ctx.fillRect(-14, -128, 28, 6);

  ctx.fillStyle = '#151d26';
  ctx.fillRect(4, -121, 2.6, 2.6);

  ctx.restore();
}

export function drawBellfounderTamsin(ctx, x, y, scale, facing, time) {
  drawContactShadow(ctx, x, y, scale, 34);
  const breathe = Math.sin(time * 1.9 + 2.1) * 1.4;

  ctx.save();
  ctx.translate(x, y - breathe * scale);
  ctx.scale(facing * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Work boots
  ctx.fillStyle = '#251812';
  ctx.fillRect(-11, -28, 8, 25);
  ctx.fillRect(3, -28, 8, 25);
  ctx.beginPath();
  ctx.ellipse(-7, -2, 8.5, 4.2, 0, 0, Math.PI * 2);
  ctx.ellipse(8, -2, 8.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Slate-crimson foundry tunic & rolled sleeves
  ctx.fillStyle = '#8b2f25';
  ctx.strokeStyle = '#1d100d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, -102);
  ctx.lineTo(15, -102);
  ctx.lineTo(20, -34);
  ctx.lineTo(-20, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy scorched-leather founder's apron
  const apron = ctx.createLinearGradient(-14, -96, 16, -24);
  apron.addColorStop(0, '#8d5935');
  apron.addColorStop(0.6, '#653e24');
  apron.addColorStop(1, '#3d2415');
  ctx.fillStyle = apron;
  ctx.beginPath();
  ctx.moveTo(-11, -96);
  ctx.lineTo(11, -96);
  ctx.lineTo(18, -22);
  ctx.lineTo(-18, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Furnace amber rim glow on silhouette
  ctx.strokeStyle = '#ffb85e';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-15, -100);
  ctx.lineTo(-19, -24);
  ctx.stroke();

  // Brass calipers held in hand
  ctx.strokeStyle = '#f2c36b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(16, -74);
  ctx.quadraticCurveTo(29, -68, 24, -54);
  ctx.moveTo(16, -74);
  ctx.quadraticCurveTo(22, -62, 16, -54);
  ctx.stroke();

  // Head & tied-back silver-streaked hair bun
  ctx.fillStyle = '#332623';
  ctx.beginPath();
  ctx.arc(-12, -126, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -121, 12.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e5b68f';
  ctx.beginPath();
  ctx.ellipse(2, -118, 10.5, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Silver hair streak & brass foundry goggles on brow
  ctx.strokeStyle = '#dfe3e8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -127);
  ctx.quadraticCurveTo(0, -132, 9, -127);
  ctx.stroke();

  ctx.strokeStyle = '#f0bc5a';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, -125, 3.8, 0, Math.PI * 2);
  ctx.arc(8, -125, 3.8, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#1b1411';
  ctx.fillRect(6, -119, 2.5, 2.6);

  ctx.restore();
}
