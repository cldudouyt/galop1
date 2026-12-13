// Coordinates are relative to the starting point, in units of the target diameter.
// Accumulate changes of heading so a child may start a circle anywhere, in either direction.
export function beginStroke() {
  return {x:0, y:0, angle:null, turn:0, length:0};
}

export function strokeProgress(stroke, tool, x, y) {
  const dx = x - stroke.x, dy = y - stroke.y;
  const distance = Math.hypot(dx, dy);
  if (distance > .065) {
    const angle = Math.atan2(dy, dx);
    if (stroke.angle !== null) {
      const delta = angle - stroke.angle;
      const change = Math.atan2(Math.sin(delta),Math.cos(delta));
      // Reversing in a straight line is not a circle.
      if (Math.abs(change) < 2.45) stroke.turn += change;
    }
    Object.assign(stroke, {x,y,angle,length:stroke.length+distance});
  }
  if (tool === 'etrille') return Math.min(1, stroke.length/1.05, Math.abs(stroke.turn)/(1.35*Math.PI));
  if (tool === 'bouchon') return Math.min(1, Math.max(0, x/.55));
  if (tool === 'curepied') return Math.min(1, Math.max(0, -x/.38));
  return Math.min(1, Math.hypot(x,y)/.42);
}
