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
