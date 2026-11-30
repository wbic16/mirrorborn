import json, math, sys
def load(f): return [r for r in map(json.loads, open(f)) if 'x' in r]
def wpos(m): return (m[3]*2+1.5, m[4]*2+1.5)          # cell -> world (no continuous px/py exposed by nf_state)
def report(f):
    rows = load(f); print("==", f, len(rows), "rows")
    prev = rows[0]['hp']
    for r in rows:
        if r['hp'] < prev:
            fwd = (-math.sin(r['yaw']), -math.cos(r['yaw']))
            print("HIT t%.1f hp %d->%d fox(%.1f,%.1f,%.1f) yaw %.3f fwd(%.2f,%.2f) toast=%s" % (r['t'], prev, r['hp'], r['x'], r['y'], r['z'], r['yaw'], *fwd, (r['toast'] or '')[:40]))
            ms = []
            for m in r['mon']:
                wx, wz = wpos(m); dx, dz = wx - r['x'], wz - r['z']; d = math.hypot(dx, dz)
                ang = math.degrees(math.acos(max(-1, min(1, (dx*fwd[0] + dz*fwd[1]) / (d or 1)))))
                ms.append((d, m[1], m[0], m[3], m[4], wx, wz, ang, m[6], m[7]))
            for d, k, i, gx, gy, wx, wz, ang, ft, fs in sorted(ms)[:3]:
                print("     %-8s #%-2d cell(%d,%d) world(%.1f,%.1f) dist %.1f bearing %.0f deg off-forward (%s) fightT%d stage%d" % (k, i, gx, gy, wx, wz, d, ang, 'FRONT' if ang < 90 else 'BEHIND/SIDE', ft, fs))
        prev = r['hp']
for f in sys.argv[1:]: report(f)
