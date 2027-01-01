// The range tape: a sliding log scale, like the slide rules of the time.
// Yards along the top; along the bottom, how many scope marks tall he'd stand.
globalThis.Tape = (() => {
  const MIN = 200, MAX = 14000, STEP = 50, PX = 420; // pixels for each e-fold of range
  const YARDS = [200, 250, 300, 400, 500, 600, 700, 800, 1000, 1200, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000, 8000, 10000, 12000, 14000];
  const shift = (r, px) => r * Math.exp(px / PX);
  function draw(cv, now, tall, high, expect, color) {
    const { c, w, h } = Plot.size(cv), mid = w / 2, at = r => mid + Math.log(r / now) * PX, on = x => x > -30 && x < w + 30, base = 36;
    c.fillStyle = '#f4f6f3'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = c.fillStyle = '#23292b'; c.lineWidth = 1;
    const tick = (x, y0, y1) => { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); };
    for (let r = MIN; r <= MAX; r += r < 2500 ? 50 : r < 5000 ? 100 : 200) { const x = at(r); if (on(x)) tick(x, base, base - (r % 500 ? r % 100 ? 5 : 8 : 12)); }
    c.font = '700 15px "Courier Prime", monospace'; for (const r of YARDS) { const x = at(r); if (on(x)) c.fillText(r.toLocaleString('en-US'), x, 13); }
    tick(0, base, base); c.beginPath(); c.moveTo(Math.max(0, at(MIN)), base); c.lineTo(Math.min(w, at(MAX)), base); c.stroke();
    const names = high ? [.5, .75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12] : [.1, .25, .5, .75, 1, 1.5, 2, 3];
    c.fillStyle = c.strokeStyle = '#2f5c8f';
    for (let m = high ? 2 : 1; m <= (high ? 130 : 35); m++) { const x = at(tall / (m / 10)), r = tall / (m / 10); if (r >= MIN && r <= MAX && on(x) && (m <= 40 || m % 5 === 0)) tick(x, base, base + (m % 10 ? m % 5 ? 4 : 8 : 12)); }
    c.font = '600 14px Barlow, sans-serif'; for (const m of names) { const r = tall / m, x = at(r); if (r >= MIN && r <= MAX && on(x)) c.fillText(m, x, base + 21); }
    if (expect) { const x = Math.min(w - 8, Math.max(8, at(expect))); c.fillStyle = color; c.beginPath(); c.moveTo(x, base + 30); c.lineTo(x - 7, h - 2); c.lineTo(x + 7, h - 2); c.fill(); c.font = '600 13px Barlow, sans-serif'; c.textAlign = x > w - 90 ? 'right' : 'left'; c.fillText('plot expects', x + (x > w - 90 ? -11 : 11), h - 8); }
    c.strokeStyle = '#b3301c'; c.lineWidth = 2; tick(mid, 22, h); c.fillStyle = '#b3301c'; c.beginPath(); c.moveTo(mid, 27); c.lineTo(mid - 5, 20); c.lineTo(mid + 5, 20); c.fill(); // read the range at this line
  }
  return { MIN, MAX, STEP, shift, draw };
})();
