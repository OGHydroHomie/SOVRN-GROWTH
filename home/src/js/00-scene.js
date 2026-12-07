/* ------------------------------------------------------------------
   Scene geometry: one sun, a wall of oculi, pools of light.
   Shared by the build (static markup) and the page (motion).
   ------------------------------------------------------------------ */
(function (root) {
  var GEO = {
    d: { // desktop, landscape. The wall bleeds off the right edge.
      id: 'hd', vb: [-800, 0, 2400, 1000],
      wall: { x: 880, y: 470, w: 900, h: 270 },
      oc: { r: 60, cy: 605, cx: [965, 1115, 1265, 1415, 1565] },
      sun: { x: 1265, y: 215, r: 70 },
      sunFrom: { x: 1265, y: 436 }, sunTo: { x: 1118, y: 292 },
      poolY: 880, rx: [64, 172], ry: [17, 40],
      shadow: [[880, 738], [352, 1001], [1780, 1001], [1780, 738]],
      founder: { x: 928, y: 470, h: 37 },
      cam: { y: 560, k: 5 },
      crowd: [[757, 0], [852, 0], [908, 0], [1011, 0], [1112, 0], [1170, 0], [1264, 0], [1368, 0], [1428, 0], [1519, 0],
        [742, -21], [800, -20], [858, -22], [930, -20], [985, -21], [1052, -22], [1118, -20], [1190, -21], [1246, -22], [1310, -20], [1372, -21], [1447, -22], [1503, -20], [1568, -21],
        [786, 19], [880, 20], [966, 19], [1076, 20], [1146, 19], [1222, 20], [1302, 19], [1398, 20], [1476, 19], [1556, 20]]
    },
    m: { // mobile, portrait. The wall spans the full width.
      id: 'hm', vb: [0, 0, 800, 860],
      wall: { x: -20, y: 300, w: 840, h: 230 },
      oc: { r: 56, cy: 415, cx: [100, 250, 400, 550, 700] },
      sun: { x: 400, y: 124, r: 58 },
      sunFrom: { x: 400, y: 296 }, sunTo: { x: 505, y: 178 },
      poolY: 664, rx: [58, 150], ry: [16, 36],
      shadow: [[-20, 528], [-20, 861], [820, 861], [820, 528]],
      founder: { x: 64, y: 300, h: 36 },
      cam: { y: 372, k: 5 },
      crowd: [[126, 0], [214, 0], [270, 0], [328, 0], [401, 0], [472, 0], [530, 0], [586, 0], [675, 0], [760, 0], [40, 0],
        [84, -19], [168, -18], [250, -19], [352, -18], [440, -19], [506, -18], [612, -19], [716, -18],
        [150, 17], [300, 18], [372, 17], [450, 18], [560, 17], [640, 18], [730, 17]]
    }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function r1(n) { return Math.round(n * 10) / 10; }

  // Deterministic small variation so the crowd never looks stamped.
  function jitter(i, amp) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s) - 0.5) * 2 * amp; }

  /* Where everything sits for a given sun position and pool growth (0..1). */
  function layout(g, sun, grow) {
    var k = (g.poolY - sun.y) / (g.oc.cy - sun.y);
    var rx = lerp(g.rx[0], g.rx[1], grow), ry = lerp(g.ry[0], g.ry[1], grow);
    var out = { sun: sun, rx: rx, ry: ry, rays: [] };
    for (var i = 0; i < g.oc.cx.length; i++) {
      var ox = g.oc.cx[i], oy = g.oc.cy, r = g.oc.r;
      var px = sun.x + (ox - sun.x) * k, py = g.poolY;
      var dx = ox - sun.x, dy = oy - sun.y, len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len;
      var tTop = (g.wall.y - sun.y) / dy;            // where the ray meets the top of the wall
      var qx = px - ox, qy = py - oy, ql = Math.sqrt(qx * qx + qy * qy);
      out.rays.push({
        pool: { x: px, y: py },
        sky: [sun.x + ux * (g.sun.r + 30), sun.y + uy * (g.sun.r + 30), sun.x + dx * tTop, g.wall.y],
        wall: [sun.x + dx * tTop, g.wall.y, ox - ux * r, oy - uy * r],
        fall: [ox + (qx / ql) * r, oy + (qy / ql) * r, px, py],
        beam: [[ox - r, oy], [ox + r, oy], [px + rx, py + ry], [px - rx, py + ry]]
      });
    }
    return out;
  }

  var PERSON = '<path d="M0-100a9.4 9.4 0 1 1 0 18.8a9.4 9.4 0 1 1 0-18.8zM-12.5-74q12.5-7 25 0l-2.6 40h-19.8zM-9.4-34h7.2v34h-7.2zM2.2-34h7.2v34h-7.2z"/>';

  function person(x, y, h, extra) {
    var s = r1(h) / 100;
    return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ') scale(' + s + ')"' + (extra || '') + '>' + PERSON + '</g>';
  }

  /* How much of each person the light has found: 0 in the dark, 1 inside a pool. */
  function seen(g, L) {
    var out = [];
    for (var j = 0; j < g.crowd.length; j++) {
      var x = g.crowd[j][0], y = g.poolY + g.crowd[j][1], best = 0;
      for (var i = 0; i < L.rays.length; i++) {
        var dx = (x - L.rays[i].pool.x) / L.rx, dy = (y - g.poolY) / L.ry, v = (1 - (dx * dx + dy * dy)) * 16;
        if (v > best) best = v;
      }
      out.push(best > 1 ? 1 : best);
    }
    return out;
  }
  function order(g) { // back row first, so nearer people overlap those behind
    var idx = g.crowd.map(function (c, j) { return j; });
    idx.sort(function (a, b) { return g.crowd[a][1] - g.crowd[b][1]; });
    return idx;
  }
  function crowd(g, L) {
    var s = '', vis = seen(g, L), idx = order(g);
    for (var n = 0; n < idx.length; n++) {
      var j = idx[n], y = g.poolY + g.crowd[j][1] + jitter(j, 3);
      var h = (y - g.cam.y) / g.cam.k * (1 + jitter(j + 40, 0.05));
      s += person(g.crowd[j][0], y, h, ' id="' + g.id + '-f' + j + '" opacity="' + r1(vis[j]) + '"');
    }
    return s;
  }

  function pts(a) { return a.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' '); }

  /* Static markup for the scene at rest: what the page shows before any script runs. */
  function markup(key) {
    var g = GEO[key], id = g.id, L = layout(g, g.sun, 0), n = g.oc.cx.length, i, s = '';
    s += '<svg class="scene scene-' + key + '" data-scene="' + key + '" viewBox="' + g.vb.join(' ') + '" preserveAspectRatio="xMaxYMax meet" role="img" aria-label="One sun above a monumental wall with five round openings. A single figure stands on top of the wall. As the page moves on, the sun’s light passes through the openings and falls as separate pools on the ground, each holding a person.">';
    s += '<defs>';
    s += '<g id="' + id + '-crowd">' + crowd(g, L) + '</g>';
    s += '<clipPath id="' + id + '-dark"><rect x="' + g.wall.x + '" y="' + g.wall.y + '" width="' + g.wall.w + '" height="' + g.wall.h + '"/><polygon points="' + pts(g.shadow) + '"/></clipPath>';
    s += '<clipPath id="' + id + '-pools">';
    for (i = 0; i < n; i++) s += '<use href="#' + id + '-pool' + i + '"/>';
    s += '</clipPath>';
    s += '</defs>';

    // Sun: a white disc inside an engraved ring.
    s += '<g id="' + id + '-sun" transform="translate(' + g.sun.x + ' ' + g.sun.y + ')">';
    s += '<g class="sun-ring">';
    for (i = 0; i < 72; i++) {
      var a = (i / 72) * Math.PI * 2, r0 = g.sun.r + 12, rb = g.sun.r + (i % 2 ? 19 : 26);
      s += '<line x1="' + r1(Math.cos(a) * r0) + '" y1="' + r1(Math.sin(a) * r0) + '" x2="' + r1(Math.cos(a) * rb) + '" y2="' + r1(Math.sin(a) * rb) + '"/>';
    }
    s += '</g><circle class="sun-disc" r="' + g.sun.r + '"/></g>';

    s += '<g class="rays-sky">';
    for (i = 0; i < n; i++) s += '<line id="' + id + '-sky' + i + '" x1="' + r1(L.rays[i].sky[0]) + '" y1="' + r1(L.rays[i].sky[1]) + '" x2="' + r1(L.rays[i].sky[2]) + '" y2="' + r1(L.rays[i].sky[3]) + '"/>';
    s += '</g>';

    s += '<rect class="ink" x="' + g.wall.x + '" y="' + g.wall.y + '" width="' + g.wall.w + '" height="' + g.wall.h + '"/>';
    s += '<polygon class="ink" points="' + pts(g.shadow) + '"/>';

    s += '<g class="light sc-oc">';
    for (i = 0; i < n; i++) s += '<circle cx="' + g.oc.cx[i] + '" cy="' + g.oc.cy + '" r="' + g.oc.r + '"/>';
    s += '</g>';

    s += '<g class="rays-wall">';
    for (i = 0; i < n; i++) s += '<line id="' + id + '-wal' + i + '" x1="' + r1(L.rays[i].wall[0]) + '" y1="' + r1(L.rays[i].wall[1]) + '" x2="' + r1(L.rays[i].wall[2]) + '" y2="' + r1(L.rays[i].wall[3]) + '"/>';
    s += '</g><g class="rays-fall" clip-path="url(#' + id + '-dark)">';
    for (i = 0; i < n; i++) s += '<line id="' + id + '-fal' + i + '" x1="' + r1(L.rays[i].fall[0]) + '" y1="' + r1(L.rays[i].fall[1]) + '" x2="' + r1(L.rays[i].fall[2]) + '" y2="' + r1(L.rays[i].fall[3]) + '"/>';
    s += '</g>';

    // People are only visible where light falls: white in the shaft, black against the pool.
    s += '<g class="sc-lit" clip-path="url(#' + id + '-dark)"><use href="#' + id + '-crowd" class="light"/></g>';
    s += '<g class="light sc-lit" clip-path="url(#' + id + '-dark)">';
    for (i = 0; i < n; i++) s += '<ellipse id="' + id + '-pool' + i + '" cx="' + r1(L.rays[i].pool.x) + '" cy="' + r1(L.rays[i].pool.y) + '" rx="' + r1(L.rx) + '" ry="' + r1(L.ry) + '"/>';
    s += '</g>';
    s += '<g class="sc-lit" clip-path="url(#' + id + '-pools)"><use href="#' + id + '-crowd" class="ink"/></g>';

    s += '<g class="ink founder">' + person(g.founder.x, g.founder.y, g.founder.h) + '</g>';
    s += '</svg>';
    return s;
  }

  /* Move the light. Called on every frame the sun is in motion. */
  function apply(svg, key, sun, grow) {
    var g = GEO[key], id = g.id, L = layout(g, sun, grow), q = function (n) { return svg.querySelector('#' + id + '-' + n); };
    q('sun').setAttribute('transform', 'translate(' + r1(sun.x) + ' ' + r1(sun.y) + ')');
    for (var i = 0; i < L.rays.length; i++) {
      var R = L.rays[i], sets = { sky: R.sky, wal: R.wall, fal: R.fall }, name;
      for (name in sets) {
        var ln = q(name + i), v = sets[name];
        ln.setAttribute('x1', r1(v[0])); ln.setAttribute('y1', r1(v[1])); ln.setAttribute('x2', r1(v[2])); ln.setAttribute('y2', r1(v[3]));
      }
      var pool = q('pool' + i);
      pool.setAttribute('cx', r1(R.pool.x)); pool.setAttribute('rx', r1(L.rx)); pool.setAttribute('ry', r1(L.ry));
    }
    var vis = seen(g, L);
    for (var j = 0; j < vis.length; j++) { var f = q('f' + j); if (f._v !== vis[j]) { f._v = vis[j]; f.setAttribute('opacity', r1(vis[j] * 100) / 100); } }
  }

  var api = { GEO: GEO, layout: layout, markup: markup, apply: apply, person: person, PERSON: PERSON, lerp: lerp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SOVRN_SCENE = api;
})(typeof window !== 'undefined' ? window : globalThis);
