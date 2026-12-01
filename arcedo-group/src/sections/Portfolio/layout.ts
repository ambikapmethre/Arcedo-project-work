/*
 * Packed-cluster layout for the project map. Each group becomes a cluster of non-overlapping circles around a
 * centre; clusters flow left → right and wrap to new rows. Deterministic (seeded jitter), computed once per
 * view and width, then animated with CSS transforms.
 */
export type Dot = { r: number };
export type Group = { key: string; label: string; members: number[] };
export type Placed = { x: number[]; y: number[]; labels: { key: string; label: string; count: number; x: number; y: number }[]; w: number; h: number };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function layout(dots: Dot[], groups: Group[], W: number, gap = 2.5, labelH = 46): Placed {
  // cluster radius from the area its circles need, with packing slack
  const R = groups.map((g) => Math.sqrt(g.members.reduce((a, i) => a + (dots[i].r + gap) ** 2, 0)) * 0.98 + 4);
  // flow clusters into rows
  const pad = 22;
  const rows: number[][] = [[]];
  let rowW = 0;
  groups.forEach((_, gi) => {
    const need = 2 * R[gi] + (rows[rows.length - 1].length ? pad : 0);
    if (rowW + need > W * 1.05 && rows[rows.length - 1].length) { rows.push([]); rowW = 0; }
    rows[rows.length - 1].push(gi); rowW += 2 * R[gi] + (rows[rows.length - 1].length > 1 ? pad : 0);
  });
  const cx = new Array(groups.length).fill(0), cy = new Array(groups.length).fill(0);
  let y = 0;
  rows.forEach((row) => {
    const rowH = Math.max(...row.map((gi) => 2 * R[gi]));
    const total = row.reduce((a, gi) => a + 2 * R[gi], 0) + pad * (row.length - 1);
    let x = Math.max(4, (W - total) / 2);
    row.forEach((gi) => { cx[gi] = x + R[gi]; cy[gi] = y + labelH + rowH / 2; x += 2 * R[gi] + pad; });
    y += labelH + rowH + pad;
  });
  const H = y;

  // relax circles inside their cluster: pull to centre, push apart
  const n = dots.length, px = new Array(n).fill(0), py = new Array(n).fill(0), gOf = new Array(n).fill(-1);
  const rand = rng(7);
  groups.forEach((g, gi) => g.members.forEach((i) => { gOf[i] = gi; const a = rand() * Math.PI * 2, d = rand() * R[gi] * 0.7; px[i] = cx[gi] + Math.cos(a) * d; py[i] = cy[gi] + Math.sin(a) * d; }));
  // bigger circles first so they settle near the middle
  const order = [...Array(n).keys()].filter((i) => gOf[i] >= 0).sort((a, b) => dots[b].r - dots[a].r);
  order.forEach((i, k) => { const g = gOf[i]; const a = k * 2.399963, d = Math.sqrt(k / order.length) * R[g] * 0.25; px[i] = cx[g] + Math.cos(a) * d; py[i] = cy[g] + Math.sin(a) * d; });
  for (let it = 0; it < 320; it++) {
    const pull = it < 200 ? 0.05 : 0.02;
    for (const i of order) { const g = gOf[i]; px[i] += (cx[g] - px[i]) * pull; py[i] += (cy[g] - py[i]) * pull; }
    for (let a = 0; a < order.length; a++) {
      const i = order[a];
      for (let b = a + 1; b < order.length; b++) {
        const j = order[b];
        if (gOf[i] !== gOf[j]) continue;
        const dx = px[j] - px[i], dy = py[j] - py[i], min = dots[i].r + dots[j].r + gap;
        const d2 = dx * dx + dy * dy;
        if (d2 < min * min) {
          const d = Math.sqrt(d2) || 0.01, push = (min - d) / 2;
          const ux = dx / d, uy = dy / d;
          px[i] -= ux * push; py[i] -= uy * push; px[j] += ux * push; py[j] += uy * push;
        }
      }
    }
  }
  const bottom = Math.max(...order.map((i) => py[i] + dots[i].r)) + 16;
  return {
    x: px, y: py, w: W, h: Math.min(H, bottom),
    // label sits just above the cluster's actual top edge
    labels: groups.map((g, gi) => ({ key: g.key, label: g.label, count: g.members.length, x: cx[gi], y: Math.min(...g.members.map((i) => py[i] - dots[i].r)) - 26 })),
  };
}
