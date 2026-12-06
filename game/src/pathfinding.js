import { getRoom } from './roomsData.js';

export function isPointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function projectPointToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) return { x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return { x: ax + t * dx, y: ay + t * dy };
}

export function clampToWalkPolygon(roomId, x, y) {
  const room = getRoom(roomId);
  const poly = room.walkPolygon;
  if (isPointInPolygon(x, y, poly)) {
    return { x, y };
  }
  let best = { x: poly[0].x, y: poly[0].y };
  let bestDistSq = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const p = projectPointToSegment(x, y, a.x, a.y, b.x, b.y);
    const dSq = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      best = p;
    }
  }
  return best;
}

export function getPerspectiveScale(roomId, y) {
  const room = getRoom(roomId);
  const t = Math.max(0, Math.min(1, (y - room.minY) / Math.max(1, room.maxY - room.minY)));
  return room.minScale + t * (room.maxScale - room.minScale);
}

export function commandWalkTo(state, x, y, pendingAction = null, instant = false) {
  const target = clampToWalkPolygon(state.roomId, x, y);
  const player = state.player;
  if (Math.abs(target.x - player.x) > 4) {
    player.facing = target.x >= player.x ? 1 : -1;
  }
  player.targetX = target.x;
  player.targetY = target.y;
  player.pendingAction = pendingAction;

  if (instant) {
    player.x = target.x;
    player.y = target.y;
    player.walking = false;
    return true;
  }

  const dist = Math.hypot(target.x - player.x, target.y - player.y);
  if (dist < 10) {
    player.x = target.x;
    player.y = target.y;
    player.walking = false;
    return true;
  }

  player.walking = true;
  return false;
}

export function stepPlayerMovement(state, dt, onArrive, onFootstep) {
  const player = state.player;
  if (!player.walking) return;

  const dx = player.targetX - player.x;
  const dy = player.targetY - player.y;
  const dist = Math.hypot(dx, dy);
  const speed = 290;

  if (dist <= speed * dt + 2) {
    player.x = player.targetX;
    player.y = player.targetY;
    player.walking = false;
    const action = player.pendingAction;
    player.pendingAction = null;
    if (action && onArrive) onArrive(action);
    return;
  }

  const prevCycle = Math.floor(player.walkPhase / Math.PI);
  player.x += (dx / dist) * speed * dt;
  player.y += (dy / dist) * speed * dt;
  player.facing = dx >= 0 ? 1 : -1;
  player.walkPhase += dt * 9.5;
  const nextCycle = Math.floor(player.walkPhase / Math.PI);
  if (nextCycle !== prevCycle && onFootstep) {
    onFootstep();
    state.effects.stepParticles.push({
      x: player.x,
      y: player.y + 2,
      life: 0.45,
      maxLife: 0.45,
    });
  }
}
