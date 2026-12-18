/* The campaign swoosh: red, black and teal tapered trails, drawn to match the logo's swoosh.
   UKAGTrails.swoosh(points, opts) gives SVG shapes along one cubic curve.
     points  [[x0,y0],[c1x,c1y],[c2x,c2y],[x1,y1]] in the SVG's own units
     opts    { width  thickest point of the red and teal trails
               gap    distance between trail centres
               draw   0..1, how far along the curve the trails have reached (for animation)
               taper  'both' (thin at both ends, like the logo) or 'tail' (thin only at the start, for a trail behind Pip)
               cols   colours, top to bottom }
   UKAGTrails.point(points, t) gives a point on the curve, UKAGTrails.angle(points, t) its heading in degrees.
   UKAGTrails.pip(opts) is UKAGMascot.svg without the mascot's own fly trails. */
(function (root) {
  var COLS = ['#D74949', '#10202F', '#32B4AF'];
  function bez(p, t) {
    var u = 1 - t;
    return [
      u*u*u*p[0][0] + 3*u*u*t*p[1][0] + 3*u*t*t*p[2][0] + t*t*t*p[3][0],
      u*u*u*p[0][1] + 3*u*u*t*p[1][1] + 3*u*t*t*p[2][1] + t*t*t*p[3][1]
    ];
  }
  function tangent(p, t) {
    var a = bez(p, Math.max(0, t - 0.002)), b = bez(p, Math.min(1, t + 0.002));
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx*dx + dy*dy) || 1;
    return [dx / l, dy / l];
  }
  function swoosh(p, o) {
    o = o || {};
    var w = o.width || 18, gap = o.gap == null ? w * 1.15 : o.gap, draw = o.draw == null ? 1 : o.draw;
    var taper = o.taper || 'both', cols = o.cols || COLS, n = 90, out = '';
    if (draw <= 0.002) return '';
    for (var k = 0; k < cols.length; k++) {
      var off = (k - (cols.length - 1) / 2) * gap, top = [], bot = [];
      var kw = k === 1 && cols.length === 3 ? w * 0.45 : w;
      for (var i = 0; i <= n; i++) {
        var s = i / n, t = draw * s, a = bez(p, t), d = tangent(p, t);
        // thickness along the trail: logo style swells in the middle and runs to a point at each end
        // ('tail' grows from a point at the start to full width at the head, for a trail behind Pip)
        var f = taper === 'tail' ? Math.pow(s, 0.8) : Math.pow(Math.sin(Math.PI * t), 0.6);
        if (draw < 1 && taper !== 'tail') f = Math.min(f, Math.sqrt(Math.max(0, Math.min(1, (draw - t) / 0.05))));
        var hw = kw * f / 2, nx = -d[1], ny = d[0];
        var cx = a[0] + nx * off, cy = a[1] + ny * off;
        top.push((cx + nx * hw).toFixed(1) + ' ' + (cy + ny * hw).toFixed(1));
        bot.push((cx - nx * hw).toFixed(1) + ' ' + (cy - ny * hw).toFixed(1));
      }
      out += '<path d="M' + top.join('L') + 'L' + bot.reverse().join('L') + 'Z" fill="' + cols[k] + '"' +
        (o.opacity != null ? ' fill-opacity="' + o.opacity + '"' : '') + '/>';
    }
    return out;
  }
  // smooth curve through any number of points (Catmull-Rom), returned as a dense point list
  function through(pts, seg) {
    seg = seg || 24; var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < seg; j++) {
        var t = j / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(function (k) {
          return 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        }));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  // the same three trails along a dense point list (from through()); draw 0..1 cuts it short for animation
  function along(line, o) {
    o = o || {};
    var w = o.width || 18, gap = o.gap == null ? w * 1.15 : o.gap, cols = o.cols || COLS, taper = o.taper || 'tail';
    var n = Math.max(2, Math.round((line.length - 1) * (o.draw == null ? 1 : o.draw)) + 1), pts = line.slice(0, n), out = '';
    for (var k = 0; k < cols.length; k++) {
      var off = (k - (cols.length - 1) / 2) * gap, kw = k === 1 && cols.length === 3 ? w * 0.45 : w, top = [], bot = [];
      for (var i = 0; i < pts.length; i++) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx*dx + dy*dy) || 1, nx = -dy / l, ny = dx / l;
        var s = i / (pts.length - 1);
        var f = taper === 'tail' ? Math.pow(s, 0.85) : Math.pow(Math.sin(Math.PI * s), 0.6);
        var hw = kw * Math.max(f, 0.02) / 2, cx = pts[i][0] + nx * off * Math.max(f, 0.25), cy = pts[i][1] + ny * off * Math.max(f, 0.25);
        top.push((cx + nx * hw).toFixed(1) + ' ' + (cy + ny * hw).toFixed(1));
        bot.push((cx - nx * hw).toFixed(1) + ' ' + (cy - ny * hw).toFixed(1));
      }
      out += '<path d="M' + top.join('L') + 'L' + bot.reverse().join('L') + 'Z" fill="' + cols[k] + '"/>';
    }
    return out;
  }
  function angle(p, t) { var d = tangent(p, t); return Math.atan2(d[1], d[0]) * 180 / Math.PI; }
  function pipSvg(opts) {
    var s = root.UKAGMascot.svg(opts);
    // the mascot's own fly trails are the only paths drawn with a 9px red or teal stroke and no fill
    if (opts && (opts.fly || opts.pose === 'fly')) s = s.replace(/<path d="M-[^"]*" fill="none" stroke="#(D74949|32B4AF)" stroke-width="9" stroke-linecap="round"\/>/g, '');
    return s;
  }
  root.UKAGTrails = { swoosh: swoosh, through: through, along: along, point: bez, angle: angle, pip: pipSvg, colours: COLS };
})(this);
