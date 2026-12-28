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

  var KEY_PROGRESS = 'crt_progress_v1';

  /* ---------------- 未交卷进度（断点续答） ---------------- */
  function saveProgress() {
    var t = state.test;
    if (!t) return;
    try {
      localStorage.setItem(KEY_PROGRESS, JSON.stringify({
        v: 1,
        ids: t.questions.map(function (q) { return q.id; }),
        answers: t.answers,
        index: t.index,
        seconds: t.seconds,
        startedAt: t.startedAt || Date.now()
      }));
    } catch (e) {}
  }

  function clearProgress() {
    try { localStorage.removeItem(KEY_PROGRESS); } catch (e) {}
  }

  function loadProgress() {
    var raw = null;
    try { raw = localStorage.getItem(KEY_PROGRESS); } catch (e) { return null; }
    if (!raw) return null;
    var p = null;
    try { p = JSON.parse(raw); } catch (e) { clearProgress(); return null; }
    if (!p || !p.ids || !p.ids.length || p.v !== 1) { return null; }
    var byId = {};
    BANK.all.forEach(function (q) { byId[q.id] = q; });
    var qs = p.ids.map(function (id) { return byId[id]; });
    if (qs.some(function (q) { return !q; })) { clearProgress(); return null; }
    var answers = (p.answers || []).slice(0, qs.length);
    while (answers.length < qs.length) answers.push(null);
    var done = answers.filter(function (a) { return a !== null; }).length;
    if (!done) { return null; }
    return {
      questions: qs,
      answers: answers,
      index: Math.min(Math.max(0, p.index || 0), qs.length - 1),
      seconds: Math.max(0, p.seconds || 0),
      startedAt: p.startedAt || Date.now()
    };
  }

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
        var s = scoreOf(h);
        return '<div class="history-row">' +
          '<span class="h-date">' + fmtDate(h.t) + '</span>' +
          '<span class="h-count">' + h.count + ' 题</span>' +
          '<span class="h-score">' + s + ' 分</span>' +
          '<span class="h-idx">' + NORM.band(h.percentile).label + '</span>' +
          '</div>';
      }).join('');
    }

    $('#norm-status').innerHTML = '<span class="tag tag-wait">本站参考线</span> ' + historyCompareText(history);

    $$('#count-options .count-btn').forEach(function (b) {
      b.classList.toggle('selected', Number(b.getAttribute('data-count')) === state.count);
    });

    var wrong = LS.get(NORM.KEY.WRONG, []);
    var info = '题库 ' + BANK.count + ' 题 · 五个模块平均抽题';
    if (wrong.length) info += ' · 错题本 ' + wrong.length + ' 道';
    $('#home-wrong').textContent = info;
  }

  /* 历史记录统一取百分制得分：老记录只有 pct，再老只有 earned/max */
  function scoreOf(h) {
    if (h && typeof h.score === 'number') return h.score;
    if (h && typeof h.pct === 'number') return Math.round(h.pct * 100);
    return Math.round((h && h.earned || 0) / (h && h.max || 1) * 100);
  }

  /* 只用“和自己的过去”对比，不做人群比较 */
  function historyCompareText(history) {
    if (!history.length) return '位置按本站固定参考线换算（得分率均值 55%、标准差 17%），不是真实人群样本。完成第一次测试后，这里会显示和你自己上一次的对比。';
    if (history.length === 1) return '位置按本站固定参考线换算，不是真实人群样本。这是第 1 次记录，再做一次就能看到自己的变化。';
    var last = scoreOf(history[0]);
    var prev = history.slice(1, 4);
    var avg = Math.round(prev.reduce(function (s, h) { return s + scoreOf(h); }, 0) / prev.length);
    var diff = last - avg;
    var word = diff === 0 ? '持平' : (diff > 0 ? '高 ' + diff + ' 分' : '低 ' + Math.abs(diff) + ' 分');
    return '最近一次 ' + last + ' 分，与前 ' + prev.length + ' 次平均 ' + avg + ' 分相比' + word +
      '。分档按本站参考线换算，不代表真实人群比例。';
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

  function selectForCategory(cat, plan, total, usedTpl) {
    var chosen = [];
    [1, 2, 3].forEach(function (lv) {
      var pool = shuffle(BANK.pick(cat, lv));
      var need = plan[lv], got = 0;
      pool.forEach(function (q) {
        if (got >= need) return;
        if (q.tpl && usedTpl[q.tpl]) return;
        if (q.tpl) usedTpl[q.tpl] = 1;
        chosen.push(q);
        got++;
      });
      if (got < need) {
        // 该档模板不够时，允许同型题补位，保证卷面结构不塌
        pool.forEach(function (q) {
          if (got >= need) return;
          if (chosen.indexOf(q) >= 0) return;
          chosen.push(q);
          got++;
        });
      }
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
    var usedTpl = {};
    var qs = [];
    CAT_KEYS.forEach(function (cat) { qs = qs.concat(selectForCategory(cat, plan, perCat, usedTpl)); });
    qs = shuffle(qs);
    if (qs.length < count) {
      var used = {};
      qs.forEach(function (q) { used[q.id] = 1; });
      var rest = shuffle(BANK.all).filter(function (q) { return !used[q.id]; });
      // 先用没出现过的模板补位，再用剩下的
      rest.forEach(function (q) {
        if (qs.length >= count) return;
        if (q.tpl && usedTpl[q.tpl]) return;
        if (q.tpl) usedTpl[q.tpl] = 1;
        qs.push(q);
      });
      rest.forEach(function (q) {
        if (qs.length >= count) return;
        if (qs.indexOf(q) >= 0) return;
        qs.push(q);
      });
    }
    return qs.slice(0, count);
  }

  function addWrong(ids) {
    if (!ids || !ids.length) return;
    var wrong = LS.get(NORM.KEY.WRONG, []);
    var seen = {};
    wrong.forEach(function (w) { seen[w.id] = 1; });
    ids.forEach(function (id) {
      if (!id || seen[id]) return;
      wrong.unshift({ id: id, t: Date.now() });
      seen[id] = 1;
    });
    LS.set(NORM.KEY.WRONG, wrong.slice(0, 300));
  }

  /* ---------------- 测试流程 ---------------- */
  function startTest(count) {
    var saved = loadProgress();
    if (saved) {
      modal('有一套没做完的测试',
        '<p>上次（' + fmtDate(saved.startedAt) + '）做到第 ' + (saved.index + 1) + ' / ' + saved.questions.length +
        ' 题，已答 ' + saved.answers.filter(function (a) { return a !== null; }).length + ' 题。</p>' +
        '<p class="note">继续会保留原来的作答和计时；重新开始会放弃上次的进度。</p>', [
          { label: '重新开始', cls: 'ghost', onClick: function () { clearProgress(); beginTest(count); } },
          { label: '继续上次', cls: 'primary', onClick: function () { resumeTest(saved); } }
        ]);
      return;
    }
    beginTest(count);
  }

  function stopTimer() {
    if (state.test && state.test.timer) {
      clearInterval(state.test.timer);
      state.test.timer = null;
    }
  }

  function startTimer() {
    var t = state.test;
    if (!t) return;
    if (t.timer) clearInterval(t.timer);
    $('#test-timer').textContent = fmtTime(t.seconds);
    t.timer = setInterval(function () {
      if (!state.test) return;
      state.test.seconds++;
      $('#test-timer').textContent = fmtTime(state.test.seconds);
      if (state.test.seconds % 15 === 0) saveProgress();
    }, 1000);
  }

  function beginTest(count) {
    stopTimer();
    var questions = buildTest(count);
    var maxPoints = questions.reduce(function (s, q) { return s + q.points; }, 0);
    state.test = {
      count: questions.length,
      questions: questions,
      answers: questions.map(function () { return null; }),
      index: 0,
      maxPoints: maxPoints,
      seconds: 0,
      startedAt: Date.now(),
      timer: null
    };
    $('#test-counter').textContent = '0 / ' + questions.length + ' 已答';
    startTimer();
    buildSheet();
    show('test');
    renderQuestion();
    saveProgress();
  }

  function resumeTest(saved) {
    stopTimer();
    var questions = saved.questions;
    state.test = {
      count: questions.length,
      questions: questions,
      answers: saved.answers,
      index: saved.index,
      maxPoints: questions.reduce(function (s, q) { return s + q.points; }, 0),
      seconds: saved.seconds,
      startedAt: saved.startedAt,
      timer: null
    };
    startTimer();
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
        saveProgress();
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
        saveProgress();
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
    saveProgress();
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
    clearProgress();

    var history = LS.get(NORM.KEY.HISTORY, []);
    history.unshift({
      t: Date.now(), count: t.count, earned: earned, max: t.maxPoints,
      pct: pct, score: Math.round(pct * 100), index: ev.index, percentile: ev.percentile, seconds: t.seconds
    });
    LS.set(NORM.KEY.HISTORY, history.slice(0, 20));

    addWrong(t.questions.filter(function (q, i) { return t.answers[i] !== q.answer; })
      .map(function (q) { return q.id; }));

    renderResult(t, { earned: earned, correct: correct, pct: pct, ev: ev, perCat: perCat });
    show('result');
    state.test = null;
  }

  /* ---------------- 结果页 ---------------- */
  function renderResult(t, r) {
    var ev = r.ev;

    var wrongItems = [];
    t.questions.forEach(function (q, i) {
      if (t.answers[i] !== q.answer) wrongItems.push({ q: q, i: i, picked: t.answers[i] });
    });

    var html = '';
    var score100 = Math.round(r.pct * 100);
    var avgSec = t.count ? Math.round(t.seconds / t.count) : 0;
    html += '<div class="result-hero card">';
    html += '<div class="rh-left">';
    html += '<div class="score-lbl">得分（百分制）</div>';
    html += '<div class="score-big">' + score100 + '<span>/100</span></div>';
    html += '<div class="score-sub">正确 ' + r.correct + '/' + t.count + ' 题 · 用时 ' + fmtTime(t.seconds) +
      ' · 平均每题 ' + avgSec + ' 秒</div>';
    html += '<div class="score-note">计分：每题按难度 1 / 2 / 3 分加权，本次 ' + r.earned + '/' + t.maxPoints +
      ' 分，换算成百分制为 ' + score100 + ' 分（四舍五入）。</div>';
    html += '</div>';
    html += '<div class="rh-right">';
    html += '<div class="band-big tag-band-' + ev.band.key + '">' + ev.band.label + '</div>';
    html += '<div class="idx-label">本站参考线分档</div>';
    html += '</div>';
    html += '</div>';

    html += '<div class="result-top-actions">';
    html += '<button type="button" class="btn primary" id="btn-again-top">再测一次</button>';
    html += '<button type="button" class="btn" id="btn-to-practice-top">去通关练习</button>';
    if (wrongItems.length) {
      html += '<button type="button" class="btn ghost" id="btn-jump-wrong">看错题解析（' + wrongItems.length + '）</button>';
    }
    html += '</div>';

    html += '<div class="card">';
    html += '<div class="card-title">这代表什么 <span class="tag">本站参考线</span></div>';
    html += '<div class="band-line"><strong class="band-name tag-band-' + ev.band.key + '">' + ev.band.label + '</strong>' +
      '<span class="band-note">参考指数 ' + ev.index + '（100 为均值）</span></div>';
    html += '<div class="pct-track"><div class="pct-fill" style="width:' + Math.max(2, ev.percentile) + '%"></div></div>';
    html += '<div class="pct-scale"><span>偏低</span><span>参考中线</span><span>偏高</span></div>';
    html += '<p class="note">' + ev.band.text + '</p>';
    html += '<p class="note muted">位置按本站固定参考线（得分率均值 55%、标准差 17%）换算，只用于和自己对比，不代表真实人群比例，也不等同于标准化测验的百分位。</p>';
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
    html += '<div class="card" id="result-wrong">';
    html += '<div class="card-title">错题解析 <span class="tag">共 ' + wrongItems.length + ' 题</span></div>';
    if (!wrongItems.length) {
      html += '<p class="muted">本次全部答对，没有错题。</p>';
    } else {
      var wcnt = {};
      CAT_KEYS.forEach(function (k) { wcnt[k] = 0; });
      wrongItems.forEach(function (it) { wcnt[it.q.cat]++; });
      html += '<div class="chips filter-row">';
      html += '<button type="button" class="chip-btn active" data-filter="all">全部 ' + wrongItems.length + '</button>';
      CAT_KEYS.forEach(function (k) {
        if (wcnt[k]) {
          html += '<button type="button" class="chip-btn" data-filter="' + k + '">' + CATS[k].name + ' ' + wcnt[k] + '</button>';
        }
      });
      html += '</div>';
      html += '<p class="note">每题都给出正确答案、推导过程和方法提示，建议先看懂再去做同类练习。</p>';
      wrongItems.forEach(function (it) {
        var q = it.q;
        html += '<details class="wrong-item" data-cat="' + q.cat + '">';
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

    $('#btn-again').addEventListener('click', function () { startTest(t.count); });
    $('#btn-again-top').addEventListener('click', function () { startTest(t.count); });
    $('#btn-to-practice-top').addEventListener('click', function () { renderPractice(); show('practice'); });
    var jw = $('#btn-jump-wrong');
    if (jw) {
      jw.addEventListener('click', function () {
        var sec = $('#result-wrong');
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    bindCatFilter('#view-result');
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

  /* 错题按模块筛选 */
  function bindCatFilter(rootSel) {
    var chips = $$(rootSel + ' .filter-row .chip-btn');
    if (!chips.length) return;
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        chips.forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        $$(rootSel + ' .wrong-item').forEach(function (d) {
          var show = (f === 'all' || d.getAttribute('data-cat') === f);
          d.style.display = show ? '' : 'none';
        });
      });
    });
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
      var bc = {};
      CAT_KEYS.forEach(function (k) { bc[k] = 0; });
      valid.forEach(function (w) { bc[byId[w.id].cat]++; });
      html += '<div class="chips filter-row">';
      html += '<button type="button" class="chip-btn active" data-filter="all">全部 ' + valid.length + '</button>';
      CAT_KEYS.forEach(function (k) {
        if (bc[k]) html += '<button type="button" class="chip-btn" data-filter="' + k + '">' + CATS[k].name + ' ' + bc[k] + '</button>';
      });
      html += '</div>';
      html += '<p class="note">错题按时间倒序排列，点开可看原题、正确答案和解析' + (valid.length > 60 ? '；下面按最近的 60 道显示' : '') + '。</p>';
      valid.slice(0, 60).forEach(function (w, idx) {
        var q = byId[w.id];
        html += '<details class="wrong-item" data-cat="' + q.cat + '">';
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
    bindCatFilter('#view-practice');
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
        else { run.wrongIds.push(q.id); addWrong([q.id]); }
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
    $('#btn-quit').addEventListener('click', function () {
      var touched = run.index > 0 || run.submitted || run.correct > 0;
      if (!touched) { renderPractice(); show('practice'); return; }
      modal('退出本关？', '<p>本关已答的进度不会保留；答错的题已经记进错题本。</p>', [
        { label: '继续答题', cls: 'ghost' },
        { label: '退出本关', cls: 'primary', onClick: function () { renderPractice(); show('practice'); } }
      ]);
    });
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
  function goNav(v) {
    if (v === 'practice') { renderPractice(); show('practice'); return; }
    if (v === 'home') { renderHome(); show('home'); return; }
    show(v);
  }

  function bindNav() {
    $$('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-nav');
        if (state.view === 'test' && state.test && v !== 'test') {
          saveProgress();
          modal('离开这次测试？',
            '<p>已作答的题目和计时会保存在这台设备上，下次打开可以接着做。</p>', [
              { label: '继续答题', cls: 'ghost' },
              { label: '保存并离开', cls: 'primary', onClick: function () { saveProgress(); stopTimer(); goNav(v); } }
            ]);
          return;
        }
        goNav(v);
      });
    });
    var clearBtn = $('#btn-clear-data');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        modal('清空本站记录',
          '<p>历史成绩、未交卷进度、通关进度和错题本都会被删除，且无法恢复。</p>',
          [{ label: '取消', cls: 'ghost' }, {
            label: '确认清空', cls: 'primary',
            onClick: function () {
              [NORM.KEY.SAMPLES, NORM.KEY.HISTORY, NORM.KEY.PRACTICE, NORM.KEY.WRONG, KEY_PROGRESS].forEach(function (k) {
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

    var saved = loadProgress();
    if (saved) {
      modal('上次有一套没做完的测试',
        '<p>' + fmtDate(saved.startedAt) + ' 开始的那套 ' + saved.questions.length + ' 题测试，做到第 ' + (saved.index + 1) + ' / ' +
        saved.questions.length + ' 题，已答 ' + saved.answers.filter(function (a) { return a !== null; }).length + ' 题。</p>' +
        '<p class="note">继续会保留原来的作答和计时。</p>', [
          { label: '先不管', cls: 'ghost' },
          { label: '继续作答', cls: 'primary', onClick: function () { resumeTest(saved); } }
        ]);
    }
  });
})();
