/* 图形渲染：把题库里的图形描述转成 SVG
   所有图形统一使用 0-100 的坐标系，方便按比例缩放。 */
(function (global) {
  'use strict';

  var STROKE = '#243244';
  var ACCENT = '#2f6fed';

  /* ---------- 基本图元构造 ---------- */
  function c(cx, cy, r, fill) { return { k: 'c', cx: cx, cy: cy, r: r, fill: fill || 'none' }; }
  function r(x, y, w, h, opt) { opt = opt || {}; return { k: 'r', x: x, y: y, w: w, h: h, rot: opt.rot || 0, fill: opt.fill || 'none', rx: opt.rx || 0 }; }
  function t(cx, cy, rad, deg, fill) { return { k: 't', cx: cx, cy: cy, rad: rad, deg: deg || 0, fill: fill || 'none' }; }
  function l(x1, y1, x2, y2, opt) { opt = opt || {}; return { k: 'l', x1: x1, y1: y1, x2: x2, y2: y2, w: opt.w || 2.4, dash: !!opt.dash }; }
  function d(pts, rad, fill) { return { k: 'd', pts: pts, rad: rad || 4.2, fill: fill || STROKE }; }
  function a(cx, cy, deg, len) { return { k: 'a', cx: cx, cy: cy, deg: deg || 0, len: len || 46 }; }
  function p(pts, fill) { return { k: 'p', pts: pts, fill: fill || 'none' }; }
  function x(xx, yy, text, size) { return { k: 'x', x: xx, y: yy, text: String(text), size: size || 30 }; }
  function hw(x1, y1, x2, y2, w) { return { k: 'l', x1: x1, y1: y1, x2: x2, y2: y2, w: w || 3.4, dash: false }; }

  function fig(shapes) { return { k: 'fig', s: shapes }; }
  function row(figs) { return { k: 'row', f: figs }; }
  function mat(cells) { return { k: 'matrix', c: cells }; }

  /* ---------- 渲染 ---------- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function shapeSvg(s) {
    switch (s.k) {
      case 'c':
        return '<circle cx="' + s.cx + '" cy="' + s.cy + '" r="' + s.r + '" fill="' + s.fill + '" stroke="' + STROKE + '" stroke-width="2.6"/>';
      case 'r': {
        var rot = s.rot ? ' transform="rotate(' + s.rot + ' ' + (s.x + s.w / 2) + ' ' + (s.y + s.h / 2) + ')"' : '';
        return '<rect x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '" rx="' + s.rx + '" fill="' + s.fill + '" stroke="' + STROKE + '" stroke-width="2.6"' + rot + '/>';
      }
      case 't': {
        var rad = s.rad, deg = s.deg || 0;
        var pts = [];
        for (var i = 0; i < 3; i++) {
          var ang = (-90 + i * 120 + deg) * Math.PI / 180;
          pts.push((s.cx + rad * Math.cos(ang)).toFixed(2) + ',' + (s.cy + rad * Math.sin(ang)).toFixed(2));
        }
        return '<polygon points="' + pts.join(' ') + '" fill="' + s.fill + '" stroke="' + STROKE + '" stroke-width="2.6" stroke-linejoin="round"/>';
      }
      case 'l':
        return '<line x1="' + s.x1 + '" y1="' + s.y1 + '" x2="' + s.x2 + '" y2="' + s.y2 + '" stroke="' + STROKE + '" stroke-width="' + s.w + '" stroke-linecap="round"' + (s.dash ? ' stroke-dasharray="5 4"' : '') + '/>';
      case 'd':
        return s.pts.map(function (pt) {
          return '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + s.rad + '" fill="' + s.fill + '"/>';
        }).join('');
      case 'a': {
        var len = s.len, half = len / 2, head = 12;
        var g = '<g transform="rotate(' + s.deg + ' ' + s.cx + ' ' + s.cy + ')">';
        g += '<line x1="' + s.cx + '" y1="' + (s.cy + half) + '" x2="' + s.cx + '" y2="' + (s.cy - half) + '" stroke="' + STROKE + '" stroke-width="3.2" stroke-linecap="round"/>';
        g += '<polygon points="' + s.cx + ',' + (s.cy - half - head * 0.8) + ' ' + (s.cx - head * 0.62) + ',' + (s.cy - half + head * 0.35) + ' ' + (s.cx + head * 0.62) + ',' + (s.cy - half + head * 0.35) + '" fill="' + STROKE + '"/>';
        g += '</g>';
        return g;
      }
      case 'p': {
        var pp = s.pts.map(function (pt) { return pt[0] + ',' + pt[1]; }).join(' ');
        return '<polygon points="' + pp + '" fill="' + s.fill + '" stroke="' + STROKE + '" stroke-width="2.6" stroke-linejoin="round"/>';
      }
      case 'x': {
        return '<text x="' + s.x + '" y="' + s.y + '" font-size="' + s.size + '" text-anchor="middle" dominant-baseline="central" fill="' + STROKE + '" font-family="inherit">' + esc(s.text) + '</text>';
      }
      default:
        return '';
    }
  }

  function shapesSvg(list) {
    return (list || []).map(shapeSvg).join('');
  }

  function cellSvg(f, x, y, size) {
    return '<svg x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">' + shapesSvg(f ? f.s : []) + '</svg>';
  }

  function render(spec) {
    if (!spec) return '';
    if (spec.k === 'row') {
      var inner = spec.f.map(function (f) {
        if (f && f.k === 'q') {
          return '<span class="fig-box fig-q">?</span>';
        }
        return '<span class="fig-box"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">' + shapesSvg(f.s) + '</svg></span>';
      }).join('<span class="fig-arrow">→</span>');
      return '<div class="fig-row">' + inner + '</div>';
    }
    if (spec.k === 'matrix') {
      var cells = spec.c.slice(0, 9), out = '';
      for (var i = 0; i < 9; i++) {
        var f = cells[i];
        if (!f) {
          out += '<div class="mat-cell mat-q">?</div>';
        } else {
          out += '<div class="mat-cell"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">' + shapesSvg(f.s) + '</svg></div>';
        }
      }
      return '<div class="fig-matrix">' + out + '</div>';
    }
    if (spec.k === 'fig') {
      return '<div class="fig-single"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">' + shapesSvg(spec.s) + '</svg></div>';
    }
    return '';
  }

  /* ---------- 常用图形库 ---------- */
  var POS7 = [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74], [50, 50]];
  var LAYOUT = {
    1: [[50, 50]],
    2: [[32, 50], [68, 50]],
    3: [[50, 30], [30, 68], [70, 68]],
    4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]],
    6: [[30, 24], [70, 24], [30, 50], [70, 50], [30, 76], [70, 76]],
    7: [[26, 24], [74, 24], [26, 50], [74, 50], [50, 50], [26, 76], [74, 76]]
  };

  function layout(n) {
    return LAYOUT[n] || POS7.slice(0, n);
  }

  function dotsFig(n, color) {
    return fig([d(layout(n), 6.4, color || STROKE)]);
  }

  function smallSquares(n, dir) {
    var list = [];
    for (var i = 0; i < n; i++) {
      if (dir === 'v') list.push(r(38, 12 + i * 16, 24, 13));
      else list.push(r(10 + i * 15, 40, 13, 22));
    }
    return fig(list);
  }

  function nestedCircles(n) {
    var list = [];
    for (var i = 0; i < n; i++) list.push(c(50, 50, 40 - i * 11));
    return fig(list);
  }

  function linesInBox(n) {
    var list = [r(12, 12, 76, 76)];
    for (var i = 0; i < n; i++) {
      var y = 20 + i * (60 / Math.max(n, 1));
      list.push(l(12, y, 88, y));
    }
    return fig(list);
  }

  function polyFig(sides, innerDots) {
    var list = [];
    var rad = 40, pts = [];
    for (var i = 0; i < sides; i++) {
      var ang = (-90 + i * 360 / sides) * Math.PI / 180;
      pts.push([50 + rad * Math.cos(ang), 50 + rad * Math.sin(ang)]);
    }
    list.push(p(pts));
    if (innerDots) list.push(d([[50, 50]], 4.6));
    return fig(list);
  }

  function pieFig(parts, total) {
    // 用扇形表示比例，parts/total 填充
    var frac = parts / total;
    if (frac <= 0) return fig([c(50, 50, 38)]);
    if (frac >= 1) return fig([c(50, 50, 38, STROKE)]);
    var ang = frac * Math.PI * 2 - Math.PI / 2;
    var x2 = 50 + 38 * Math.cos(ang), y2 = 50 + 38 * Math.sin(ang);
    var large = frac > 0.5 ? 1 : 0;
    var path = 'M50,50 L50,12 A38,38 0 ' + large + ' 1 ' + x2.toFixed(2) + ',' + y2.toFixed(2) + ' Z';
    return { k: 'fig', s: [{ k: 'raw', d: path }, c(50, 50, 38)] };
  }

  // 支持 raw path
  var _shapeSvg = shapeSvg;
  shapeSvg = function (s) {
    if (s.k === 'raw') return '<path d="' + s.d + '" fill="' + STROKE + '" stroke="' + STROKE + '" stroke-width="2"/>';
    return _shapeSvg(s);
  };

  global.FIG = {
    c: c, r: r, t: t, l: l, d: d, a: a, p: p, x: x, hw: hw,
    fig: fig, row: row, mat: mat, render: render,
    dotsFig: dotsFig, layout: layout, smallSquares: smallSquares, nestedCircles: nestedCircles,
    linesInBox: linesInBox, polyFig: polyFig, pieFig: pieFig, POS7: POS7
  };
})(window);
