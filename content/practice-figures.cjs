// Small SVG diagrams for the topic pages. Colours come from the site's CSS variables.
const W = 640, H = 360, L = 64, R = 20, T = 22, B = 54;
const n = (v) => Math.round(v * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const svg = (alt, body, w = W, h = H) => `<svg class="topic-figure" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">${body}</svg>`;

function axes({ xmax, ymax, xstep, ystep, xlabel, ylabel }) {
  const X = (x) => n(L + (x / xmax) * (W - L - R)), Y = (y) => n(H - B - (y / ymax) * (H - T - B));
  let g = '';
  for (let x = 0; x <= xmax + 1e-9; x += xstep) g += `<path class="fg" d="M${X(x)} ${T}V${H - B}"/><text x="${X(x)}" y="${H - B + 21}" text-anchor="middle">${n(x)}</text>`;
  for (let y = 0; y <= ymax + 1e-9; y += ystep) g += `<path class="fg" d="M${L} ${Y(y)}H${W - R}"/><text x="${L - 9}" y="${Y(y) + 5}" text-anchor="end">${n(y)}</text>`;
  g += `<path class="fa" d="M${L} ${T}V${H - B}H${W - R}"/><text class="fl" x="${(L + W - R) / 2}" y="${H - 9}" text-anchor="middle">${esc(xlabel)}</text><text class="fl" transform="translate(16 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle">${esc(ylabel)}</text>`;
  return { X, Y, g };
}

exports.plot = (o) => {
  const { X, Y, g } = axes(o);
  const trace = (fn) => Array.from({ length: 81 }, (_, i) => (i * o.xmax) / 80).map((x, i) => `${i ? 'L' : 'M'}${X(x)} ${Y(fn(x))}`).join('');
  let b = g;
  if (o.path) {
    const d = o.path.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)} ${Y(y)}`).join('');
    if (o.fill) b += `<path class="ff" d="${d}Z"/>`;
    b += `<path class="f1" d="${d}"/>`;
  }
  for (const [x, y] of o.guides || []) b += `<path class="fd" d="M${L} ${Y(y)}H${X(x)}V${H - B}"/><circle class="fp" cx="${X(x)}" cy="${Y(y)}" r="5"/>`;
  if (o.curve2) b += `<path class="f2" d="${trace(o.curve2)}"/>`;
  if (o.curve) b += `<path class="f1" d="${trace(o.curve)}"/>`;
  for (const [x, y, s] of o.labels || []) b += `<text class="fl" x="${X(x)}" y="${Y(y)}">${esc(s)}</text>`;
  return svg(o.alt, b);
};

// Frequencies 8, 12, 15 and 10 (45 people).
exports.histogram = () => {
  const { X, Y, g } = axes({ xmax: 40, ymax: 3.5, xstep: 5, ystep: 0.5, xlabel: 'waiting time / minutes', ylabel: 'frequency density' });
  const bars = [[0, 10, 0.8], [10, 15, 2.4], [15, 20, 3], [20, 40, 0.5]];
  return svg('Histogram of waiting times. Frequency densities: 0 to 10 minutes 0.8, 10 to 15 minutes 2.4, 15 to 20 minutes 3, 20 to 40 minutes 0.5',
    g + bars.map(([a, b, d]) => `<rect class="fb" x="${X(a)}" y="${Y(d)}" width="${n(X(b) - X(a))}" height="${n(Y(0) - Y(d))}"/>`).join(''));
};

// Angle at the centre 130°, angle at the circumference 65°, tangent at A.
exports.circleAngles = () => {
  const cx = 320, cy = 172, r = 130, P = (deg) => [n(cx + r * Math.cos((deg * Math.PI) / 180)), n(cy + r * Math.sin((deg * Math.PI) / 180))];
  const A = P(155), Bp = P(25), C = P(-80), t = (155 * Math.PI) / 180, tx = Math.sin(t), ty = -Math.cos(t);
  const T1 = [n(A[0] - tx * 95), n(A[1] - ty * 95)], T2 = [n(A[0] + tx * 95), n(A[1] + ty * 95)];
  return svg('Circle with centre O. Angle AOB at the centre is 130 degrees, angle ACB at the circumference is 65 degrees, and a tangent touches the circle at A',
    `<circle class="fc" cx="${cx}" cy="${cy}" r="${r}"/><path class="f2" d="M${T1}L${T2}"/><path class="f1" d="M${A}L${C}L${Bp}"/><path class="fd" d="M${A}L${cx} ${cy}L${Bp}"/><path class="fa" d="M${A}L${Bp}"/>
    ${[A, Bp, C, [cx, cy]].map(([x, y]) => `<circle class="fp" cx="${x}" cy="${y}" r="4.5"/>`).join('')}
    <text class="fl" x="${A[0] - 24}" y="${A[1] + 8}">A</text><text class="fl" x="${Bp[0] + 12}" y="${Bp[1] + 8}">B</text><text class="fl" x="${C[0] - 4}" y="${C[1] - 10}">C</text><text class="fl" x="${cx - 5}" y="${cy - 10}">O</text>
    <text x="${cx}" y="${cy + 32}" text-anchor="middle">130°</text><text x="${C[0] + 2}" y="${C[1] + 48}" text-anchor="middle">65°</text><text x="${T1[0] - 4}" y="${n(Math.min(T1[1], T2[1])) - 6}" text-anchor="middle">tangent</text>`);
};
