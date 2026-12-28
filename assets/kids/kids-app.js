/* 儿童版逻辑：选年龄 → 10 题一局（每题即时反馈）→ 星星与家长小贴士
   纯静态、无网络请求；只有图形由 figures.js 渲染 */
(function (global) {
  'use strict';

  var F = global.FIG;
  var KB = global.KIDS_BANK;
  var KEY = 'kids_record_v1';
  var SESSION = 10;

  var state = {
    age: 1,
    queue: [],
    index: 0,
    picked: null,
    correct: 0,
    startedAt: 0,
    locked: false
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function isFigOpts(opts) { return opts && typeof opts[0] === 'object'; }

  /* ---------- 本地记录 ---------- */
  function readRecord() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || '{}');
      return r && typeof r === 'object' ? r : {};
    } catch (e) { return {}; }
  }
  function writeRecord(r) {
    try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { /* 隐私模式忽略 */ }
  }

  /* ---------- 页面切换 ---------- */
  function show(id) {
    $$('.kview').forEach(function (v) { v.classList.add('hidden'); });
    var el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  /* ---------- 朗读 ---------- */
  function canSpeak() {
    return typeof global.speechSynthesis !== 'undefined' && typeof global.SpeechSynthesisUtterance !== 'undefined';
  }
  function speak(text) {
    if (!canSpeak()) return;
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 0.92;
      global.speechSynthesis.speak(u);
    } catch (e) { /* 不支持就忽略 */ }
  }
  function stopSpeak() {
    if (canSpeak()) { try { global.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  }

  /* ---------- 首页 ---------- */
  function ageIcon(key) {
    if (key === 1) return F.render(F.fig([F.d([[26, 26], [50, 50], [74, 74]], 10)]));
    if (key === 2) return F.render(F.fig([F.a(50, 50, 90, 62)]));
    return F.render(F.polyFig(5, false));
  }

  function renderHome() {
    var rec = readRecord();
    var html = '';
    html += '<div class="k-hero">';
    html += '<h1>想一想，玩一玩</h1>';
    html += '<p>10 道小题，一题一题来。答完马上告诉你为什么，不排名、不打分。</p>';
    html += '</div>';

    html += '<div class="k-ages">';
    KB.ages.forEach(function (a) {
      var r = rec[a.key] || {};
      var times = r.times || 0;
      var best = typeof r.best === 'number' ? r.best : null;
      html += '<button type="button" class="k-age" data-age="' + a.key + '">';
      html += '<span class="k-age-main">';
      html += '<span class="k-age-label">' + a.label + '</span>';
      html += '<span class="k-age-sub">' + a.sub + ' · ' + a.note + '</span>';
      html += '<span class="k-age-meta">' + (times ? '玩过 ' + times + ' 次' + (best !== null ? ' · 最多答对 ' + best + ' 题' : '') : '还没玩过') + '</span>';
      html += '</span>';
      html += '<span class="k-age-ico">' + ageIcon(a.key) + '</span>';
      html += '</button>';
    });
    html += '</div>';

    html += '<details class="k-parent">';
    html += '<summary>给家长：这个版本是怎么设计的</summary>';
    html += '<ul>';
    html += '<li>按年龄分三档，全部是图形题：形状、方向、大小、实心空心、里面外面和变化规律，不用会数数，也不用会加减乘除，不考识字和生活常识。</li>';
    html += '<li>每档 30 题，每局随机抽 10 题、按由易到难出；题干都很短，选项最多 4 个，答错立刻讲一句白话解析。</li>';
    html += '<li>没有倒计时、没有排名、没有百分位，也不和别的孩子比；只记录「玩过几次、最多答对几题」。</li>';
    html += '<li>题目里带朗读按钮（浏览器支持时可用），识字少的孩子可以听着做。</li>';
    html += '<li>建议一次只玩一局（约 4—6 分钟），做完让孩子用自己的话说一遍理由，比答对更重要。</li>';
    html += '</ul>';
    html += '<p class="k-muted">这里是练习工具，不是智力测验，也不能用来判断孩子聪明不聪明。</p>';
    html += '</details>';

    $('#k-home .k-inner').innerHTML = html;
    $$('#k-home .k-age').forEach(function (b) {
      b.addEventListener('click', function () { startGame(Number(b.getAttribute('data-age'))); });
    });
    show('k-home');
  }

  /* ---------- 开局 ---------- */
  function startGame(age) {
    var pool = KB.byAge(age).slice();
    if (!pool.length) return;
    // 保留出题顺序（由易到难），随机去掉几道，保证每次都略有不同
    var keep = Math.min(SESSION, pool.length);
    var idx = pool.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    var drop = {};
    idx.slice(keep).forEach(function (k) { drop[k] = 1; });
    state.queue = pool.filter(function (_, i) { return !drop[i]; });
    state.age = age;
    state.index = 0;
    state.correct = 0;
    state.picked = null;
    state.locked = false;
    state.startedAt = Date.now();
    renderQuestion();
    show('k-play');
  }

  /* ---------- 答题 ---------- */
  function renderDots() {
    var html = '';
    state.queue.forEach(function (_, i) {
      var cls = 'k-dot' + (i < state.index ? ' done' : '') + (i === state.index ? ' now' : '');
      html += '<span class="' + cls + '"></span>';
    });
    $('#k-play .k-dots').innerHTML = html;
  }

  function renderQuestion() {
    var q = state.queue[state.index];
    if (!q) { finish(); return; }
    renderDots();
    state.picked = null;
    state.locked = false;

    var html = '';
    html += '<div class="k-qhead"><span class="k-qno">第 ' + (state.index + 1) + ' 题</span>';
    if (canSpeak()) html += '<button type="button" class="k-speak" id="k-speak">读一遍</button>';
    html += '</div>';
    html += '<div class="k-stem">' + esc(q.stem) + '</div>';
    if (q.stemFig) html += '<div class="k-fig">' + F.render(q.stemFig) + '</div>';

    var figOpts = isFigOpts(q.options);
    html += '<div class="k-opts' + (figOpts ? ' k-opts-fig' + (q.options.length === 3 ? ' k-opts-fig3' : '') : '') + '">';
    q.options.forEach(function (op, i) {
      html += '<button type="button" class="k-opt" data-i="' + i + '">';
      html += '<span class="k-badge">' + 'ABCD'[i] + '</span>';
      if (figOpts) html += '<span class="k-opt-fig">' + F.render(op) + '</span>';
      else html += '<span class="k-opt-text">' + esc(op) + '</span>';
      html += '</button>';
    });
    html += '</div>';
    html += '<div class="k-feedback hidden" id="k-feedback"></div>';
    html += '<div class="k-actions"><button type="button" class="k-next hidden" id="k-next">下一题</button></div>';

    $('#k-play .k-card').innerHTML = html;

    $$('#k-play .k-opt').forEach(function (b) {
      b.addEventListener('click', function () { pick(Number(b.getAttribute('data-i'))); });
    });
    var sp = $('#k-speak');
    if (sp) {
      sp.addEventListener('click', function () {
        var t = q.stem;
        if (!isFigOpts(q.options)) {
          t += '。选项：' + q.options.map(function (o, i) { return 'ABCD'[i] + '，' + o; }).join('；');
        }
        speak(t);
      });
    }
    var nx = $('#k-next');
    if (nx) nx.addEventListener('click', next);
  }

  function pick(i) {
    if (state.locked) return;
    state.locked = true;
    stopSpeak();
    var q = state.queue[state.index];
    var right = (i === q.answer);
    state.picked = i;
    if (right) state.correct++;

    $$('#k-play .k-opt').forEach(function (b) {
      var bi = Number(b.getAttribute('data-i'));
      b.disabled = true;
      if (bi === q.answer) b.classList.add('right');
      else if (bi === i) b.classList.add('wrong');
    });

    var fb = $('#k-feedback');
    fb.classList.remove('hidden');
    fb.classList.add(right ? 'ok' : 'bad');
    var html = '';
    html += '<div class="k-fb-title">' + (right ? '答对啦！' : '差一点点～') + '</div>';
    if (right) {
      html += '<div class="k-fb-body">' + q.explain + '</div>';
    } else {
      var ansText = isFigOpts(q.options) ? '看上面标绿的那个' : esc(q.options[q.answer]);
      html += '<div class="k-fb-body"><strong>正确答案：' + ansText + '</strong><br>' + q.explain + '</div>';
    }
    if (q.tip) html += '<div class="k-tip">小窍门：' + q.tip + '</div>';
    fb.innerHTML = html;

    var nx = $('#k-next');
    nx.classList.remove('hidden');
    nx.textContent = (state.index + 1 >= state.queue.length) ? '看看结果' : '下一题';
    if (right && canSpeak()) speak(q.explain);
  }

  function next() {
    state.index++;
    if (state.index >= state.queue.length) { finish(); return; }
    renderQuestion();
  }

  /* ---------- 结果 ---------- */
  function stars(correct, total) {
    var rate = total ? correct / total : 0;
    if (rate >= 0.9) return 3;
    if (rate >= 0.7) return 2;
    return 1;
  }

  function finish() {
    stopSpeak();
    var total = state.queue.length;
    var c = state.correct;
    var st = stars(c, total);
    var mins = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));

    var rec = readRecord();
    var r = rec[state.age] || {};
    r.times = (r.times || 0) + 1;
    r.best = Math.max(typeof r.best === 'number' ? r.best : 0, c);
    r.lastAt = Date.now();
    rec[state.age] = r;
    writeRecord(rec);

    var ageInfo = KB.ages.filter(function (a) { return a.key === state.age; })[0] || {};

    var html = '';
    html += '<div class="k-done-card">';
    html += '<div class="k-stars">' + new Array(st + 1).join('★') + '<span>' + new Array(4 - st).join('★') + '</span></div>';
    html += '<h1>答对了 ' + c + ' / ' + total + ' 题</h1>';
    html += '<p class="k-muted">这一局用了约 ' + mins + ' 分钟 · ' + (ageInfo.label || '') + '</p>';
    html += '<p class="k-cheer">' + (st === 3 ? '太厉害了，几乎全对！' : st === 2 ? '很不错，再玩一局试试。' : '慢慢来，第一遍能坐下来做完就已经很棒。') + '</p>';
    html += '</div>';

    html += '<div class="k-tips">';
    html += '<h2>给家长的三句话</h2>';
    html += '<ul>';
    if (state.age === 1) {
      html += '<li>4—5 岁不追求做对多少，能安静坐 5 分钟、愿意说出「为什么」就已经达标。</li>';
      html += '<li>错的题用实物摆一遍更快：拿积木、豆子、手指都行。</li>';
      html += '<li>不要在做的过程中纠正，做完一次性讲，讲完就收。</li>';
    } else if (state.age === 2) {
      html += '<li>6—7 岁的关键是从「数」过渡到「找规律」，让孩子先说规律，再说答案。</li>';
      html += '<li>如果数列题卡住，先用积木摆出前三个数，让他自己接下去。</li>';
      html += '<li>每天一局就够，做多了会烦；连续几天情绪不好就先停。</li>';
    } else {
      html += '<li>8—9 岁开始有推理链条，错题请让他把自己的思路讲一遍，再对照解析找断点。</li>';
      html += '<li>答对但说不出理由，也算没真正掌握，可以再讲一遍。</li>';
      html += '<li>这类题和学校成绩不完全对应，别用它给孩子下结论。</li>';
    }
    html += '</ul>';
    html += '</div>';

    html += '<div class="k-done-actions">';
    html += '<button type="button" class="k-btn primary" id="k-again">再玩一局</button>';
    html += '<button type="button" class="k-btn" id="k-switch">换个年龄</button>';
    html += '</div>';

    $('#k-play .k-card').innerHTML = html;
    $('#k-play .k-dots').innerHTML = '';
    $('#k-again').addEventListener('click', function () { startGame(state.age); });
    $('#k-switch').addEventListener('click', function () { renderHome(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderHome();
    var back = $('#k-back');
    if (back) {
      back.addEventListener('click', function () {
        stopSpeak();
        renderHome();
      });
    }
  });
})(window);
