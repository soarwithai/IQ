/* 认知推理自测：页面逻辑（测试 / 结果 / 通关练习 / 错题本） */
(function () {
  'use strict';

  var CATS = QC.CATS;
  var CAT_KEYS = Object.keys(CATS);
  var LS = NORM.LS;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = {
    view: 'home',
    count: 40,
    test: null,
    run: null
  };

  /* ---------------- 通用 ---------------- */
  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function fmtDate(ts) {
    var d = new Date(ts);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function optionHtml(opt, i, extraCls) {
    var inner = (typeof opt === 'string') ? '<span class="opt-text">' + opt + '</span>' : FIG.render(opt);
    var letter = 'ABCD'[i] || '';
    return '<button type="button" class="option ' + (extraCls || '') + '" data-i="' + i + '">' +
      '<span class="opt-key">' + letter + '</span>' + inner + '</button>';
  }

  function isFigOptions(q) {
    return q.options.some(function (o) { return typeof o !== 'string'; });
  }

  function show(view) {
    state.view = view;
    $$('.view').forEach(function (v) { v.classList.add('hidden'); });
    var target = $('#view-' + view);
    if (target) target.classList.remove('hidden');
    $$('.nav-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-nav') === view);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function modal(title, bodyHtml, actions) {
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = bodyHtml;
    var wrap = $('#modal-actions');
    wrap.innerHTML = '';
    (actions || []).forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'btn ' + (a.cls || '');
      b.textContent = a.label;
      b.addEventListener('click', function () { closeModal(); if (a.onClick) a.onClick(); });
      wrap.appendChild(b);
    });
    $('#modal').classList.remove('hidden');
  }

  function closeModal() { $('#modal').classList.add('hidden'); }

  /* ---------------- 首页 ---------------- */
  function renderHome() {
    var history = LS.get(NORM.KEY.HISTORY, []);
    var box = $('#history-list');
    if (!history.length) {
      box.innerHTML = '<p class="muted">还没有记录。完成一次测试后，这里会显示最近成绩。</p>';
    } else {
      box.innerHTML = history.slice(0, 8).map(function (h) {
        return '<div class="history-row">' +
          '<span class="h-date">' + fmtDate(h.t) + '</span>' +
          '<span class="h-count">' + h.count + ' 题</span>' +
          '<span class="h-score">' + h.earned + '/' + h.max + '</span>' +
          '<span class="h-idx">指数 ' + h.index + ' · 超过 ' + Math.round(h.percentile) + '%</span>' +
          '</div>';
      }).join('');
    }

    var n = NORM.samples().length;
    var modeOk = n >= NORM.CONF.minSamples;
    $('#norm-status').innerHTML = modeOk
      ? '<span class="tag tag-ok">本站常模已启用</span> 相对水平依据本站已完成的有效成绩分布计算。'
      : '<span class="tag tag-wait">参考常模</span> 本站样本仍在积累，当前用参考分布估算相对位置，样本达到门槛后自动切换为本站常模。';

    $$('#count-options .count-btn').forEach(function (b) {
      b.classList.toggle('selected', Number(b.getAttribute('data-count')) === state.count);
    });

    var wrong = LS.get(NORM.KEY.WRONG, []);
    var info = '题库 ' + BANK.count + ' 题';
    info += wrong.length ? ' · 错题本 ' + wrong.length + ' 道' : ' · 每次抽题不重复';
    $('#home-wrong').textContent = info;
  }

  function bindHome() {
    $$('#count-options .count-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.count = Number(b.getAttribute('data-count'));
        $$('#count-options .count-btn').forEach(function (x) { x.classList.remove('selected'); });
        b.classList.add('selected');
      });
    });
    $('#btn-start').addEventListener('click', function () { startTest(state.count); });
  }

  /* ---------------- 抽题 ---------------- */
  function difficultyPlan(n) {
    var e = Math.max(1, Math.round(n * 0.3));
    var h = Math.max(1, Math.round(n * 0.3));
    var m = n - e - h;
    if (m < 0) { m = 0; e = e - 1; }
    return { 1: e, 2: m, 3: h };
  }

  function selectForCategory(cat, plan, total) {
    var chosen = [];
    [1, 2, 3].forEach(function (lv) {
      var pool = shuffle(BANK.pick(cat, lv));
      chosen = chosen.concat(pool.slice(0, plan[lv]));
    });
    if (chosen.length < total) {
      var used = {};
      chosen.forEach(function (q) { used[q.id] = 1; });
      var rest = shuffle(BANK.byCat[cat] || []).filter(function (q) { return !used[q.id]; });
      chosen = chosen.concat(rest.slice(0, total - chosen.length));
    }
    return chosen;
  }

  function buildTest(count) {
    var perCat = Math.floor(count / CAT_KEYS.length);
    var plan = difficultyPlan(perCat);
    var qs = [];
    CAT_KEYS.forEach(function (cat) { qs = qs.concat(selectForCategory(cat, plan, perCat)); });
    qs = shuffle(qs);
    if (qs.length < count) {
      var used = {};
      qs.forEach(function (q) { used[q.id] = 1; });
      var rest = shuffle(BANK.all).filter(function (q) { return !used[q.id]; });
      qs = qs.concat(rest.slice(0, count - qs.length));
    }
    return qs.slice(0, count);
  }

  /* ---------------- 测试流程 ---------------- */
  function startTest(count) {
    var questions = buildTest(count);
    var maxPoints = questions.reduce(function (s, q) { return s + q.points; }, 0);
    state.test = {
      count: questions.length,
      questions: questions,
      answers: questions.map(function () { return null; }),
      index: 0,
      maxPoints: maxPoints,
      seconds: 0,
      timer: null
    };
    $('#test-timer').textContent = '00:00';
    $('#test-counter').textContent = '0 / ' + questions.length + ' 已答';
    state.test.timer = setInterval(function () {
      if (!state.test) return;
      state.test.seconds++;
      $('#test-timer').textContent = fmtTime(state.test.seconds);
    }, 1000);
    buildSheet();
    show('test');
    renderQuestion();
  }

  function buildSheet() {
    var t = state.test;
    var box = $('#answer-sheet');
    box.innerHTML = t.questions.map(function (q, i) {
      return '<button type="button" class="sheet-cell" data-i="' + i + '">' + (i + 1) + '</button>';
    }).join('');
    $$('#answer-sheet .sheet-cell').forEach(function (b) {
      b.addEventListener('click', function () {
        state.test.index = Number(b.getAttribute('data-i'));
        renderQuestion();
      });
    });
    updateSheet();
  }

  function updateSheet() {
    var t = state.test;
    if (!t) return;
    $$('#answer-sheet .sheet-cell').forEach(function (b) {
      var i = Number(b.getAttribute('data-i'));
      b.classList.toggle('answered', t.answers[i] !== null);
      b.classList.toggle('current', i === t.index);
    });
    var done = t.answers.filter(function (a) { return a !== null; }).length;
    $('#test-counter').textContent = done + ' / ' + t.questions.length + ' 已答';
  }

  function renderQuestion() {
    var t = state.test;
    if (!t) return;
    var q = t.questions[t.index];
    var cat = CATS[q.cat];
    var picked = t.answers[t.index];

    var html = '';
    html += '<div class="q-head">';
    html += '<span class="q-index">第 ' + (t.index + 1) + ' / ' + t.questions.length + ' 题</span>';
    html += '<span class="q-tag">' + cat.name + '</span>';
    html += '<span class="q-tag lv' + q.level + '">' + QC.LEVEL_NAME[q.level] + '</span>';
    html += '<span class="q-points">' + q.points + ' 分</span>';
    html += '</div>';
    html += '<h2 class="q-stem">' + q.stem + '</h2>';
    if (q.stemFig) html += '<div class="q-fig">' + FIG.render(q.stemFig) + '</div>';
    html += '<div class="options ' + (isFigOptions(q) ? 'fig-opt' : '') + '">';
    q.options.forEach(function (opt, i) {
      html += optionHtml(opt, i, picked === i ? 'selected' : '');
    });
    html += '</div>';

    $('#q-card').innerHTML = html;
    $$('#q-card .option').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = Number(b.getAttribute('data-i'));
        t.answers[t.index] = i;
        $$('#q-card .option').forEach(function (x) { x.classList.remove('selected'); });
        b.classList.add('selected');
        updateSheet();
      });
    });

    $('#btn-prev').disabled = t.index === 0;
    $('#btn-next').disabled = t.index === t.questions.length - 1;
    updateSheet();

    var bar = $('#test-progress');
    bar.style.width = ((t.index + 1) / t.questions.length * 100) + '%';
  }

  function goto(delta) {
    var t = state.test;
    if (!t) return;
    var next = t.index + delta;
    if (next < 0 || next >= t.questions.length) return;
    t.index = next;
    renderQuestion();
  }

  function submitTest() {
    var t = state.test;
    var left = t.answers.filter(function (a) { return a === null; }).length;
    var msg = left ? '还有 ' + left + ' 道题没有作答，未作答的题按错处理。确定要交卷吗？' : '所有题目都已作答，确定交卷吗？';
    modal('交卷确认', '<p>' + msg + '</p>', [
      { label: '再检查一下', cls: 'ghost' },
      { label: '确认交卷', cls: 'primary', onClick: finishTest }
    ]);
  }

  function finishTest() {
    var t = state.test;
    if (!t) return;
    clearInterval(t.timer);
    t.timer = null;

    var earned = 0, correct = 0;
    var perCat = {};
    CAT_KEYS.forEach(function (k) { perCat[k] = { correct: 0, total: 0, points: 0, max: 0 }; });

    t.questions.forEach(function (q, i) {
      var ok = t.answers[i] === q.answer;
      perCat[q.cat].total++;
      perCat[q.cat].max += q.points;
      if (ok) {
        earned += q.points;
        correct++;
        perCat[q.cat].correct++;
        perCat[q.cat].points += q.points;
      }
    });

    var pct = earned / t.maxPoints;
    var ev = NORM.evaluate(pct);
    NORM.addSample(pct);

    var history = LS.get(NORM.KEY.HISTORY, []);
    history.unshift({
      t: Date.now(), count: t.count, earned: earned, max: t.maxPoints,
      pct: pct, index: ev.index, percentile: ev.percentile, seconds: t.seconds
    });
    LS.set(NORM.KEY.HISTORY, history.slice(0, 20));

    var wrong = LS.get(NORM.KEY.WRONG, []);
    var seen = {};
    wrong.forEach(function (w) { seen[w.id] = 1; });
    t.questions.forEach(function (q, i) {
      if (t.answers[i] !== q.answer && !seen[q.id]) {
        wrong.unshift({ id: q.id, t: Date.now() });
        seen[q.id] = 1;
      }
    });
    LS.set(NORM.KEY.WRONG, wrong.slice(0, 300));

    renderResult(t, { earned: earned, correct: correct, pct: pct, ev: ev, perCat: perCat });
    show('result');
    state.test = null;
  }

  /* ---------------- 结果页 ---------------- */
  function renderResult(t, r) {
    var ev = r.ev;
    var modeLabel = ev.mode === 'site' ? '本站常模' : '参考常模';
    var modeNote = ev.mode === 'site'
      ? '相对位置按本站已完成的有效成绩分布计算。'
      : '本站样本仍在积累，当前按参考分布估算，样本达到门槛后自动切换为本站常模。';

    var html = '';
    html += '<div class="result-hero card">';
    html += '<div class="rh-left">';
    html += '<div class="score-big">' + r.earned + '<span>/' + t.maxPoints + '</span></div>';
    html += '<div class="score-sub">加权得分 · 正确 ' + r.correct + '/' + t.count + ' 题 · 用时 ' + fmtTime(t.seconds) + '</div>';
    html += '</div>';
    html += '<div class="rh-right">';
    html += '<div class="idx-num">' + ev.index + '</div>';
    html += '<div class="idx-label">参考指数（均值 100，标准差 15）</div>';
    html += '<div class="idx-band tag-band-' + ev.band.key + '">' + ev.band.label + '</div>';
    html += '</div>';
    html += '</div>';

    html += '<div class="card">';
    html += '<div class="card-title">在参考人群中的位置 <span class="tag">' + modeLabel + '</span></div>';
    html += '<div class="pct-line">约高于 <strong>' + Math.round(ev.percentile) + '%</strong> 的参考人群</div>';
    html += '<div class="pct-track"><div class="pct-fill" style="width:' + Math.max(2, ev.percentile) + '%"></div></div>';
    html += '<div class="pct-scale"><span>0%</span><span>50%</span><span>100%</span></div>';
    html += '<p class="note">' + modeNote + ' ' + ev.band.text + '</p>';
    html += '</div>';

    // 模块表现
    html += '<div class="card">';
    html += '<div class="card-title">各模块表现</div>';
    CAT_KEYS.forEach(function (k) {
      var c = r.perCat[k];
      if (!c.total) return;
      var rate = c.max ? Math.round(c.points / c.max * 100) : 0;
      html += '<div class="mod-row">';
      html += '<div class="mod-name">' + CATS[k].name + '<span class="mod-sub">' + c.correct + '/' + c.total + ' 题</span></div>';
      html += '<div class="mod-track"><div class="mod-fill" style="width:' + rate + '%"></div></div>';
      html += '<div class="mod-rate">' + rate + '%</div>';
      html += '</div>';
    });
    var weakest = null;
    CAT_KEYS.forEach(function (k) {
      var c = r.perCat[k];
      if (!c.total) return;
      var rate = c.max ? c.points / c.max : 0;
      if (!weakest || rate < weakest.rate) weakest = { cat: k, rate: rate };
    });
    if (weakest && weakest.rate < 0.85) {
      html += '<p class="note">较弱模块：<strong>' + CATS[weakest.cat].name + '</strong>。建议到通关练习里从该类的基础关卡开始，逐关往上做。</p>';
    }
    html += '</div>';

    // 错题解析
    var wrongItems = [];
    t.questions.forEach(function (q, i) {
      if (t.answers[i] !== q.answer) wrongItems.push({ q: q, i: i, picked: t.answers[i] });
    });

    html += '<div class="card">';
    html += '<div class="card-title">错题解析 <span class="tag">共 ' + wrongItems.length + ' 题</span></div>';
    if (!wrongItems.length) {
      html += '<p class="muted">本次全部答对，没有错题。</p>';
    } else {
      html += '<p class="note">每题都给出正确答案、推导过程和方法提示，建议先看懂再去做同类练习。</p>';
      wrongItems.forEach(function (it) {
        var q = it.q;
        html += '<details class="wrong-item">';
        html += '<summary>';
        html += '<span class="w-no">第 ' + (it.i + 1) + ' 题</span>';
        html += '<span class="w-cat">' + CATS[q.cat].name + ' · ' + QC.LEVEL_NAME[q.level] + '</span>';
        html += '<span class="w-mark">你的答案 ' + (it.picked === null ? '未作答' : 'ABCD'[it.picked]) +
          ' ｜ 正确答案 ' + 'ABCD'[q.answer] + '</span>';
        html += '</summary>';
        html += '<div class="w-body">';
        html += '<div class="w-stem">' + q.stem + '</div>';
        if (q.stemFig) html += '<div class="q-fig small">' + FIG.render(q.stemFig) + '</div>';
        if (isFigOptions(q)) {
          html += '<div class="w-answer-fig"><div class="w-label">正确答案</div>' + FIG.render(q.options[q.answer]) + '</div>';
        } else {
          html += '<div class="w-answer">正确答案：<strong>' + q.options[q.answer] + '</strong></div>';
        }
        html += '<div class="w-explain"><div class="w-label">解析</div>' + q.explain + '</div>';
        if (q.tip) html += '<div class="w-tip"><div class="w-label">方法</div>' + q.tip + '</div>';
        html += '</div></details>';
      });
      html += '<div class="row-actions"><button type="button" class="btn ghost" id="btn-expand-all">展开全部解析</button></div>';
    }
    html += '</div>';

    html += '<div class="row-actions end">';
    html += '<button type="button" class="btn primary" id="btn-again">再测一次</button>';
    html += '<button type="button" class="btn" id="btn-to-practice">去通关练习</button>';
    html += '<button type="button" class="btn ghost" id="btn-home">返回首页</button>';
    html += '</div>';

    $('#view-result .wrap').innerHTML = html;

    $('#btn-again').addEventListener('click', function () { show('home'); renderHome(); });
    $('#btn-home').addEventListener('click', function () { show('home'); renderHome(); });
    $('#btn-to-practice').addEventListener('click', function () { renderPractice(); show('practice'); });
    var ea = $('#btn-expand-all');
    if (ea) {
      ea.addEventListener('click', function () {
        var all = $$('#view-result .wrong-item');
        var open = all.every(function (d) { return d.open; });
        all.forEach(function (d) { d.open = !open; });
        ea.textContent = open ? '展开全部解析' : '收起全部解析';
      });
    }
  }

  /* ---------------- 通关练习 ---------------- */
  function practiceState() {
    return LS.get(NORM.KEY.PRACTICE, {});
  }

  function isUnlocked(cat, lv, ps) {
    if (lv === 1) return true;
    var prev = ps[cat + '-' + (lv - 1)];
    return !!(prev && prev.passed);
  }

  function renderPractice() {
    var ps = practiceState();
    var html = '';

    html += '<div class="page-head">';
    html += '<h1>通关练习</h1>';
    html += '<p class="muted">按类别和难度分关，每关 8 题。答对 6 题及以上通关，并解锁下一关。做完一题立刻给出对错和解析。</p>';
    html += '</div>';

    CAT_KEYS.forEach(function (cat) {
      html += '<div class="card level-card">';
      html += '<div class="lc-head"><div><div class="lc-title">' + CATS[cat].name + '</div><div class="lc-desc">' + CATS[cat].desc + '</div></div>';
      var total = BANK.catCount(cat);
      html += '<div class="lc-count">题库 ' + total + ' 题</div></div>';
      html += '<div class="level-row">';
      [1, 2, 3].forEach(function (lv) {
        var key = cat + '-' + lv;
        var rec = ps[key] || {};
        var unlocked = isUnlocked(cat, lv, ps);
        var cls = 'level-btn' + (unlocked ? '' : ' locked') + (rec.passed ? ' passed' : '');
        html += '<button type="button" class="' + cls + '" data-cat="' + cat + '" data-lv="' + lv + '"' + (unlocked ? '' : ' disabled') + '>';
        html += '<span class="lv-name">' + QC.LEVEL_NAME[lv] + '</span>';
        html += '<span class="lv-state">' + (unlocked ? (rec.passed ? '已通关 · 最佳 ' + rec.best + '/8' : '未通关') : '未解锁') + '</span>';
        html += '</button>';
      });
      html += '</div></div>';
    });

    // 错题本
    var wrong = LS.get(NORM.KEY.WRONG, []);
    var byId = {};
    BANK.all.forEach(function (q) { byId[q.id] = q; });
    var valid = wrong.filter(function (w) { return byId[w.id]; });

    html += '<div class="card">';
    html += '<div class="card-title">错题本 <span class="tag">' + valid.length + ' 道</span></div>';
    if (!valid.length) {
      html += '<p class="muted">做完测试后，答错的题会自动收进这里，方便反复看解析。</p>';
    } else {
      html += '<p class="note">错题按时间倒序排列，点开可看原题、正确答案和解析。</p>';
      valid.slice(0, 60).forEach(function (w, idx) {
        var q = byId[w.id];
        html += '<details class="wrong-item">';
        html += '<summary><span class="w-no">' + (idx + 1) + '</span>' +
          '<span class="w-cat">' + CATS[q.cat].name + ' · ' + QC.LEVEL_NAME[q.level] + '</span>' +
          '<span class="w-mark">' + q.stem.slice(0, 24) + (q.stem.length > 24 ? '…' : '') + '</span></summary>';
        html += '<div class="w-body">';
        html += '<div class="w-stem">' + q.stem + '</div>';
        if (q.stemFig) html += '<div class="q-fig small">' + FIG.render(q.stemFig) + '</div>';
        if (isFigOptions(q)) {
          html += '<div class="w-answer-fig"><div class="w-label">正确答案</div>' + FIG.render(q.options[q.answer]) + '</div>';
        } else {
          html += '<div class="w-answer">正确答案：<strong>' + q.options[q.answer] + '</strong></div>';
        }
        html += '<div class="w-explain"><div class="w-label">解析</div>' + q.explain + '</div>';
        if (q.tip) html += '<div class="w-tip"><div class="w-label">方法</div>' + q.tip + '</div>';
        html += '</div></details>';
      });
      html += '<div class="row-actions"><button type="button" class="btn ghost" id="btn-clear-wrong">清空错题本</button></div>';
    }
    html += '</div>';

    html += '<div class="row-actions end"><button type="button" class="btn ghost" id="btn-practice-home">返回首页</button></div>';

    $('#view-practice .wrap').innerHTML = html;

    $$('#view-practice .level-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        startLevel(b.getAttribute('data-cat'), Number(b.getAttribute('data-lv')));
      });
    });
    $('#btn-practice-home').addEventListener('click', function () { show('home'); renderHome(); });
    var cw = $('#btn-clear-wrong');
    if (cw) {
      cw.addEventListener('click', function () {
        modal('清空错题本', '<p>清空后错题记录不可恢复，确定吗？</p>', [
          { label: '取消', cls: 'ghost' },
          { label: '确认清空', cls: 'primary', onClick: function () { LS.set(NORM.KEY.WRONG, []); renderPractice(); } }
        ]);
      });
    }
  }

  function levelQuestions(cat, lv, n) {
    var pool = shuffle(BANK.pick(cat, lv));
    if (pool.length < n) {
      var used = {};
      pool.forEach(function (q) { used[q.id] = 1; });
      var extra = shuffle(BANK.byCat[cat] || []).filter(function (q) { return !used[q.id]; });
      pool = pool.concat(extra);
    }
    return pool.slice(0, n);
  }

  function startLevel(cat, lv) {
    state.run = {
      cat: cat, lv: lv,
      questions: levelQuestions(cat, lv, 8),
      index: 0,
      picked: null,
      submitted: false,
      correct: 0,
      wrongIds: []
    };
    renderRun();
    show('run');
  }

  function renderRun() {
    var run = state.run;
    if (!run) return;
    var q = run.questions[run.index];
    if (!q) { renderRunEnd(); return; }

    var html = '';
    html += '<div class="page-head">';
    html += '<h1>' + CATS[run.cat].name + ' · ' + QC.LEVEL_NAME[run.lv] + '</h1>';
    html += '<p class="muted">第 ' + (run.index + 1) + ' / 8 题 · 已答对 ' + run.correct + ' 题</p>';
    html += '</div>';

    html += '<div class="card q-card practice-card">';
    html += '<div class="q-head"><span class="q-tag">' + CATS[q.cat].name + '</span>' +
      '<span class="q-tag lv' + q.level + '">' + QC.LEVEL_NAME[q.level] + '</span>' +
      '<span class="q-points">' + q.points + ' 分</span></div>';
    html += '<h2 class="q-stem">' + q.stem + '</h2>';
    if (q.stemFig) html += '<div class="q-fig">' + FIG.render(q.stemFig) + '</div>';
    html += '<div class="options ' + (isFigOptions(q) ? 'fig-opt' : '') + '">';
    q.options.forEach(function (opt, i) {
      var cls = '';
      if (run.submitted) {
        if (i === q.answer) cls = 'correct';
        else if (i === run.picked) cls = 'wrong';
        else cls = 'dim';
      } else if (run.picked === i) {
        cls = 'selected';
      }
      html += optionHtml(opt, i, cls);
    });
    html += '</div>';

    if (run.submitted) {
      var ok = run.picked === q.answer;
      html += '<div class="feedback ' + (ok ? 'ok' : 'bad') + '">';
      html += '<div class="fb-title">' + (ok ? '答对了' : '答错了') + '</div>';
      html += '<div class="w-explain"><div class="w-label">解析</div>' + q.explain + '</div>';
      if (q.tip) html += '<div class="w-tip"><div class="w-label">方法</div>' + q.tip + '</div>';
      html += '</div>';
    }

    html += '<div class="row-actions">';
    if (!run.submitted) {
      html += '<button type="button" class="btn primary" id="btn-check"' + (run.picked === null ? ' disabled' : '') + '>提交答案</button>';
    } else {
      html += '<button type="button" class="btn primary" id="btn-next-q">' +
        (run.index === run.questions.length - 1 ? '查看本关结果' : '下一题') + '</button>';
    }
    html += '<button type="button" class="btn ghost" id="btn-quit">退出本关</button>';
    html += '</div></div>';

    $('#view-run .wrap').innerHTML = html;

    $$('#view-run .option').forEach(function (b) {
      b.addEventListener('click', function () {
        if (run.submitted) return;
        run.picked = Number(b.getAttribute('data-i'));
        $$('#view-run .option').forEach(function (x) { x.classList.remove('selected'); });
        b.classList.add('selected');
        var btn = $('#btn-check');
        if (btn) btn.disabled = false;
      });
    });

    var check = $('#btn-check');
    if (check) {
      check.addEventListener('click', function () {
        if (run.picked === null) return;
        run.submitted = true;
        if (run.picked === q.answer) run.correct++;
        else run.wrongIds.push(q.id);
        renderRun();
      });
    }
    var next = $('#btn-next-q');
    if (next) {
      next.addEventListener('click', function () {
        if (run.index === run.questions.length - 1) { renderRunEnd(); return; }
        run.index++;
        run.picked = null;
        run.submitted = false;
        renderRun();
      });
    }
    $('#btn-quit').addEventListener('click', function () { renderPractice(); show('practice'); });
  }

  function renderRunEnd() {
    var run = state.run;
    var passed = run.correct >= 6;
    var ps = practiceState();
    var key = run.cat + '-' + run.lv;
    var rec = ps[key] || {};
    if (passed && !rec.passed) {
      rec.passed = true;
    }
    rec.best = Math.max(rec.best || 0, run.correct);
    ps[key] = rec;
    LS.set(NORM.KEY.PRACTICE, ps);

    var html = '';
    html += '<div class="page-head"><h1>本关结果</h1><p class="muted">' + CATS[run.cat].name + ' · ' + QC.LEVEL_NAME[run.lv] + '</p></div>';
    html += '<div class="card result-card">';
    html += '<div class="score-big">' + run.correct + '<span>/8</span></div>';
    html += '<div class="' + (passed ? 'pass-tag' : 'fail-tag') + '">' + (passed ? '通关成功' : '未通关') + '</div>';
    html += '<p class="note">' + (passed ? '下一关已解锁，可以去挑战更高难度。' : '答对 6 题才算通关，建议把错题的解析看一遍再重做。') + '</p>';
    html += '<div class="row-actions end">';
    html += '<button type="button" class="btn primary" id="btn-retry">再做一遍</button>';
    if (passed && run.lv < 3) {
      html += '<button type="button" class="btn" id="btn-next-level">进入下一关</button>';
    }
    html += '<button type="button" class="btn ghost" id="btn-back-levels">返回关卡</button>';
    html += '</div></div>';

    $('#view-run .wrap').innerHTML = html;
    $('#btn-retry').addEventListener('click', function () { startLevel(run.cat, run.lv); });
    $('#btn-back-levels').addEventListener('click', function () { renderPractice(); show('practice'); });
    var nl = $('#btn-next-level');
    if (nl) nl.addEventListener('click', function () { startLevel(run.cat, run.lv + 1); });
  }

  /* ---------------- 初始化 ---------------- */
  function bindNav() {
    $$('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-nav');
        if (v === 'practice') { renderPractice(); show('practice'); return; }
        if (v === 'home') { renderHome(); show('home'); return; }
        show(v);
      });
    });
    var clearBtn = $('#btn-clear-data');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        modal('清空本站记录',
          '<p>历史成绩、通关进度、错题本和成绩样本都会被删除，且无法恢复。</p>',
          [{ label: '取消', cls: 'ghost' }, {
            label: '确认清空', cls: 'primary',
            onClick: function () {
              [NORM.KEY.SAMPLES, NORM.KEY.HISTORY, NORM.KEY.PRACTICE, NORM.KEY.WRONG].forEach(function (k) {
                try { localStorage.removeItem(k); } catch (e) {}
              });
              state.history = [];
              state.wrong = [];
              renderHome();
              modal('已清空', '<p>记录已清零，可以从头开始。</p>', [{ label: '好', cls: 'primary' }]);
            }
          }]);
      });
    }
    $('#btn-prev').addEventListener('click', function () { goto(-1); });
    $('#btn-next').addEventListener('click', function () { goto(1); });
    $('#btn-submit').addEventListener('click', submitTest);
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal').addEventListener('click', function (e) {
      if (e.target === $('#modal')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (state.view === 'test') {
        if (e.key === 'ArrowLeft') goto(-1);
        if (e.key === 'ArrowRight') goto(1);
        if (['1', '2', '3', '4'].indexOf(e.key) >= 0) {
          var i = Number(e.key) - 1;
          var opt = $$('#q-card .option')[i];
          if (opt) opt.click();
        }
      }
      if (e.key === 'Escape') closeModal();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindNav();
    bindHome();
    renderHome();
    show('home');
  });
})();
