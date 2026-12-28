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

  /* ---------------- 程序生成：按固定参数表生成（结果可复现，题量固定） ---------------- */
  function buildOptions(ans, extras) {
    var pool = [ans], seen = {};
    seen[ans] = 1;
    function push(v) {
      if (v === ans || seen[v] || v <= 0 || !isFinite(v) || Math.round(v) !== v) return;
      seen[v] = 1;
      pool.push(v);
    }
    (extras || []).forEach(push);
    var deltas = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30];
    for (var i = 0; i < deltas.length && pool.length < 4; i++) {
      push(ans + deltas[i]);
      push(ans - deltas[i]);
      push(ans * 2);
    }
    return pool.length < 4 ? null : pool.slice(0, 4).map(String);
  }

  function addSeq(level, stem, ans, extras, explain, tip) {
    var opts = buildOptions(ans, extras);
    if (!opts) return;
    list.push(Q('seq', level, stem, opts, 0, explain, tip));
  }

  function seqText(terms) { return terms.join('，') + '，？'; }

  // 等差数列
  function genArith(level, a, d) {
    var terms = [], i;
    for (i = 0; i < 5; i++) terms.push(a + i * d);
    var ans = a + 5 * d;
    addSeq(level, seqText(terms), ans, [ans - d, ans + d, terms[4]],
      '相邻两项的差都是 ' + d + '，这是公差为 ' + d + ' 的等差数列，下一项 = ' + terms[4] + ' + ' + d + ' = ' + ans + '。',
      '相邻差固定时，直接“末项 + 公差”；公差可以是正数，也可以是负数。');
  }

  // 等比数列
  function genGeo(level, a, r) {
    var terms = [], i;
    for (i = 0; i < 5; i++) terms.push(a * Math.pow(r, i));
    var ans = a * Math.pow(r, 5);
    addSeq(level, seqText(terms), ans, [ans / r, ans * 2, terms[4] + r],
      '后一项都是前一项的 ' + r + ' 倍（公比 ' + r + '）：' + terms[4] + ' × ' + r + ' = ' + ans + '。',
      '差看不出规律时改看比值，比值固定就是等比数列。');
  }

  // 平方数列
  function genSquare(level, s) {
    var terms = [], i;
    for (i = 0; i < 5; i++) terms.push(Math.pow(s + i, 2));
    var ans = Math.pow(s + 5, 2);
    addSeq(level, seqText(terms), ans, [ans - 1, ans + 2, terms[4] + 2 * s],
      '这些数分别是 ' + s + '² 到 ' + (s + 4) + '²，下一项是 ' + (s + 5) + '² = ' + ans + '。平方数相邻两项的差是连续奇数。',
      '熟记 1—20 的平方，平方数列一眼就能认出来。');
  }

  // 差递增
  function genDiffGrow(level, a, d, k) {
    var terms = [a], diff = d, i;
    for (i = 0; i < 4; i++) { a = a + diff; terms.push(a); diff += k; }
    var ans = a + diff;
    var ds = [d, d + k, d + 2 * k, d + 3 * k, d + 4 * k];
    addSeq(level, seqText(terms), ans, [a + diff - k, ans + k, a + 2 * diff],
      '相邻两项的差依次是 ' + ds.slice(0, 5).join('、') + '，差本身每次增加 ' + k + '，所以最后一个差是 ' + diff +
      '，下一项 = ' + a + ' + ' + diff + ' = ' + ans + '。',
      '把“差值”单独排成一列看，很多复杂数列就变成简单的等差数列。');
  }

  // 奇偶两列交错
  function genInterleave(level, x, d1, y, d2) {
    var terms = [x, y, x + d1, y + d2, x + 2 * d1];
    var ans = y + 2 * d2;
    addSeq(level, seqText(terms), ans, [x + 3 * d1, ans + d2, ans - d2],
      '拆成两列：奇数位 ' + x + '、' + (x + d1) + '、' + (x + 2 * d1) + '（每次 +' + d1 + '）；偶数位 ' + y + '、' +
      (y + d2) + '（每次 +' + d2 + '）。第 6 项在偶数位，应为 ' + (y + d2) + ' + ' + d2 + ' = ' + ans + '。',
      '数值一大一小交替出现，先按奇偶位置拆成两列分别找规律。');
  }

  // 乘 2 再加递增数
  function genMulPlus(level, a, c, k) {
    var terms = [a], i;
    for (i = 0; i < 4; i++) { a = a * 2 + c; terms.push(a); c += k; }
    var ans = a * 2 + c;
    addSeq(level, seqText(terms), ans, [a * 2 + c - 1, a * 2, a * 3 + 1],
      '规律是“乘 2 再依次加上一个递增的数（每次多加 ' + k + '）”：' + terms.join(' → ') +
      '，下一项 = ' + a + ' × 2 + ' + c + ' = ' + ans + '。',
      '乘 2 类规律一定要盯住“加的那个数”是否在递增。');
  }

  // 立方数列
  function genCube(level, s) {
    var terms = [], i;
    for (i = 0; i < 5; i++) terms.push(Math.pow(s + i, 3));
    var ans = Math.pow(s + 5, 3);
    addSeq(level, seqText(terms), ans, [ans - 1, ans + 2, terms[4] + 3 * s * s],
      '这些数分别是 ' + s + '³ 到 ' + (s + 4) + '³，下一项是 ' + (s + 5) + '³ = ' + ans + '。',
      '增长特别快（几十、几百地跳）时，优先怀疑立方或乘方。');
  }

  // 阶乘
  function genFact(level, start) {
    var terms = [], v = 1, i;
    for (i = 1; i < start; i++) v *= i;
    for (i = 0; i < 5; i++) { v *= (start + i); terms.push(v); }
    var ans = v * (start + 5);
    addSeq(level, seqText(terms), ans, [ans - 1, ans + 10, terms[4] * (start + 4)],
      '从 ' + start + '! 开始的阶乘数列：' + start + '! = ' + terms[0] + '，' + (start + 1) + '! = ' + terms[1] +
      '……每一项都是前一项乘以逐渐增大的整数，下一项 = ' + terms[4] + ' × ' + (start + 5) + ' = ' + ans + '。',
      '阶乘数列的典型特征是“倍数越来越大”，2 倍、3 倍、4 倍依次出现。');
  }

  // n²+1
  function genSquarePlus(level, s) {
    var terms = [], i;
    for (i = 0; i < 5; i++) terms.push(Math.pow(s + i, 2) + 1);
    var ans = Math.pow(s + 5, 2) + 1;
    addSeq(level, seqText(terms), ans, [ans - 1, ans + 1, Math.pow(s + 5, 2)],
      '各项都是“完全平方数加 1”：' + s + '²+1、' + (s + 1) + '²+1 …，下一项 = ' + (s + 5) + '² + 1 = ' + ans + '。',
      '看到 2、5、10、17 这类“平方数附近”的数，先试着减 1 或加 1 还原平方。');
  }

  // n³+n²
  function genN3N2(level, s) {
    var terms = [], i;
    for (i = 0; i < 5; i++) {
      var n = s + i;
      terms.push(n * n * n + n * n);
    }
    var m = s + 5;
    var ans = m * m * m + m * m;
    addSeq(level, seqText(terms), ans, [ans - 2 * m, ans + m, ans - 1],
      '每一项都是 n³ + n² = n²(n+1)：' + terms.join('、') + '，下一项 n = ' + m + ' 时是 ' + ans + '。',
      '增长快又不是整倍数时，把数拆成“立方 + 平方”这类组合去试。');
  }


  // 三角数（1、3、6、10、15……）
  function genTri(level, s) {
    var terms = [], i;
    for (i = 0; i < 5; i++) terms.push((s + i) * (s + i + 1) / 2);
    var ans = (s + 5) * (s + 6) / 2;
    addSeq(level, seqText(terms), ans, [ans - 1, ans + 2, terms[4] + s],
      '第 n 项是 1 + 2 + … + n = n(n+1)/2（三角数）：' + terms.join('、') + '，下一项 = ' + (s + 5) + ' × ' +
      (s + 6) + ' ÷ 2 = ' + ans + '。相邻两项的差依次是 ' + s + '、' + (s + 1) + '、' + (s + 2) + '……',
      '三角数“差在递增 1”，是二阶等差数列最典型的代表。');
  }

  // 字母序列
  function genLetter(level, start, step) {
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', terms = [], i;
    for (i = 0; i < 5; i++) terms.push(A.charAt(start + i * step));
    var ans = A.charAt(start + 5 * step);
    addSeq(level, seqText(terms), 0, [], '', '');
    // 字母题答案不是数字，单独构造
    list.pop();
    var opts = [ans], used = {};
    used[ans] = 1;
    [1, 2, 3, -1, -2].forEach(function (k) {
      var ch = A.charAt(start + 5 * step + k);
      if (ch && !used[ch]) { used[ch] = 1; opts.push(ch); }
    });
    if (opts.length < 4) return;
    list.push(Q('seq', level, seqText(terms), opts.slice(0, 4), 0,
      '把字母换成序号（A = 1、B = 2……）：' + terms.join('、') + ' 对应的序号每次增加 ' + step +
      '，所以下一个序号比 ' + terms[4] + ' 大 ' + step + '，对应字母 ' + ans + '。',
      '字母序列先换成数字序号，找完规律再换回字母，最不容易出错。'));
  }

  /* 基础 */
  [[2, 3], [3, 4], [5, 2], [1, 5], [4, 3], [6, 2], [7, 4], [8, 3]].forEach(function (p) { genArith(1, p[0], p[1]); });
  [[2], [3], [5], [6], [8]].forEach(function (p) { genSquare(1, p[0]); });
  [[1, 2], [3, 2], [1, 3], [2, 3]].forEach(function (p) { genGeo(1, p[0], p[1]); });
  [[2, 2]].forEach(function (p) { genGeo(2, p[0], p[1]); });
  [[1, 1, 1], [3, 1, 2], [5, 3, 2]].forEach(function (p) { genDiffGrow(1, p[0], p[1], p[2]); });
  [[2, 2, 1]].forEach(function (p) { genDiffGrow(2, p[0], p[1], p[2]); });
  [[0, 2], [1, 2]].forEach(function (p) { genLetter(1, p[0], p[1]); });
  [[0, 3]].forEach(function (p) { genLetter(2, p[0], p[1]); });
  [[1], [2]].forEach(function (p) { genTri(1, p[0]); });
  [[4]].forEach(function (p) { genTri(2, p[0]); });

  /* 进阶 */
  [[10, 7], [12, 9], [15, 6], [20, 11], [25, 8]].forEach(function (p) { genArith(1, p[0], p[1]); });
  [[1, 4], [2, 5], [3, 4], [1, 5], [4, 3]].forEach(function (p) { genGeo(2, p[0], p[1]); });
  [[11], [12], [15], [20], [7], [9]].forEach(function (p) { genSquare(2, p[0]); });
  [[2, 3, 3], [4, 2, 4], [1, 4, 2], [6, 5, 3]].forEach(function (p) { genDiffGrow(2, p[0], p[1], p[2]); });
  [[1, 6, 20, 4], [2, 5, 30, 6], [3, 4, 15, 5], [5, 7, 40, 8]].forEach(function (p) { genInterleave(2, p[0], p[1], p[2], p[3]); });
  [[2, 1, 1], [3, 2, 1], [1, 3, 2], [4, 1, 2], [2, 2, 3]].forEach(function (p) { genMulPlus(2, p[0], p[1], p[2]); });

  /* 挑战 */
  [[1, 9, 30, 7], [4, 6, 50, 11], [2, 8, 100, 13], [7, 5, 60, 9], [9, 10, 20, 6]].forEach(function (p) {
    genInterleave(3, p[0], p[1], p[2], p[3]);
  });
  [[5, 2, 2], [7, 1, 3], [9, 4, 1], [3, 5, 4], [6, 3, 5]].forEach(function (p) { genMulPlus(3, p[0], p[1], p[2]); });
  [[2], [3], [4], [5]].forEach(function (p) { genCube(3, p[0]); });
  [[1], [2], [3]].forEach(function (p) { genSquarePlus(3, p[0]); });
  [[1], [2]].forEach(function (p) { genFact(3, p[0]); });
  [[2], [3], [4], [5]].forEach(function (p) { genN3N2(3, p[0]); });
  [[9, 2, 6], [11, 4, 5], [13, 3, 7], [8, 5, 8]].forEach(function (p) { genDiffGrow(3, p[0], p[1], p[2]); });

  /* ================= 第四批扩充：找规律 +20（6 基础 / 7 进阶 / 7 挑战） ================= */
  genArith(1, 6, 4);
  genGeo(1, 2, 4);
  genSquare(1, 4);
  genDiffGrow(1, 8, 2, 1);
  genFact(3, 3);
  genLetter(2, 3, 4);

  genArith(1, 9, 5);
  genGeo(2, 6, 2);
  genSquare(2, 30);
  genInterleave(2, 7, 4, 20, 5);
  genTri(2, 5);
  genN3N2(3, 6);
  genLetter(2, 5, 3);

  genArith(2, 11, 9);
  genGeo(1, 5, 3);
  genCube(3, 6);
  genFact(3, 4);
  genSquarePlus(3, 5);
  genDiffGrow(3, 6, 3, 5);
  genLetter(3, 2, 4);

  global.BANK_SEQ = list;
})(window);
