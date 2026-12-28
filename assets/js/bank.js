/* 题库汇总：合并各分类、随机打乱选项、建立索引 */
(function (global) {
  'use strict';

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function shuffleOptions(q) {
    var idx = q.options.map(function (_, i) { return i; });
    idx = shuffle(idx);
    var opts = idx.map(function (i) { return q.options[i]; });
    var ans = idx.indexOf(q.answer);
    return {
      cat: q.cat,
      level: q.level,
      stem: q.stem,
      options: opts,
      answer: ans,
      explain: q.explain,
      tip: q.tip,
      stemFig: q.stemFig,
      points: q.points
    };
  }

  var raw = [].concat(
    global.BANK_MATH || [],
    global.BANK_SEQ || [],
    global.BANK_ANALOGY || [],
    global.BANK_SPATIAL || [],
    global.BANK_FIGURE || []
  );

  var all = [];
  var counter = {};
  var seen = {};
  raw.forEach(function (q) {
    var sig = q.cat + '#' + q.stem + (q.cat === 'figure'
      ? '##' + q.options.map(function (o) { return typeof o === 'string' ? o : JSON.stringify(o); }).join('|')
      : '');
    if (seen[sig]) return;      // 去掉完全重复的题（生成题可能撞车）
    seen[sig] = 1;
    var shr = shuffleOptions(q);
    var key = q.cat + '-' + q.level;
    counter[key] = (counter[key] || 0) + 1;
    shr.id = key + '-' + counter[key];
    all.push(shr);
  });

  var byCatLevel = {};
  var byCat = {};
  all.forEach(function (q) {
    var k = q.cat + '-' + q.level;
    (byCatLevel[k] = byCatLevel[k] || []).push(q);
    (byCat[q.cat] = byCat[q.cat] || []).push(q);
  });

  /* ---- 题型模板：用于抽题时避免同一套卷里出现“换数字的同型题” ---- */
  function normStem(s) {
    return String(s).replace(/[0-9]+(\.[0-9]+)?/g, '#').replace(/[A-Z]/g, '@').replace(/\s+/g, '');
  }

  function figSig(o) {
    if (typeof o === 'string') return 'txt';
    if (!o) return '?';
    if (o.k === 'fig') return 'fig(' + (o.s || []).map(function (x) { return x && x.k; }).join(',') + ')';
    return o.k + (o.text ? ':' + o.text : '');
  }

  function seqRule(stem) {
    var v = (String(stem).match(/-?\d+/g) || []).map(Number);
    if (v.length < 4) return 'letter';
    var i, j, n = v.length;
    function constStep(step) {
      var d = [];
      for (i = step; i < n; i++) d.push(v[i] - v[i - step]);
      for (i = 1; i < d.length; i++) if (d[i] !== d[0]) return null;
      return d[0];
    }
    if (constStep(1) !== null) return 'arith';
    if (constStep(2) !== null) {
      // 二阶等差与“两列交替递推”区分：奇偶两列各自步长相等
      var odd = constStep(2);
      return odd === null ? 'arith2' : 'arith2';
    }
    var d = [], dd = [];
    for (i = 1; i < n; i++) d.push(v[i] - v[i - 1]);
    for (i = 1; i < d.length; i++) dd.push(d[i] - d[i - 1]);
    var same2 = true;
    for (i = 1; i < dd.length; i++) if (dd[i] !== dd[0]) same2 = false;
    if (same2) return 'arith2';
    var r = v[1] / v[0], geo = true;
    for (i = 1; i < n; i++) if (Math.abs(v[i] - v[i - 1] * r) > 1e-9) geo = false;
    if (geo) return 'geo';
    var sq = true, cb = true;
    for (i = 0; i < n; i++) {
      if (!Number.isInteger(Math.sqrt(v[i]))) sq = false;
      if (!Number.isInteger(Math.cbrt(v[i]))) cb = false;
    }
    if (sq) return 'square';
    if (cb) return 'cube';
    // 阶乘族：后项 = 前项 × 连续整数
    for (var m = 2; m <= 6; m++) {
      var okF = true;
      for (i = 0; i + 1 < n; i++) if (v[i + 1] !== v[i] * (m + i)) okF = false;
      if (okF) return 'factorial';
    }
    // n^(n-1)
    var okP = true;
    for (i = 0; i < n; i++) if (v[i] !== Math.pow(i + 1, i)) okP = false;
    if (okP) return 'power';
    // a(n+1) = a(n)^2 + 1
    var okS = true;
    for (i = 0; i + 1 < n; i++) if (v[i + 1] !== v[i] * v[i] + 1) okS = false;
    if (okS) return 'squareplus';
    // n²(n+1)
    var okC = true;
    for (i = 0; i < n; i++) if (v[i] !== Math.pow(i + 1, 2) * (i + 2)) okC = false;
    if (okC) return 'cubeplus';
    // 斐波那契式
    var okFib = true;
    for (i = 2; i < n; i++) if (v[i] !== v[i - 1] + v[i - 2]) okFib = false;
    if (okFib) return 'fib';
    // 三角数
    var okTri = true;
    for (i = 0; i < n; i++) if (v[i] !== (i + 1) * (i + 2) / 2) okTri = false;
    if (okTri) return 'tri';
    // a(n+1) = 2a(n) + c，且 c 成等差
    var c = [];
    for (i = 0; i + 1 < n; i++) c.push(v[i + 1] - 2 * v[i]);
    var okC2 = true;
    for (i = 2; i < c.length; i++) if (c[i] - c[i - 1] !== c[1] - c[0]) okC2 = false;
    if (okC2 && c.length >= 2) return 'doubleplus';
    // 奇偶两列各自等差
    var lane = [];
    for (i = 2; i < n; i++) lane.push(v[i] - v[i - 2]);
    var okLane = lane.length >= 2;
    for (i = 2; i < lane.length; i++) if ((i % 2 === 0 && lane[i] !== lane[0]) || (i % 2 === 1 && lane[i] !== lane[1])) okLane = false;
    if (okLane) return 'twolane';
    return 'other:' + normStem(stem).slice(0, 24);
  }

  function tplKey(q) {
    if (q.cat === 'seq') return 'seq|' + seqRule(q.stem);
    if (q.cat === 'figure') return 'figure|' + normStem(q.stem) + '|' + q.options.map(figSig).join('/');
    return q.cat + '|' + normStem(q.stem);
  }

  all.forEach(function (q) { q.tpl = tplKey(q); });

  function pick(cat, level) {
    return byCatLevel[cat + '-' + level] || [];
  }

  global.BANK = {
    all: all,
    byCat: byCat,
    byCatLevel: byCatLevel,
    pick: pick,
    count: all.length,
    catCount: function (cat) { return (byCat[cat] || []).length; }
  };
})(window);
