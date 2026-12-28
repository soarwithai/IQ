/* 儿童版题库：纯图形推理（门萨儿童题的路子），按年龄分三档，每档 30 题
   设计原则：
   - 不需要会数数、不需要会加减乘除，也不考识字和生活常识；
   - 全部靠「看图形」：形状、方向、大小、实心/空心、里面/外面、位置与变化规律；
   - 每题只考一个规律，选项最多 4 个，答错给一句白话解析。
   构造：K(age, stem, options, answer, explain, tip, stemFig)
   - age：1 = 4—5 岁，2 = 6—7 岁，3 = 8—9 岁
   - options：图形对象数组（个别题为文字位置词，如「左边 / 中间 / 右边」）
   - stemFig：题干配图（FIG 图元），可为 null
   排序：每档内按「先易后难」排列，出题时保留这个顺序，只随机去掉一部分。
*/
(function (global) {
  'use strict';

  var F = global.FIG;
  var list = [];

  var SOLID = '#3d5a7a';   // 实心填充色
  var WHITE = '#ffffff';

  /* ---------- 图形小工具 ---------- */
  function circle(rad, fill) { return F.fig([F.c(50, 50, rad, fill || 'none')]); }
  function square(size, fill) {
    var x = (100 - size) / 2;
    return F.fig([F.r(x, x, size, size, { fill: fill || 'none', rx: 6 })]);
  }
  function rect(w, h, fill) {
    return F.fig([F.r((100 - w) / 2, (100 - h) / 2, w, h, { rx: 2, fill: fill || 'none' })]);
  }
  // tri(size) 尖朝上；tri(size, 180) 尖朝下；90 朝右；270 朝左
  function tri(size, deg, fill) { return F.fig([F.t(50, 52, size, deg || 0, fill || 'none')]); }
  function penta() { return F.polyFig(5, false); }
  function hexa() { return F.polyFig(6, false); }
  function star(outer, fill) {
    var pts = [], i, ang;
    for (i = 0; i < 10; i++) {
      ang = (-90 + i * 36) * Math.PI / 180;
      var rad = (i % 2 === 0) ? outer : outer * 0.42;
      pts.push([50 + rad * Math.cos(ang), 50 + rad * Math.sin(ang)]);
    }
    return F.fig([F.p(pts, fill || 'none')]);
  }
  function arrow(deg) { return F.fig([F.a(50, 50, deg, 54)]); }
  function diamond(size, fill) {
    return F.fig([F.r((100 - size) / 2, (100 - size) / 2, size, size, { rot: 45, fill: fill || 'none' })]);
  }
  function line(len, vertical) {
    return vertical
      ? F.fig([F.hw(50, 50 - len / 2, 50, 50 + len / 2, 4.2)])
      : F.fig([F.hw(50 - len / 2, 50, 50 + len / 2, 50, 4.2)]);
  }
  function solidCircle(rad) { return circle(rad, SOLID); }
  function solidSquare(size) { return square(size, SOLID); }
  function solidTri(size, deg) { return tri(size, deg, SOLID); }
  // 圆 / 方 / 三角里加一条线、十字或一个小点
  function withDot(shape, x, y) { return F.fig([shape, F.d([[x, y]], 7)]); }
  function dotOnly() { return F.fig([F.d([[50, 50]], 7)]); }
  function circleLine(kind) {
    var s = [F.c(50, 50, 36)];
    if (kind === 'h') s.push(F.hw(22, 50, 78, 50, 2.6));
    if (kind === 'v') s.push(F.hw(50, 22, 50, 78, 2.6));
    if (kind === 'cross') { s.push(F.hw(22, 50, 78, 50, 2.6)); s.push(F.hw(50, 22, 50, 78, 2.6)); }
    return F.fig(s);
  }
  // 缺口：方框里挖掉一个圆（用白圆盖住），看哪块能补上
  function holeInSquare(rad) {
    return F.fig([F.r(14, 14, 72, 72, { rx: 2 }), F.c(50, 50, rad, WHITE)]);
  }
  // 嵌套：outer 大、inner 小
  function nested(outer, inner) { return F.fig([outer, inner]); }
  var BIG_CIRCLE = F.c(50, 50, 36);
  var BIG_SQUARE = F.r(16, 16, 68, 68, { rx: 2 });
  var SMALL_CIRCLE = F.c(50, 50, 15);
  var SMALL_TRI = F.t(50, 50, 15, 0);
  function splitCircles() { return F.fig([F.c(28, 50, 15), F.c(72, 50, 15)]); }
  // L 形：n 原样、m 左右翻转、r 转 180°、q 转 90°
  var L_PTS = [[24, 18], [46, 18], [46, 56], [70, 56], [70, 82], [24, 82]];
  function Lfig(kind) {
    var pts = L_PTS.map(function (p) {
      var x = p[0], y = p[1];
      if (kind === 'm') return [100 - x, y];              // 左右翻转（镜像）
      if (kind === 'r') return [100 - x, 100 - y];        // 转 180°
      if (kind === 'q') return [100 - y, x];              // 转 90°
      return [x, y];
    });
    return F.fig([F.p(pts)]);
  }
  function para() { return F.fig([F.p([[28, 26], [78, 26], [70, 74], [20, 74]])]); }
  // 扇形/缺口：用多边形描出「圆心 + 一段圆弧」，frac 表示占整个圆的比例
  function pie(frac, fill) {
    var n = Math.max(10, Math.round(26 * frac) + 6), pts = [[50, 50]], i, ang;
    for (i = 0; i <= n; i++) {
      ang = (-90 + 360 * frac * i / n) * Math.PI / 180;
      pts.push([50 + 38 * Math.cos(ang), 50 + 38 * Math.sin(ang)]);
    }
    return F.fig([F.p(pts, fill || 'none')]);
  }
  function halfCircle() { return pie(0.5); }
  function quarterCircle() { return pie(0.25); }
  var twoTri = function () { return F.fig([F.t(28, 40, 20), F.t(72, 40, 20)]); };
  function checkers(ask) {
    var s = [F.r(18, 18, 28, 28, { fill: SOLID, rx: 2 }),
      F.r(54, 18, 28, 28, { rx: 2 }),
      F.r(18, 54, 28, 28, { rx: 2 })];
    s.push(ask ? F.x(68, 68, '?', 26) : F.r(54, 54, 28, 28, { fill: SOLID, rx: 2 }));
    return F.fig(s);
  }

  function K(age, stem, options, answer, explain, tip, stemFig) {
    return {
      age: age,
      stem: stem,
      options: options,
      answer: answer,
      explain: explain,
      tip: tip || '',
      stemFig: stemFig || null
    };
  }

  /* ================= 4—5 岁（30 题）：形状、大小、方向、里外 ================= */
  list.push(K(1, '哪个图形和别的不一样？',
    [circle(26), circle(26), square(44)], 2,
    '两个是圆，只有最后一个是方的。',
    '一个一个看形状，找出「只有它一个」的样子。'));

  list.push(K(1, '哪个圆最大？',
    [circle(38), circle(27), circle(16)], 0,
    '第一个圆占的地方最多，装得下另外两个。',
    '比大小就看谁占的范围更宽、更高。'));

  list.push(K(1, '哪个正方形最小？',
    [square(44), square(32), square(20)], 2,
    '第三个小方块最窄最矮。',
    '三个放在一起比：谁看着最「瘦小」。'));

  list.push(K(1, '哪个是三角形？',
    [circle(28), tri(42), square(44)], 1,
    '中间那个有三个尖角，是三角形。',
    '三角形有尖尖的角，没有圆溜溜的边。'));

  list.push(K(1, '哪个是五角星？',
    [circle(26), star(38), square(44)], 1,
    '中间那个有五个尖角，是五角星。',
    '先找尖尖的角，再看是不是像星星。'));

  list.push(K(1, '哪个是正方形？',
    [rect(60, 30), square(44), circle(26)], 1,
    '中间那个四条边一样长，是正方形。',
    '长方形是「长条」的，正方形是「方方」的。'));

  list.push(K(1, '哪个是长方形？',
    [square(44), rect(62, 28), circle(24)], 1,
    '中间那个长长的、扁扁的，是长方形。',
    '长方形的两条边长、两条边短。'));

  list.push(K(1, '哪个图形在上面？',
    ['圆', '正方形', '三角形'], 0,
    '圆在正方形上面。',
    '「上面」是离画面上边更近的那一个。',
    F.fig([F.c(50, 26, 16), F.r(34, 54, 32, 32, { rx: 5 })])));

  list.push(K(1, '大圆里面是什么图形？',
    ['圆', '三角形', '正方形'], 2,
    '外面是大圆，里面套着一个小正方形。',
    '被包在里面的那个才是「里面」。',
    nested(BIG_CIRCLE, F.r(38, 38, 24, 24, { rx: 4 }))));

  list.push(K(1, '哪个图形和上面的一样？',
    [circle(26), square(44), tri(38)], 2,
    '上面是三角形，下面第三个也是三角形。',
    '看清上面的形状，再一个一个比对。',
    tri(38)));

  list.push(K(1, '中间是什么图形？',
    ['圆', '三角形', '正方形'], 1,
    '从左到右是圆、三角形、正方形，中间是三角形。',
    '「中间」就是排在第二个的位置。',
    F.row([circle(24), tri(36), square(42)])));

  list.push(K(1, '最后是什么图形？',
    ['圆', '三角形', '正方形'], 0,
    '从左往右是三角形、正方形、圆，最后是圆。',
    '「最后」就是排在末尾的那个。',
    F.row([tri(34), square(42), circle(24)])));

  list.push(K(1, '接下来是哪个图形？',
    [circle(26), square(42), tri(36)], 0,
    '圆和方轮流出现：圆、方、圆、方，接下来又轮到圆。',
    '先看前面是不是「你一个我一个」轮流来。',
    F.row([circle(24), square(38), circle(24), square(38), { k: 'q' }])));

  list.push(K(1, '图形越来越大，接下来是哪个？',
    [circle(36), circle(26), circle(18)], 0,
    '一个比一个大，下面要比最大的那个还大。',
    '比一比前三个的大小顺序。',
    F.row([circle(10), circle(17), circle(25), { k: 'q' }])));

  list.push(K(1, '图形越来越小，接下来是哪个？',
    [square(12), square(24), square(38)], 0,
    '一个比一个小，下面要比最小的那个还小。',
    '看变化的方向：是变大还是变小。',
    F.row([square(40), square(30), square(20), { k: 'q' }])));

  list.push(K(1, '哪根柱子最高？',
    ['左边', '中间', '右边'], 1,
    '中间的柱子最高，右边的柱子最矮。',
    '比高矮就看柱顶谁离得更高。',
    F.fig([F.r(12, 64, 22, 26, { rx: 3 }), F.r(39, 42, 22, 48, { rx: 3 }), F.r(66, 74, 22, 16, { rx: 3 })])));

  list.push(K(1, '哪根柱子最矮？',
    ['左边', '中间', '右边'], 1,
    '中间的柱子最矮，左边的柱子最高。',
    '先找出最高的，剩下的再逐个比。',
    F.fig([F.r(8, 52, 26, 38, { rx: 3 }), F.r(40, 70, 26, 20, { rx: 3 }), F.r(72, 40, 26, 50, { rx: 3 })])));

  list.push(K(1, '哪条线最长？',
    [line(30), line(66), line(90)], 2,
    '第三条最长，第一条最短。',
    '比长短就看两头离得有多远。'));

  list.push(K(1, '哪条线最短？',
    [line(30, true), line(58, true), line(84, true)], 0,
    '第一条最短，第三条最长。',
    '竖着的线也能比长短，看两头。'));

  list.push(K(1, '哪个三角形是倒着的？',
    [tri(38), tri(38, 180), tri(38)], 1,
    '中间那个尖角朝下，是倒着的。',
    '看尖尖的角朝哪边。'));

  list.push(K(1, '哪个图形在左边？',
    ['圆', '正方形', '三角形'], 0,
    '圆在左边，正方形在右边。',
    '「左边」就是靠近画面左边的那一个。',
    F.fig([F.c(28, 50, 16), F.r(56, 34, 30, 30, { rx: 5 })])));

  list.push(K(1, '哪个箭头朝上？',
    [arrow(0), arrow(90), arrow(180)], 0,
    '第一个箭头尖尖朝上。',
    '看箭头的尖朝哪边。'));

  list.push(K(1, '哪个圆中间有一个小点？',
    [withDot(F.c(50, 50, 36), 50, 50), circle(36), withDot(F.c(50, 50, 36), 84, 16)], 0,
    '第一个圆的正中间有一个小点。',
    '点要落在圆的正中间，外面的不算。'));

  list.push(K(1, '哪个正方形里面有一个小圆点？',
    [withDot(F.r(18, 18, 64, 64, { rx: 4 }), 50, 50), square(44), withDot(F.c(50, 50, 36), 50, 50)], 0,
    '第一个方框里面有一个小圆点。',
    '先看外面是不是方的，再看里面有没有点。'));

  list.push(K(1, '哪个大圆里面套着小圆？',
    [nested(BIG_CIRCLE, SMALL_CIRCLE), splitCircles(), circle(36)], 0,
    '第一个是小圆套在大圆里，另外两个是分开的。',
    '「套着」就是一个小图形被大图形包住。'));

  list.push(K(1, '哪个图形在下面？',
    ['正方形', '圆', '三角形'], 1,
    '正方形在上面，圆在下面。',
    '「下面」是离画面下边更近的那一个。',
    F.fig([F.r(34, 14, 32, 32, { rx: 5 }), F.c(50, 70, 16)])));

  list.push(K(1, '哪个圆里有一条横线？',
    [circleLine('h'), circleLine('v'), circleLine('')], 0,
    '第一个圆里有一条平平的横线。',
    '横线是躺着的，竖线是站着的。'));

  list.push(K(1, '哪个图形里面涂满了颜色？',
    [solidCircle(36), circle(36), square(44)], 0,
    '第一个圆整个都涂上了颜色，另外两个是空心的。',
    '「涂满」和「只有边」是两种样子。'));

  list.push(K(1, '哪个图里有两个一样的三角形？',
    [twoTri(), tri(40), F.fig([F.t(50, 44, 30), F.c(50, 74, 8)])], 0,
    '第一个图里有两个一样大的三角形。',
    '两个都要是三角形，还要一样大。'));

  list.push(K(1, '哪个三角形和大家的方向不一样？',
    [tri(34), tri(34), tri(34, 180)], 2,
    '前两个尖朝上，最后一个尖朝下。',
    '先看大多数朝哪边，再找那个不一样的。'));

  /* ================= 6—7 岁（30 题）：接龙、旋转、里外、补缺 ================= */
  list.push(K(2, '图形轮流出现，接下来是哪个？',
    [circle(26), tri(36), square(42)], 0,
    '圆和三角轮流：圆、三角、圆、三角，接下来是圆。',
    '先把前面四个的规律说出来，再选。',
    F.row([circle(24), tri(32), circle(24), tri(32), { k: 'q' }])));

  list.push(K(2, '圆、方、三角轮流出现，接下来是哪个？',
    [circle(26), square(40), tri(36), star(36)], 2,
    '圆、方、三角三个一轮，圆后面又轮到方。',
    '先数一轮有几个，再从头往下数。',
    F.row([circle(24), square(34), tri(30), circle(24), { k: 'q' }])));

  list.push(K(2, '箭头每次转一样多，下一个朝哪边？',
    [arrow(0), arrow(90), arrow(180), arrow(270)], 3,
    '上、右、下，每次顺时针转 90°，接下来朝左。',
    '把箭头想成钟表指针，一格一格转。',
    F.row([arrow(0), arrow(90), arrow(180), { k: 'q' }])));

  list.push(K(2, '三角形每次转一下，接下来是哪个？',
    [tri(34), tri(34, 90), tri(34, 180), tri(34, 270)], 3,
    '尖朝上、朝右、朝下，接下来尖朝左。',
    '盯着尖角，看它一次转到了哪边。',
    F.row([tri(32, 0), tri(32, 90), tri(32, 180), { k: 'q' }])));

  list.push(K(2, '实心和空心轮流出现，接下来是哪个？',
    [square(40), solidSquare(40), circle(28), solidCircle(28)], 0,
    '涂满、空心、涂满，接下来该是空心。',
    '先只管「涂满还是空心」，别管形状。',
    F.row([solidSquare(38), square(38), solidSquare(38), { k: 'q' }])));

  list.push(K(2, '一步比一步大，接下来是哪个？',
    [circle(34), circle(20), circle(14), circle(26)], 0,
    '一个比一个大，接下来要比前一个更大。',
    '把前三个的大小排一排，看是不是一路变大。',
    F.row([circle(10), circle(18), circle(26), { k: 'q' }])));

  list.push(K(2, '一步比一步小，接下来是哪个？',
    [tri(14), tri(24), tri(34), tri(44)], 0,
    '一个比一个小，接下来要比前一个更小。',
    '看变化的方向：是越来越大还是越来越小。',
    F.row([tri(40), tri(32), tri(24), { k: 'q' }])));

  list.push(K(2, '每一行的图形一样，最后一格是什么？',
    [circle(24), square(42), tri(34), star(38)], 2,
    '每一行都是圆、方、三角，第三行缺的也是三角形。',
    '先看一行里有什么，再横着对一遍。',
    F.mat([
      circle(24), square(42), tri(34),
      circle(24), square(42), tri(34),
      circle(24), square(42), null
    ])));

  list.push(K(2, '每一行涂色的样子一样，最后一格是什么？',
    [circle(30), solidCircle(30), square(40), solidSquare(40)], 0,
    '第一行都是空心，第二行都是涂满，第三行缺的还是空心。',
    '先比一比每行是涂满还是空心。',
    F.mat([
      circle(28), circle(28), circle(28),
      solidCircle(28), solidCircle(28), solidCircle(28),
      circle(28), circle(28), null
    ])));

  list.push(K(2, '哪个方块和别的不一样？',
    [solidSquare(38), solidSquare(38), square(38), solidSquare(38)], 2,
    '三个都涂满了，只有第三个是空心的。',
    '先数一下「涂满的」有几个，再看谁不一样。'));

  list.push(K(2, '哪个箭头的方向和大家不一样？',
    [arrow(0), arrow(0), arrow(0), arrow(180)], 3,
    '前三个都朝上，最后一个朝下。',
    '先看大多数朝哪边，再找那个不一样的。'));

  list.push(K(2, '哪个图形和上面的是同一个形状，只是转了个方向？',
    [arrow(90), square(44), tri(36), circle(28)], 0,
    '上面是朝上的箭头，第一个是朝右的箭头，形状一样只是转了方向。',
    '「同一个形状」不等于「同一个方向」。',
    arrow(0)));

  list.push(K(2, '方框少了一段，哪个能补上？',
    [line(32, true), line(32), circle(28), square(36)], 0,
    '缺的是右边竖着的一段，所以要用一条竖线补齐。',
    '先看缺口在哪儿，再看缺口是横的还是竖的。',
    F.fig([
      F.hw(20, 20, 80, 20, 3.2),
      F.hw(20, 20, 20, 80, 3.2),
      F.hw(80, 20, 80, 34, 3.2),
      F.hw(80, 66, 80, 80, 3.2),
      F.hw(20, 80, 80, 80, 3.2)
    ])));

  list.push(K(2, '把两个图形叠在一起，会变成哪个？',
    [nested(BIG_CIRCLE, SMALL_TRI), nested(BIG_SQUARE, SMALL_CIRCLE), splitCircles(), solidCircle(30)], 0,
    '圆和三角叠在一起，就变成圆里面有个三角形。',
    '想一想两个图形「压」在一起是什么样。',
    F.row([circle(30), tri(26)])));

  list.push(K(2, '哪个是小方框在大圆里面？',
    [nested(BIG_CIRCLE, F.r(38, 38, 24, 24, { rx: 4 })), nested(BIG_SQUARE, SMALL_CIRCLE), splitCircles(), circle(36)], 0,
    '第一个是大圆包着小方框。',
    '先看外面一圈是谁，再看里面是谁。'));

  list.push(K(2, '大小和形状都在轮流，接下来是哪个？',
    [circle(32), square(20), square(32), circle(20)], 0,
    '大圆、小方、大圆、小方，接下来是大圆。',
    '一次看两件事：谁大谁小、是什么形状。',
    F.row([circle(30), square(18), circle(30), square(18), { k: 'q' }])));

  list.push(K(2, '小圆点每次走到下一个角，接下来在哪？',
    [F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[32, 68]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[32, 32]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[68, 68]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[50, 50]], 7)])], 0,
    '小点在左上、右上、右下，是顺着圈转的，接下来到左下。',
    '用手指顺着小点走过的路线划一圈。',
    F.row([
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[32, 32]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[68, 32]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[68, 68]], 7)]),
      { k: 'q' }
    ])));

  list.push(K(2, '哪个是斜着放的正方形？',
    [diamond(44), square(44), tri(38), circle(28)], 0,
    '第一个是正方形转了 45°，看起来像菱形。',
    '「转了方向」不等于「换了形状」。'));

  list.push(K(2, '哪个长方形是横着放的？',
    [rect(66, 26), rect(26, 66), square(44), circle(26)], 0,
    '第一个是横着的长方形，第二个是竖着的。',
    '看它躺在地上还是站起来。'));

  list.push(K(2, '从上往下，中间是什么图形？',
    ['三角形', '正方形', '圆'], 1,
    '最上面是三角形，中间是正方形，下面是圆。',
    '「中间」是三层里的第二层。',
    F.fig([F.t(50, 20, 13, 0), F.r(37, 37, 26, 26, { rx: 4 }), F.c(50, 80, 13)])));

  list.push(K(2, '哪个圆里有一个十字？',
    [circleLine('cross'), circleLine('h'), circleLine('v'), circle(36)], 0,
    '第一个圆的中间是横竖两条线交叉。',
    '十字是横线加竖线，两条都要有。'));

  list.push(K(2, '哪个是圆的一半？',
    [halfCircle(), circle(36), quarterCircle(), square(40)], 0,
    '第一个是圆从中间切开的一半。',
    '圆的一半有一条直边和一条弯边。'));

  list.push(K(2, '哪个是最大的空心圆？',
    [circle(40), solidCircle(40), circle(26), circle(16)], 0,
    '第一个又大又是空心的。',
    '两个条件都要对：最大，而且里面没涂满。'));

  list.push(K(2, '哪个是方的在外面、圆的在里面？',
    [nested(BIG_SQUARE, SMALL_CIRCLE), nested(BIG_CIRCLE, F.r(38, 38, 24, 24, { rx: 4 })), splitCircles(), square(44)], 0,
    '第一个是大方框里面有个小圆。',
    '先看外面一圈是方还是圆。'));

  list.push(K(2, '排在最前面的是哪个图形？',
    [circle(22), star(34), tri(30), square(38)], 0,
    '从左往右第一个是圆。',
    '「最前面」就是最左边那一个。',
    F.row([circle(22), star(34), tri(30), square(38)])));

  list.push(K(2, '排在最后面的是哪个图形？',
    [circle(22), star(34), tri(30), square(38)], 3,
    '从左往右最后一个是正方形。',
    '「最后面」就是最右边那一个。',
    F.row([star(34), tri(30), circle(22), square(38)])));

  list.push(K(2, '哪个图形没有角？',
    [circle(36), tri(38), square(42), star(38)], 0,
    '圆溜溜的没有尖角。',
    '角就是尖尖的地方，圆上一个也没有。'));

  list.push(K(2, '哪个图形和上面的一样，只是变小了？',
    [square(26), circle(30), tri(34), rect(56, 24)], 0,
    '上面是正方形，第一个是小一号的正方形。',
    '形状不变，只变大小才对。',
    square(54)));

  list.push(K(2, '哪个图形和上面的一样，只是涂满了颜色？',
    [solidTri(38), square(40), solidCircle(28), circle(28)], 0,
    '上面是空心三角形，第一个是涂满的三角形。',
    '形状不变，只变「涂没涂满」。',
    tri(38)));

  list.push(K(2, '哪个箭头朝右下？',
    [arrow(135), arrow(225), arrow(315), arrow(45)], 0,
    '第一个箭头尖朝右下。',
    '先分上下，再分左右。'));

  /* ================= 8—9 岁（30 题）：双规律、镜像、旋转、叠加 ================= */
  list.push(K(3, '箭头每次转 45°，接下来朝哪边？',
    [arrow(135), arrow(90), arrow(180), arrow(225)], 0,
    '上、右上、右，每次转 45°，下一步是右下。',
    '一圈 360° 分成八份，每份 45°。',
    F.row([arrow(0), arrow(45), arrow(90), { k: 'q' }])));

  list.push(K(3, '箭头每次往回退 90°，接下来朝哪边？',
    [arrow(0), arrow(90), arrow(270), arrow(180)], 1,
    '上、左、下，每次逆时针转 90°，接下来朝右。',
    '「往回退」和钟表指针的方向相反。',
    F.row([arrow(0), arrow(270), arrow(180), { k: 'q' }])));

  list.push(K(3, '图形一条边一条边地变多，接下来是哪个？',
    [square(42), penta(), hexa(), tri(36)], 2,
    '三角形、正方形、五边形，每次多一条边，接下来是六边形。',
    '看每个图形有多少条边，再往下加一条。',
    F.row([tri(30), square(36), penta(), { k: 'q' }])));

  list.push(K(3, '每行边数依次多 1，最后一格是什么？',
    [tri(34), square(42), penta(), hexa()], 2,
    '每行是三角形、正方形、五边形，最后缺的是五边形。',
    '先数一行里的边数，再看每行是不是都这样递增。',
    F.mat([
      tri(34), square(42), penta(),
      tri(34), square(42), penta(),
      tri(34), square(42), null
    ])));

  list.push(K(3, '每行前两个叠起来就是第三个，最后一格是什么？',
    [withDot(F.t(50, 52, 26), 50, 52), tri(36), withDot(F.c(50, 50, 34), 50, 50), withDot(F.r(18, 18, 60, 60, { rx: 4 }), 50, 50)], 0,
    '前两格叠在一起，第三格就变成「图形里加一个点」，所以缺的是带点的三角形。',
    '先把前两行看明白：第三个＝前两个合起来。',
    F.mat([
      circle(30), dotOnly(), withDot(F.c(50, 50, 30), 50, 50),
      square(56), dotOnly(), withDot(F.r(22, 22, 56, 56, { rx: 3 }), 50, 50),
      tri(26), dotOnly(), null
    ])));

  list.push(K(3, '箭头转满一圈，接下来朝哪边？',
    [arrow(0), arrow(90), arrow(180), arrow(270)], 0,
    '上、右、下、左，再转 90° 就绕回上。',
    '转四次 90° 正好一圈，会回到起点。',
    F.row([arrow(0), arrow(90), arrow(180), arrow(270), { k: 'q' }])));

  list.push(K(3, '哪个图形是上面图形左右翻过来的？',
    [Lfig('m'), Lfig('n'), Lfig('r'), square(42)], 0,
    '第二个是原样，第一个像照镜子一样左右反过来。',
    '「翻过来」像照镜子：左右对调，上下不变。',
    Lfig('n')));

  list.push(K(3, '哪个图形是上面图形转半圈得到的？',
    [Lfig('r'), Lfig('n'), Lfig('m'), tri(36)], 0,
    '转半圈就是上下左右都反过来，第一个才是。',
    '转半圈和照镜子是两件不同的事，别混。',
    Lfig('n')));

  list.push(K(3, '哪个图形的里外搭配不一样？',
    [nested(BIG_CIRCLE, F.r(38, 38, 24, 24, { rx: 4 })),
      nested(BIG_CIRCLE, F.r(38, 38, 24, 24, { rx: 4 })),
      nested(BIG_SQUARE, SMALL_CIRCLE),
      nested(BIG_CIRCLE, F.r(38, 38, 24, 24, { rx: 4 }))], 2,
    '三个都是圆里套方，只有第三个是方里套圆。',
    '先看外面那一圈，三缺一往往就藏在这里。'));

  list.push(K(3, '涂色的样子一格格换，接下来是哪个？',
    [solidTri(34), tri(34), solidSquare(40), circle(28)], 0,
    '空心圆、涂满圆、空心方、涂满方，接下来该是涂满的三角形。',
    '先看形状怎么走，再看涂色怎么走。',
    F.row([circle(26), solidCircle(26), square(30), solidSquare(30), { k: 'q' }])));

  list.push(K(3, '哪个图形是空心的？',
    [solidSquare(38), solidCircle(34), tri(38), solidTri(34)], 2,
    '前两个和最后一个都涂满了，只有第三个是空心。',
    '先看「涂满」有几个，剩下的就是空心。'));

  list.push(K(3, '把缺的一块补上，应该是哪个？',
    [solidSquare(40), square(40), circle(28), solidCircle(28)], 0,
    '左上和右下是涂满的，右上和左下是空心的，缺的那块要跟左上一样。',
    '四个格子是「斜着相同」的。',
    checkers(true)));

  list.push(K(3, '一张正方形纸对折一次，变成什么形状？',
    ['长方形', '三角形', '圆形', '正方形'], 0,
    '对折后两条边变成一半长、另外两条不变，变成长方形。',
    '拿张纸真的折一下，看得最清楚。'));

  list.push(K(3, '大小和方向都在轮流，接下来是哪个？',
    [tri(20, 180), tri(30, 0), tri(20, 0), tri(30, 180)], 0,
    '大尖朝上、小尖朝下轮流出现，接下来该是小尖朝下。',
    '一次看两件事：谁大谁小、尖朝哪边。',
    F.row([tri(30, 0), tri(16, 180), tri(30, 0), { k: 'q' }])));

  list.push(K(3, '哪个图形左右两边完全一样？',
    [tri(38), Lfig('n'), para(), Lfig('r')], 0,
    '三角形从中间竖着折，两边能重合。',
    '「左右一样」就是照镜子看不出来差别。'));

  list.push(K(3, '哪个图形转 90° 后会变成横着的长方形？',
    [rect(26, 68), rect(68, 26), square(44), circle(28)], 0,
    '竖着的长方形转 90° 就成了横的。',
    '把第一个在脑子里转一下，看它躺下来是什么样。'));

  list.push(K(3, '形状在循环、大小在交替，接下来是哪个？',
    [square(30), square(18), circle(30), tri(26)], 0,
    '形状是圆、方、三角循环，大小是大、小交替，接下来该是「大方」。',
    '把两个规律分开推，再合起来选。',
    F.row([circle(30), square(18), tri(26), circle(16), { k: 'q' }])));

  list.push(K(3, '哪个箭头是上面箭头的镜子？',
    [arrow(315), arrow(135), arrow(225), arrow(45)], 0,
    '右上箭头的镜子是左上箭头。',
    '照镜子只左右对调，上下不变。',
    arrow(45)));

  list.push(K(3, '哪个图形上下、左右折都能重合？',
    [diamond(44), tri(38), Lfig('n'), para()], 0,
    '菱形横着折、竖着折都能重合。',
    '三角形只能竖着折，菱形两个方向都能折。'));

  list.push(K(3, '小圆点按顺序走，接下来在哪？',
    [F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[68, 68]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[32, 32]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[68, 32]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[32, 68]], 7)])], 0,
    '先走完上面一行，再走下面一行：左上、右上、左下，接下来是右下。',
    '把它想成一页字，从左往右、从上往下读。',
    F.row([
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[32, 32]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[68, 32]], 7)]),
      F.fig([F.r(18, 18, 64, 64, { rx: 2 }), F.d([[32, 68]], 7)]),
      { k: 'q' }
    ])));

  list.push(K(3, '大圆缺了一块，哪个能补上？',
    [quarterCircle(), halfCircle(), circle(36), square(40)], 0,
    '缺的那块正好是圆的四分之一。',
    '看缺口占整个圆的多少：一半还是一小块。',
    pie(0.75)));

  list.push(K(3, '上面的三角形转半圈后是哪个？',
    [tri(38, 180), tri(38, 90), tri(38), square(44)], 0,
    '尖朝上的三角形转半圈，就变成尖朝下。',
    '「转半圈」＝上下左右都翻过来。',
    tri(38)));

  list.push(K(3, '哪个是上面图形顺时针转 90° 得到的？',
    [Lfig('q'), Lfig('n'), Lfig('m'), Lfig('r')], 0,
    '第一个是原图转了 90° 的样子。',
    '顺时针就是钟表指针走的方向；转 90° 后原来的长边会倒向一边。',
    Lfig('n')));

  list.push(K(3, '哪个图形沿中间折一次，两边对不上？',
    [Lfig('n'), tri(38), diamond(44), circle(36)], 0,
    'L 形左边长、右边短，折起来对不上。',
    '沿中间竖着折，能重合就是左右一样。'));

  list.push(K(3, '一格格换的规律，接下来是哪个？',
    [circle(28), solidCircle(28), square(38), solidSquare(38)], 0,
    '空心方、空心圆、涂满方、涂满圆，四个一轮，接下来又回到空心方。',
    '先找一轮有几个，再从头数下去。',
    F.row([square(30), circle(26), solidSquare(30), solidCircle(26), { k: 'q' }])));

  list.push(K(3, '箭头每次转 135°，接下来朝哪边？',
    [arrow(45), arrow(90), arrow(135), arrow(315)], 0,
    '上、左下、右上，每次 135°，下一次是右下 45°。',
    '135° 等于 90° 再加 45°，一次跨一大格半。',
    F.row([arrow(0), arrow(135), arrow(270), { k: 'q' }])));

  list.push(K(3, '哪个圆里的线不一样？',
    [circleLine('h'), circleLine('h'), circleLine('v'), circleLine('h')], 2,
    '三个圆里是横线，只有第三个是竖线。',
    '先比大部分相同的那个细节。'));

  list.push(K(3, '哪两个图形能拼成一个圆？',
    [F.fig([F.c(30, 50, 15), F.c(70, 50, 15)]), F.fig([F.t(35, 40, 18), F.t(65, 40, 18)]), F.fig([F.r(20, 30, 26, 26), F.c(68, 50, 15)]), circle(36)], 0,
    '两个半圆合起来正好是一个整圆。',
    '拼合要看两块能不能严丝合缝地对上。'));

  list.push(K(3, '哪两个图形能拼成一个正方形？',
    [F.fig([F.r(14, 30, 34, 34, { rx: 2 }), F.r(52, 30, 34, 34, { rx: 2 })]),
      F.fig([F.t(30, 40, 18), F.t(70, 40, 18)]),
      F.fig([F.c(30, 50, 15), F.c(70, 50, 15)]),
      tri(40)], 0,
    '两个一样的长方形并排，正好凑成一个正方形。',
    '把两块并排摆一下，看外面四条边是不是一样长。'));

  list.push(K(3, '按「成对」的规律，接下来是哪个？',
    [circle(28), solidCircle(28), square(38), solidSquare(38)], 0,
    '每组都是先空心、再涂满：空心三角、涂满三角、空心方、涂满方，接下来是空心圆。',
    '每两个一组，先看组里谁先谁后。',
    F.row([tri(28), solidTri(28), square(30), solidSquare(30), { k: 'q' }])));

  global.KIDS_BANK = {
    list: list,
    ages: [
      { key: 1, label: '4—5 岁', sub: '幼儿园中班·大班', note: '形状、大小、方向、里外' },
      { key: 2, label: '6—7 岁', sub: '大班·一年级', note: '图形接龙、转向、补缺、叠加' },
      { key: 3, label: '8—9 岁', sub: '二·三年级', note: '双规律、镜像、旋转、拼合' }
    ],
    byAge: function (age) {
      return list.filter(function (q) { return q.age === age; });
    }
  };
})(window);
