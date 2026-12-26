/* 找规律题库：手工精编序列 + 程序生成序列（可持续扩充） */
(function (global) {
  'use strict';
  var list = [];

  list.push(Q('seq', 1, '2，4，6，8，？',
    ['9', '10', '11', '12'], 1,
    '相邻两项都相差 2，是公差为 2 的等差数列，下一项 8 + 2 = 10。',
    '先看相邻两项的差是否固定。'));

  list.push(Q('seq', 1, '1，3，9，27，？',
    ['54', '64', '81', '108'], 2,
    '后一项都是前一项的 3 倍：1×3=3，3×3=9，9×3=27，下一项 27×3=81。',
    '差看不出规律时，改看相邻两项的比值。'));

  list.push(Q('seq', 1, '1，4，9，16，？',
    ['20', '24', '25', '36'], 2,
    '这些数分别是 1²、2²、3²、4²，下一项是 5² = 25。',
    '熟记平方数 1、4、9、16、25、36、49、64、81、100。'));

  list.push(Q('seq', 1, '2，3，5，8，12，？',
    ['15', '16', '17', '20'], 2,
    '相邻两项的差依次是 1、2、3、4，下一个差应为 5，所以 12 + 5 = 17。',
    '差在变化时，观察差本身是不是等差数列。'));

  list.push(Q('seq', 1, 'A，C，E，G，？',
    ['H', 'I', 'J', 'K'], 1,
    '字母表顺序中每次跳过 1 个字母：A（跳过 B）C（跳过 D）E（跳过 F）G（跳过 H）I，所以是 I。',
    '字母序列先换成序号 1—26，再找数字规律。'));

  list.push(Q('seq', 2, '1，8，27，64，？',
    ['100', '121', '125', '216'], 2,
    '分别是 1³、2³、3³、4³，下一项 5³ = 125。',
    '增长很快时优先考虑立方、平方或倍数关系。'));

  list.push(Q('seq', 2, '1，1，2，3，5，8，？',
    ['11', '12', '13', '15'], 2,
    '从第三项起，每一项等于前两项之和：1+1=2，1+2=3，2+3=5，3+5=8，下一项 5+8=13。',
    '这是斐波那契数列；看到开头两个 1 就要留意。'));

  list.push(Q('seq', 2, '2，6，12，20，30，？',
    ['36', '40', '42', '56'], 2,
    '分别是 1×2、2×3、3×4、4×5、5×6，下一项是 6×7 = 42；也可看作差 4、6、8、10 再加 12。',
    '相邻乘积形式 n(n+1) 常出现在这类数列中。'));

  list.push(Q('seq', 2, '3，7，15，31，？',
    ['47', '55', '63', '64'], 2,
    '每一项都是前一项乘 2 再加 1：3×2+1=7，7×2+1=15，15×2+1=31，下一项 31×2+1=63。',
    '接近 2 的整数次方（4、8、16、32）时，试“乘 2 加减一个数”。'));

  list.push(Q('seq', 2, '1，4，2，5，3，6，？',
    ['4', '7', '8', '9'], 0,
    '奇数位是 1、2、3、4，偶数位是 4、5、6。第 7 项回到奇数位序列，应为 4。',
    '数值忽大忽小时，把奇偶位置拆成两列分别看。'));

  list.push(Q('seq', 3, '1，2，9，64，？',
    ['125', '256', '625', '1024'], 2,
    '分别是 1¹、2²、3³、4⁴，下一项是 5⁵ = 625。',
    '底数和指数同时递增是常见的高难规律。'));

  list.push(Q('seq', 3, '2，12，36，80，150，？',
    ['210', '252', '280', '300'], 1,
    '每一项都是 n³ + n²：1+1=2，8+4=12，27+9=36，64+16=80，125+25=150，下一项 216+36=252。',
    '增长快且不是整倍数时，尝试“立方 + 平方”这类组合。'));

  list.push(Q('seq', 3, '1，3，8，19，42，？',
    ['63', '84', '89', '90'], 2,
    '规律是“乘 2 后依次加 1、2、3、4、5”：1×2+1=3，3×2+2=8，8×2+3=19，19×2+4=42，下一项 42×2+5=89。',
    '乘法规律中附加数在递增，要把附加数也当成数列看。'));

  list.push(Q('seq', 3, '4，7，13，25，49，？',
    ['73', '97', '99', '121'], 1,
    '每一项是前一项乘 2 再减 1：4×2-1=7，7×2-1=13，13×2-1=25，25×2-1=49，下一项 49×2-1=97。',
    '注意“乘 2 减 1”与“乘 2 加 1”只差一个符号，结果差别很大。'));

  list.push(Q('seq', 3, '1，2，5，26，？',
    ['52', '145', '677', '702'], 2,
    '后一项是前一项的平方加 1：1²+1=2，2²+1=5，5²+1=26，下一项 26²+1=677。',
    '出现 26、677 这类“突兀”的大数，往往是从平方来的。'));

  list.push(Q('seq', 3, '2，3，10，15，26，35，？',
    ['44', '48', '50', '52'], 2,
    '拆成两列：奇数位是 n²+1（1²+1=2，3²+1=10，5²+1=26，7²+1=50），偶数位是 n²-1（2²-1=3，4²-1=15，6²-1=35）。第 7 项是 50。',
    '先按奇偶拆列，再分别套平方规律，是高难题的常用解法。'));

  /* ---------------- 程序生成：数字序列 ---------------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  function buildOptions(ans, extras) {
    var pool = [], seen = {};
    function push(v) {
      if (v === ans) return;
      if (v <= 0) return;
      if (seen[v]) return;
      seen[v] = 1;
      pool.push(v);
    }
    (extras || []).forEach(push);
    var guard = 0;
    while (pool.length < 3 && guard < 60) {
      push(ans + ri(1, 6) * (Math.random() < 0.5 ? 1 : -1));
      push(ans + ri(2, 12));
      guard++;
    }
    var opts = pool.slice(0, 3).concat([ans]);
    // 打乱
    for (var i = opts.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = opts[i]; opts[i] = opts[j]; opts[j] = t;
    }
    return { options: opts.map(String), answer: opts.indexOf(ans) };
  }

  function addSeq(level, stem, answer, extras, explain, tip) {
    var o = buildOptions(answer, extras);
    if (o.answer < 0) return;
    list.push(Q('seq', level, stem, o.options, o.answer, explain, tip));
  }

  function genArith(level) {
    var a = level === 1 ? ri(2, 12) : ri(10, 40);
    var d = level === 1 ? ri(2, 9) : ri(3, 15);
    var terms = [];
    for (var i = 0; i < 5; i++) terms.push(a + i * d);
    var ans = a + 5 * d;
    addSeq(level, terms.join('，') + '，？', ans, [ans - d, ans + d, terms[4]],
      '相邻两项的差都是 ' + d + '，这是公差为 ' + d + ' 的等差数列，下一项是 ' + terms[4] + ' + ' + d + ' = ' + ans + '。',
      '相邻差固定，直接用“末项 + 公差”。');
  }

  function genGeo(level) {
    var a = ri(1, 4);
    var r = level >= 3 ? ri(3, 5) : 2;
    var terms = [];
    for (var i = 0; i < 5; i++) terms.push(a * Math.pow(r, i));
    var ans = a * Math.pow(r, 5);
    addSeq(level, terms.join('，') + '，？', ans, [ans / r, ans * r, terms[4] + r],
      '后一项都是前一项的 ' + r + ' 倍（公比 ' + r + '），下一项是 ' + terms[4] + ' × ' + r + ' = ' + ans + '。',
      '比值固定就用“末项 × 公比”。');
  }

  function genSquare(level) {
    var s = level === 1 ? ri(1, 4) : ri(4, 9);
    var terms = [];
    for (var i = 0; i < 5; i++) terms.push(Math.pow(s + i, 2));
    var ans = Math.pow(s + 5, 2);
    addSeq(level, terms.join('，') + '，？', ans, [ans - 1, ans + 2, terms[4] + 2 * s],
      '这些数分别是 ' + s + '² 到 ' + (s + 4) + '²，下一项是 ' + (s + 5) + '² = ' + ans + '。',
      '平方数列的相邻差是连续奇数，可用来快速验证。');
  }

  function genDiffGrow(level) {
    var a = ri(2, 9), d = ri(1, 5), k = ri(2, 4);
    var terms = [a], diff = d;
    for (var i = 0; i < 4; i++) {
      a = a + diff;
      terms.push(a);
      diff += k;
    }
    var ans = a + diff;
    addSeq(level, terms.join('，') + '，？', ans, [a + diff - k, ans + k, a + 2 * diff],
      '相邻两项的差依次是 ' + d + '、' + (d + k) + '、' + (d + 2 * k) + '、' + (d + 3 * k) + '，差每次增加 ' + k + '，下一个差是 ' + diff + '，所以 ' + a + ' + ' + diff + ' = ' + ans + '。',
      '差在稳定变大时，把差值单独排成数列看。');
  }

  function genInterleave(level) {
    var x = ri(1, 6), d1 = ri(2, 5), y = ri(10, 20), d2 = ri(2, 6);
    var terms = [x, y, x + d1, y + d2, x + 2 * d1];
    var ans = y + 2 * d2;
    addSeq(level, terms.join('，') + '，？', ans, [x + 3 * d1, ans + d2, ans - d2],
      '拆成两列看：奇数位是 ' + x + '、' + (x + d1) + '、' + (x + 2 * d1) + '（每次 +' + d1 + '）；偶数位是 ' + y + '、' + (y + d2) + '（每次 +' + d2 + '）。第 6 项属于偶数位，应为 ' + (y + d2) + ' + ' + d2 + ' = ' + ans + '。',
      '数值一大一小交替出现，先按奇偶位置拆列。');
  }

  function genMulPlus(level) {
    var a = ri(1, 4), c = 1;
    var terms = [a];
    for (var i = 0; i < 4; i++) {
      a = a * 2 + c;
      terms.push(a);
      c++;
    }
    var ans = a * 2 + c;
    addSeq(level, terms.join('，') + '，？', ans, [a * 2 + c - 1, a * 2, a * 3 + 1],
      '规律是“乘 2 后依次加 1、2、3、4、5”：' + terms.join(' → ') + '，下一项是 ' + a + ' × 2 + ' + c + ' = ' + ans + '。',
      '乘 2 类规律要盯住加数是否在递增。');
  }

  var i;
  for (i = 0; i < 8; i++) { genArith(1); genSquare(1); }
  for (i = 0; i < 7; i++) { genArith(2); genGeo(2); genDiffGrow(2); }
  for (i = 0; i < 6; i++) { genInterleave(3); genMulPlus(3); genGeo(3); }

  global.BANK_SEQ = list;
})(window);
