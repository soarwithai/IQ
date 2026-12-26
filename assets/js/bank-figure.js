/* 图形推理题库：图形序列、九宫格、叠加与旋转 */
(function (global) {
  'use strict';
  var list = [];
  var F = FIG;

  function dotFig(n, filled) {
    var pts = F.layout(n);
    var shapes = [];
    pts.forEach(function (pt) {
      shapes.push(filled ? F.d([pt], 6) : F.c(pt[0], pt[1], 5.4));
    });
    return F.fig(shapes);
  }

  function frameWithDots(kind, n) {
    var pts = [[42, 44], [58, 44], [50, 57], [38, 57], [62, 57], [50, 32], [50, 70]];
    var shapes = [];
    if (kind === 'c') shapes.push(F.c(50, 50, 37));
    if (kind === 'r') shapes.push(F.r(13, 13, 74, 74));
    if (kind === 't') shapes.push(F.p([[50, 13], [88, 80], [12, 80]]));
    shapes.push(F.d(pts.slice(0, n), 4.4));
    return F.fig(shapes);
  }

  function polyWithDots(sides, n) {
    var rad = 40, pts = [];
    for (var i = 0; i < sides; i++) {
      var ang = (-90 + i * 360 / sides) * Math.PI / 180;
      pts.push([50 + rad * Math.cos(ang), 50 + rad * Math.sin(ang)]);
    }
    var inner = [[50, 50], [40, 58], [60, 58], [50, 40], [38, 42], [62, 42], [50, 66]];
    return F.fig([F.p(pts), F.d(inner.slice(0, n), 4.2)]);
  }

  function triGlyphs(n) {
    var shapes = [], step = 80 / Math.max(n, 1), size = Math.min(20, step * 0.38);
    for (var i = 0; i < n; i++) {
      shapes.push(F.t(10 + step * (i + 0.5), 50, size, 0));
    }
    return F.fig(shapes);
  }

  function circleAt(x, y, r) { return F.c(x, y, r); }
  function squareAt(x, y, s) { return F.r(x - s / 2, y - s / 2, s, s); }

  function twoGlyphs(left, right) {
    return F.fig([].concat(left, right));
  }

  /* ---------- 扩充题库用的图元 ---------- */
  function vLinesInBox(n) {
    var shapes = [F.r(12, 12, 76, 76)];
    for (var i = 1; i <= n; i++) {
      var x = 12 + i * 76 / (n + 1);
      shapes.push(F.l(x, 12, x, 88));
    }
    return F.fig(shapes);
  }

  function cornerChip(idx) {
    var pts = [[22, 22], [78, 22], [78, 78], [22, 78]];
    var p = pts[idx];
    return F.fig([F.r(14, 14, 72, 72), F.r(p[0] - 8, p[1] - 8, 16, 16, { fill: '#243244' })]);
  }

  function chipCenter() {
    return F.fig([F.r(14, 14, 72, 72), F.r(42, 42, 16, 16, { fill: '#243244' })]);
  }

  function pointOnEdge(idx) {
    var pts = [[50, 16], [84, 50], [50, 84], [16, 50]];
    return F.fig([F.d([pts[idx]], 7)]);
  }

  function circleDots(r, n) {
    var base = F.layout(n), shapes = [F.c(50, 50, r)];
    base.forEach(function (pt) {
      shapes.push(F.d([[50 + (pt[0] - 50) * r / 42, 50 + (pt[1] - 50) * r / 42]], 3.6));
    });
    return F.fig(shapes);
  }

  function polyN(sides, deg) {
    var rad = 38, pts = [];
    for (var i = 0; i < sides; i++) {
      var ang = (-90 + i * 360 / sides + (deg || 0)) * Math.PI / 180;
      pts.push([50 + rad * Math.cos(ang), 50 + rad * Math.sin(ang)]);
    }
    return F.p(pts);
  }

  function shadowGrid(idx) {
    var shapes = [];
    for (var i = 0; i < 9; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      shapes.push(F.r(6 + col * 31, 6 + row * 31, 26, 26, { fill: i === idx ? '#243244' : 'none' }));
    }
    return F.fig(shapes);
  }

  function circleDiameters(n) {
    var shapes = [F.c(50, 50, 38)];
    for (var i = 0; i < n; i++) {
      var ang = i * 180 / n * Math.PI / 180;
      shapes.push(F.l(50 - 38 * Math.cos(ang), 50 - 38 * Math.sin(ang),
        50 + 38 * Math.cos(ang), 50 + 38 * Math.sin(ang)));
    }
    return F.fig(shapes);
  }

  function angleFig(deg) {
    var rad = deg * Math.PI / 180;
    return F.fig([F.l(18, 78, 90, 78), F.l(18, 78, 18 + 72 * Math.cos(rad), 78 - 72 * Math.sin(rad))]);
  }

  function multiTri(n, size, deg) {
    var shapes = [], step = 84 / n;
    for (var i = 0; i < n; i++) {
      shapes.push(F.t(8 + step * (i + 0.5), 52, size, deg || 0));
    }
    return F.fig(shapes);
  }

  /* ---------------- 基础 ---------------- */
  list.push(Q('figure', 1, '观察下面图形的变化规律，问号处应该是哪一个？',
    [dotFig(4), dotFig(3), dotFig(5), dotFig(2)], 0,
    '每个图形里的黑点依次是 1 个、2 个、3 个，数量每次加 1，所以下一个应该有 4 个黑点。',
    '图形数量题先数“有几个”，再看增量为多少。',
    F.row([dotFig(1), dotFig(2), dotFig(3), { k: 'q' }])));

  list.push(Q('figure', 1, '按规律，问号处应该是哪一个？',
    [F.smallSquares(4), F.smallSquares(3), F.smallSquares(5), F.smallSquares(2)], 0,
    '小方块的数量依次是 1、2、3，每次增加 1 个，下一个应有 4 个。',
    '数量递增是最基础的图形规律，先数数再找差值。',
    F.row([F.smallSquares(1), F.smallSquares(2), F.smallSquares(3), { k: 'q' }])));

  list.push(Q('figure', 1, '箭头每次按相同方向转动，问号处应该是哪一个？',
    [F.fig([F.a(50, 50, 270, 62)]), F.fig([F.a(50, 50, 0, 62)]), F.fig([F.a(50, 50, 180, 62)]), F.fig([F.a(50, 50, 90, 62)])], 0,
    '箭头依次是上、右、下，每次顺时针转 90°，下一步应指向左。',
    '旋转题先定方向（顺时针/逆时针），再定每次转多少度。',
    F.row([F.fig([F.a(50, 50, 0, 62)]), F.fig([F.a(50, 50, 90, 62)]), F.fig([F.a(50, 50, 180, 62)]), { k: 'q' }])));

  list.push(Q('figure', 1, '按规律，问号处应该是哪一个？',
    [F.fig([F.c(50, 50, 32)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]])]), F.fig([F.p([[50, 13], [88, 80], [12, 80]])])], 0,
    '圆形、方形交替出现：圆、方、圆、方，下一个应回到圆形。',
    '交替规律看“周期是几”，两个图形交替时第 5 个与第 1 个相同。',
    F.row([F.fig([F.c(50, 50, 32)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.c(50, 50, 32)]), F.fig([F.r(18, 18, 64, 64)]), { k: 'q' }])));

  list.push(Q('figure', 1, '黑点在四个角上按规律移动，问号处应该是哪一个？',
    [F.fig([F.d([[30, 70]], 7)]), F.fig([F.d([[30, 30]], 7)]), F.fig([F.d([[70, 30]], 7)]), F.fig([F.d([[70, 70]], 7)])], 0,
    '黑点依次在左上、右上、右下，沿顺时针每次移动一个角，下一步应到左下角。',
    '位置移动题先画出移动路线，再判断方向。',
    F.row([F.fig([F.d([[30, 30]], 7)]), F.fig([F.d([[70, 30]], 7)]), F.fig([F.d([[70, 70]], 7)]), { k: 'q' }])));

  list.push(Q('figure', 1, '方框内横线的数量在变化，问号处应该是哪一个？',
    [F.linesInBox(4), F.linesInBox(3), F.linesInBox(5), F.linesInBox(2)], 0,
    '方框内的横线依次是 1 条、2 条、3 条，每次多 1 条，下一个应有 4 条。',
    '先忽略外框，只数内部元素。',
    F.row([F.linesInBox(1), F.linesInBox(2), F.linesInBox(3), { k: 'q' }])));

  list.push(Q('figure', 1, '按规律，问号处应该是哪一个？',
    [F.nestedCircles(4), F.nestedCircles(3), F.nestedCircles(5), F.nestedCircles(2)], 0,
    '同心圆的数量依次是 1、2、3 个，下一个应是 4 个。',
    '同心图形数最外层和内层的层数。',
    F.row([F.nestedCircles(1), F.nestedCircles(2), F.nestedCircles(3), { k: 'q' }])));

  list.push(Q('figure', 1, '圆的半径在按规律变化，问号处应该是哪一个？',
    [F.fig([F.c(50, 50, 36)]), F.fig([F.c(50, 50, 30)]), F.fig([F.c(50, 50, 22)]), F.fig([F.c(50, 50, 42)])], 0,
    '圆的半径依次是 18、24、30，每次增加 6，下一步半径应为 36。',
    '大小变化题用“每次增加多少”来判断，不要只看“变大”。',
    F.row([F.fig([F.c(50, 50, 18)]), F.fig([F.c(50, 50, 24)]), F.fig([F.c(50, 50, 30)]), { k: 'q' }])));

  list.push(Q('figure', 1, '箭头每次都朝同一个方向转动，问号处应该是哪一个？',
    [F.fig([F.a(50, 50, 180, 62)]), F.fig([F.a(50, 50, 0, 62)]), F.fig([F.a(50, 50, 90, 62)]), F.fig([F.a(50, 50, 270, 62)])], 0,
    '箭头依次指向右、上、左，每次逆时针转 90°，下一步应指向下。',
    '逆时针的方向顺序是“右→上→左→下”，先确定转向再推最后一个。',
    F.row([F.fig([F.a(50, 50, 90, 62)]), F.fig([F.a(50, 50, 0, 62)]), F.fig([F.a(50, 50, 270, 62)]), { k: 'q' }])));

  list.push(Q('figure', 1, '圆的半径在按规律变化，问号处应该是哪一个？',
    [F.fig([F.c(50, 50, 12)]), F.fig([F.c(50, 50, 16)]), F.fig([F.c(50, 50, 24)]), F.fig([F.c(50, 50, 6)])], 0,
    '圆的半径依次是 36、28、20，每次减少 8，下一步半径应为 12。',
    '“变小”的题一定要量出每次减了多少，不能只凭感觉。',
    F.row([F.fig([F.c(50, 50, 36)]), F.fig([F.c(50, 50, 28)]), F.fig([F.c(50, 50, 20)]), { k: 'q' }])));

  list.push(Q('figure', 1, '长方形每次按相同角度转动，问号处应该是哪一个？',
    [F.fig([F.r(25, 35, 50, 30, { rot: 45 })]), F.fig([F.r(25, 35, 50, 30, { rot: 60 })]), F.fig([F.r(25, 35, 50, 30, { rot: 30 })]), F.fig([F.r(25, 35, 50, 30, { rot: 90 })])], 0,
    '长方形依次转了 0°、15°、30°，每次加 15°，下一步应是 45°。',
    '旋转角度很小时，看长边的倾斜变化来判断。',
    F.row([F.fig([F.r(25, 35, 50, 30, { rot: 0 })]), F.fig([F.r(25, 35, 50, 30, { rot: 15 })]), F.fig([F.r(25, 35, 50, 30, { rot: 30 })]), { k: 'q' }])));

  list.push(Q('figure', 1, '三角形的个数在变化，问号处应该是哪一个？',
    [triGlyphs(4), triGlyphs(3), triGlyphs(5), triGlyphs(2)], 0,
    '三角形的个数依次是 1、2、3，每次多 1 个，下一个应有 4 个。',
    '数个数时从左往右数，别漏掉最边上那个。',
    F.row([triGlyphs(1), triGlyphs(2), triGlyphs(3), { k: 'q' }])));

  list.push(Q('figure', 1, '圆的填充状态在交替变化，问号处应该是哪一个？',
    [F.fig([F.c(50, 50, 30, '#243244')]), F.fig([F.c(50, 50, 30)]), F.fig([F.c(50, 50, 20, '#243244')]), F.fig([F.r(20, 20, 60, 60, { fill: '#243244' })])], 0,
    '圆按“实心、空心、实心、空心”交替，周期是 2，所以第 5 个与第 1 个相同，是实心圆。',
    '交替题找周期：第 5 个一定和第 3 个、第 1 个一样。',
    F.row([F.fig([F.c(50, 50, 30, '#243244')]), F.fig([F.c(50, 50, 30)]), F.fig([F.c(50, 50, 30, '#243244')]), F.fig([F.c(50, 50, 30)]), { k: 'q' }])));

  list.push(Q('figure', 1, '黑色小方块在四个角上按规律移动，问号处应该是哪一个？',
    [cornerChip(3), cornerChip(0), cornerChip(2), chipCenter()], 0,
    '小黑块依次在左上、右上、右下，沿顺时针每次移动一个角，下一个应在左下角。',
    '位置移动题把四个角按顺序编号，就不会数错。',
    F.row([cornerChip(0), cornerChip(1), cornerChip(2), { k: 'q' }])));

  list.push(Q('figure', 1, '观察九宫格，问号处应该是哪一个？',
    [F.fig([F.t(50, 50, 34)]), F.fig([F.c(50, 50, 32)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]])])], 0,
    '第一行全是圆，第二行全是正方形，第三行前两个都是三角形，所以问号处也应是三角形。',
    '九宫格先横着看每一行是不是同一种图形。',
    F.mat([F.fig([F.c(50, 50, 30)]), F.fig([F.c(50, 50, 30)]), F.fig([F.c(50, 50, 30)]),
      F.fig([F.r(18, 18, 64, 64)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.r(18, 18, 64, 64)]),
      F.fig([F.t(50, 50, 34)]), F.fig([F.t(50, 50, 34)]), null])));

  list.push(Q('figure', 1, '方框内竖线的数量在变化，问号处应该是哪一个？',
    [vLinesInBox(4), vLinesInBox(3), vLinesInBox(5), vLinesInBox(2)], 0,
    '方框里的竖线依次是 1 条、2 条、3 条，每次多 1 条，下一个应有 4 条。',
    '这道题只数竖线，注意不要把外框的左右两条边算进去。',
    F.row([vLinesInBox(1), vLinesInBox(2), vLinesInBox(3), { k: 'q' }])));

  list.push(Q('figure', 1, '黑点沿着边的中点按规律移动，问号处应该是哪一个？',
    [pointOnEdge(3), pointOnEdge(1), pointOnEdge(2), F.fig([F.d([[50, 50]], 7)])], 0,
    '黑点依次在上边、右边、下边的中点，沿顺时针每次移动一个位置，下一个应在左边的中点。',
    '点在边上移动时，先看它在哪个方向（上下左右），再看方向是顺时针还是逆时针。',
    F.row([pointOnEdge(0), pointOnEdge(1), pointOnEdge(2), { k: 'q' }])));

  list.push(Q('figure', 1, '三角形的朝向在交替变化，问号处应该是哪一个？',
    [F.fig([F.t(50, 50, 34)]), F.fig([F.t(50, 50, 34, 180)]), F.fig([F.t(50, 50, 34, 90)]), F.fig([F.t(50, 50, 34, 270)])], 0,
    '三角形按“尖朝上、尖朝下、尖朝上、尖朝下”交替，周期是 2，第 5 个应与第 1 个相同，尖朝上。',
    '朝向交替也是周期规律，只要确定周期是 2 还是 3。',
    F.row([F.fig([F.t(50, 50, 34)]), F.fig([F.t(50, 50, 34, 180)]), F.fig([F.t(50, 50, 34)]), F.fig([F.t(50, 50, 34, 180)]), { k: 'q' }])));

  /* ---------------- 进阶 ---------------- */
  list.push(Q('figure', 2, '观察九宫格，问号处应该是哪一个？',
    [frameWithDots('t', 3), frameWithDots('t', 2), frameWithDots('r', 3), frameWithDots('t', 4)], 0,
    '每一行的外框形状相同，内部黑点从左到右依次是 1、2、3 个。第三行外框是三角形，已经给出 1 个点和 2 个点，所以问号处应是三角形内有 3 个点。',
    '九宫格先按行看“什么在变、什么不变”。',
    F.mat([frameWithDots('c', 1), frameWithDots('c', 2), frameWithDots('c', 3),
      frameWithDots('r', 1), frameWithDots('r', 2), frameWithDots('r', 3),
      frameWithDots('t', 1), frameWithDots('t', 2), null])));

  list.push(Q('figure', 2, '图形每次按相同角度转动，问号处应该是哪一个？',
    [F.fig([F.t(50, 50, 36, 135)]), F.fig([F.t(50, 50, 36, 90)]), F.fig([F.t(50, 50, 36, 45)]), F.fig([F.t(50, 50, 36, 180)])], 0,
    '三角形依次转 0°、45°、90°，每次顺时针 45°，下一步应再转 45°，即 135°。',
    '角度递增的旋转，先量出每一步转了多少。',
    F.row([F.fig([F.t(50, 50, 36, 0)]), F.fig([F.t(50, 50, 36, 45)]), F.fig([F.t(50, 50, 36, 90)]), { k: 'q' }])));

  list.push(Q('figure', 2, '每一行的第三个图形由前两个图形组合而成，问号处应该是哪一个？',
    [F.fig([F.p([[50, 13], [88, 80], [12, 80]]), F.c(50, 50, 24)]), F.fig([F.r(16, 16, 68, 68)]), F.fig([F.c(50, 50, 38)]), F.fig([F.p([[50, 13], [88, 80], [12, 80]])])], 0,
    '第一行是方形与圆组合，第二行是三角形与方形组合，第三行已有圆和三角形，所以应把它们叠加在一起。',
    '叠加规律：第三个图形包含前两个图形的所有元素。',
    F.mat([F.fig([F.r(16, 16, 68, 68)]), F.fig([F.c(50, 50, 30)]), F.fig([F.r(16, 16, 68, 68), F.c(50, 50, 30)]),
      F.fig([F.p([[50, 13], [88, 80], [12, 80]])]), F.fig([F.r(16, 16, 68, 68)]), F.fig([F.p([[50, 13], [88, 80], [12, 80]]), F.r(26, 26, 48, 48)]),
      F.fig([F.c(50, 50, 30)]), F.fig([F.p([[50, 13], [88, 80], [12, 80]])]), null])));

  list.push(Q('figure', 2, '黑点数量按规律增加，问号处应该是哪一个？',
    [dotFig(7, true), dotFig(6, true), dotFig(5, true), dotFig(7, false)], 0,
    '黑点数量是 1、3、5，每次增加 2 个（连续奇数），下一项应为 7 个。',
    '增量为 2、4、6 时，数量是 1、3、5、7 这样的奇数序列。',
    F.row([dotFig(1, true), dotFig(3, true), dotFig(5, true), { k: 'q' }])));

  list.push(Q('figure', 2, '外框的边数在变化，问号处应该是哪一个？',
    [F.polyFig(6), F.polyFig(5), F.polyFig(4), F.polyFig(7)], 0,
    '外框依次是三角形、四边形、五边形，边数每次加 1，下一个应是六边形。',
    '边数规律直接数多边形的边。',
    F.row([F.polyFig(3), F.polyFig(4), F.polyFig(5), { k: 'q' }])));

  list.push(Q('figure', 2, '圆内阴影部分在增加，问号处应该是哪一个？',
    [F.pieFig(4, 4), F.pieFig(3, 4), F.pieFig(2, 4), F.pieFig(1, 4)], 0,
    '阴影依次占 1/4、2/4、3/4，每次增加 1/4，下一项应是整个圆都被填满。',
    '比例变化题先算出每一格代表几分之几。',
    F.row([F.pieFig(1, 4), F.pieFig(2, 4), F.pieFig(3, 4), { k: 'q' }])));

  list.push(Q('figure', 2, '三角形在旋转的同时颜色也在变化，问号处应该是哪一个？',
    [F.fig([F.t(50, 50, 36, 270, '#243244')]), F.fig([F.t(50, 50, 36, 270)]), F.fig([F.t(50, 50, 36, 315, '#243244')]), F.fig([F.t(50, 50, 36, 180, '#243244')])], 0,
    '三角形每次顺时针转 90°，填充状态按“空、实、空、实”交替。第四个图形应转到 270° 并且是实心。',
    '双规律题要把“形状变化”和“颜色变化”分开验证。',
    F.row([F.fig([F.t(50, 50, 36, 0)]), F.fig([F.t(50, 50, 36, 90, '#243244')]), F.fig([F.t(50, 50, 36, 180)]), { k: 'q' }])));

  list.push(Q('figure', 2, '每一行图形的数量在变化，问号处应该是哪一个？',
    [triGlyphs(1), triGlyphs(2), triGlyphs(3), F.fig([F.c(50, 50, 26)])], 0,
    '每一行的图形数量从左到右依次是 3、2、1，逐行减 1。第三行已有 3 个三角形和 2 个三角形，问号处应是 1 个三角形。',
    '“每行递减”时，先看行内从第 1 格到第 3 格是加还是减。',
    F.mat([dotFig(3), dotFig(2), dotFig(1),
      dotFig(3), dotFig(2), dotFig(1),
      triGlyphs(3), triGlyphs(2), null])));

  list.push(Q('figure', 2, '观察九宫格，问号处应该是哪一个？',
    [frameWithDots('c', 3), frameWithDots('c', 2), frameWithDots('c', 4), frameWithDots('r', 3)], 0,
    '每一列的外框形状相同：第一列是圆，第二列是正方形，第三列是三角形；而每一列内部的黑点从上到下依次是 1、2、3 个。第一列已有 1 个点和 2 个点，所以问号处应是圆内有 3 个点。',
    '九宫格的行、列可能各管一个特征；这次是“按列看形状、按列数点数”。',
    F.mat([frameWithDots('c', 1), frameWithDots('r', 1), frameWithDots('t', 1),
      frameWithDots('c', 2), frameWithDots('r', 2), frameWithDots('t', 2),
      null, frameWithDots('r', 3), frameWithDots('t', 3)])));

  list.push(Q('figure', 2, '三角形每次按相同角度转动，问号处应该是哪一个？',
    [F.fig([F.t(50, 50, 36, 180)]), F.fig([F.t(50, 50, 36, 240)]), F.fig([F.t(50, 50, 36, 120)]), F.fig([F.t(50, 50, 36, 90)])], 0,
    '三角形依次转到 0°、60°、120°，每次顺时针 60°，下一步应是 180°（尖朝下）。',
    '转 60° 时三角形看起来还像“斜着”，可用一个顶点位置作参照。',
    F.row([F.fig([F.t(50, 50, 36, 0)]), F.fig([F.t(50, 50, 36, 60)]), F.fig([F.t(50, 50, 36, 120)]), { k: 'q' }])));

  list.push(Q('figure', 2, '黑色小方块在四个角上按规律移动，问号处应该是哪一个？',
    [cornerChip(1), cornerChip(0), cornerChip(2), chipCenter()], 0,
    '小黑块依次在左上、左下、右下，沿逆时针每次移动一个角，下一个应在右上角。',
    '同一种“四角移动”，顺时针和逆时针的结果完全不同，先定方向再选答案。',
    F.row([cornerChip(0), cornerChip(3), cornerChip(2), { k: 'q' }])));

  list.push(Q('figure', 2, '阴影部分占整个圆的比例在变化，问号处应该是哪一个？',
    [F.pieFig(1, 5), F.pieFig(1, 4), F.pieFig(1, 6), F.pieFig(2, 5)], 0,
    '阴影依次占圆的 1/2、1/3、1/4，分母每次加 1，下一个应是 1/5。',
    '比例题先数“整圆被分成几份”，再看阴影占几份。',
    F.row([F.pieFig(1, 2), F.pieFig(1, 3), F.pieFig(1, 4), { k: 'q' }])));

  list.push(Q('figure', 2, '每一行的第三个图形是前两个图形的共同部分，问号处应该是哪一个？',
    [F.fig([F.c(50, 50, 30)]), F.fig([F.t(50, 50, 34)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.c(50, 50, 30), F.t(50, 50, 34)])], 0,
    '第一行前两个图形都有正方形，所以第三个是正方形；第二行都有三角形，第三个是三角形；第三行前两个都含圆，所以问号处应是圆。',
    '“求同”叠加：只保留在两个图形里都出现过的元素。',
    F.mat([F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.r(18, 18, 64, 64)]),
      F.fig([F.t(50, 50, 34), F.r(24, 24, 52, 52)]), F.fig([F.t(50, 50, 34)]), F.fig([F.t(50, 50, 34)]),
      F.fig([F.c(50, 50, 30), F.t(50, 50, 40)]), F.fig([F.c(50, 50, 30)]), null])));

  list.push(Q('figure', 2, '阴影小格在九宫格中按规律移动，问号处应该是哪一个？',
    [shadowGrid(3), shadowGrid(5), shadowGrid(1), shadowGrid(4)], 0,
    '阴影从左上格出发，沿外圈顺时针每次移动一格：左上→上中→右上，下一个应是右中格。',
    '九宫格移动题要区分“走外圈”还是“逐行逐列”，这里阴影从未进入中间格。',
    F.row([shadowGrid(0), shadowGrid(1), shadowGrid(2), { k: 'q' }])));

  list.push(Q('figure', 2, '多边形的边数在变化，问号处应该是哪一个？',
    [F.polyFig(9), F.polyFig(8), F.polyFig(7), F.polyFig(10)], 0,
    '边数依次是 3、5、7，每次增加 2，下一个应是 9 边形。',
    '边数是奇数递增时，不要误判成“每次加 1”。',
    F.row([F.polyFig(3), F.polyFig(5), F.polyFig(7), { k: 'q' }])));

  list.push(Q('figure', 2, '外框不变，内部黑点在增加，问号处应该是哪一个？',
    [polyWithDots(5, 3), polyWithDots(5, 2), polyWithDots(6, 3), polyWithDots(4, 3)], 0,
    '外框始终是五边形，内部黑点依次是 0 个、1 个、2 个，下一个应是 3 个。',
    '“有一个特征始终不变”时，先把它排除，只看变化的那个。',
    F.row([polyWithDots(5, 0), polyWithDots(5, 1), polyWithDots(5, 2), { k: 'q' }])));

  list.push(Q('figure', 2, '圆的大小和内部黑点都在变化，问号处应该是哪一个？',
    [circleDots(18, 3), circleDots(22, 3), circleDots(18, 2), circleDots(14, 4)], 0,
    '圆的半径依次是 30、26、22，每次缩小 4；内部黑点依次是 0 个、1 个、2 个，每次加 1。下一个应是半径 18、含 3 个黑点。',
    '两个特征同时变化时，分别推出“大小”和“数量”，再到选项里筛。',
    F.row([circleDots(30, 0), circleDots(26, 1), circleDots(22, 2), { k: 'q' }])));

  list.push(Q('figure', 2, '观察九宫格，方框内线条数量按规律变化，问号处应该是哪一个？',
    [vLinesInBox(5), vLinesInBox(4), vLinesInBox(3), vLinesInBox(6)], 0,
    '每一行从左到右线条数各加 1：第一行 1、2、3，第二行 2、3、4，第三行 3、4、?，所以问号处是 5 条竖线。',
    '矩阵里的数字规律，可以先看行内差，再看行与行之间差多少。',
    F.mat([vLinesInBox(1), vLinesInBox(2), vLinesInBox(3),
      vLinesInBox(2), vLinesInBox(3), vLinesInBox(4),
      vLinesInBox(3), vLinesInBox(4), null])));

  /* ---------------- 挑战 ---------------- */
  list.push(Q('figure', 3, '每一行的第三个图形是前两个图形叠加的结果，问号处应该是哪一个？',
    [F.fig([F.c(50, 50, 24), F.p([[50, 14], [86, 50], [50, 86], [14, 50]])]), F.fig([F.c(50, 50, 30), F.r(20, 20, 60, 60)]), F.fig([F.r(20, 20, 60, 60), F.p([[50, 14], [86, 50], [50, 86], [14, 50]])]), F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]])])], 0,
    '第一行是方形叠圆，第二行是三角形叠方形，第三行已有圆和菱形，所以问号处应是圆与菱形叠加。',
    '叠加题只需确认“前两个图形的元素是否都出现在第三个里”。',
    F.mat([F.fig([F.r(20, 20, 60, 60)]), F.fig([F.c(50, 50, 32)]), F.fig([F.r(20, 20, 60, 60), F.c(50, 50, 32)]),
      F.fig([F.p([[50, 13], [88, 80], [12, 80]])]), F.fig([F.r(20, 20, 60, 60)]), F.fig([F.p([[50, 13], [88, 80], [12, 80]]), F.r(28, 28, 44, 44)]),
      F.fig([F.c(50, 50, 32)]), F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]])]), null])));

  list.push(Q('figure', 3, '九宫格中黑点数量遵循同一规律，问号处应该是哪一个？',
    [dotFig(5, true), dotFig(4, true), dotFig(6, true), dotFig(7, true)], 0,
    '每一行中，第三个格子的黑点数等于前两个之和：1+2=3，2+3=5。第三行 1+4=5，所以问号处应有 5 个黑点。',
    '九宫格出现数字关系时，优先试“前两格相加得第三格”。',
    F.mat([dotFig(1, true), dotFig(2, true), dotFig(3, true),
      dotFig(2, true), dotFig(3, true), dotFig(5, true),
      dotFig(1, true), dotFig(4, true), null])));

  list.push(Q('figure', 3, '图形同时在两个特征上变化，问号处应该是哪一个？',
    [polyWithDots(6, 2), polyWithDots(6, 1), polyWithDots(5, 2), polyWithDots(7, 2)], 0,
    '外框边数依次 3、4、5，每次加 1；内部黑点始终保持 2 个。所以下一个应是六边形内含 2 个黑点。',
    '两个特征同时变化时，逐个特征单独验证，别被另一个干扰。',
    F.row([polyWithDots(3, 2), polyWithDots(4, 2), polyWithDots(5, 2), { k: 'q' }])));

  list.push(Q('figure', 3, '两个图形的位置在不断交换，问号处应该是哪一个？',
    [twoGlyphs([squareAt(27, 50, 28)], [circleAt(73, 50, 14)]),
      twoGlyphs([circleAt(27, 50, 14)], [squareAt(73, 50, 28)]),
      twoGlyphs([circleAt(27, 50, 14)], [circleAt(73, 50, 14)]),
      twoGlyphs([squareAt(27, 50, 28)], [squareAt(73, 50, 28)])], 0,
    '圆和方的位置按“圆左方右、方左圆右、圆左方右”交替，周期为 2。第四个图形应回到“方左圆右”。',
    '周期为 2 的规律，第 1 个和第 3 个相同，第 2 个和第 4 个相同。',
    F.row([twoGlyphs([circleAt(27, 50, 14)], [squareAt(73, 50, 28)]),
      twoGlyphs([squareAt(27, 50, 28)], [circleAt(73, 50, 14)]),
      twoGlyphs([circleAt(27, 50, 14)], [squareAt(73, 50, 28)]), { k: 'q' }])));

  list.push(Q('figure', 3, '每一列的图形相同、大小依次变小，问号处应该是哪一个？',
    [F.fig([F.t(50, 50, 17)]), F.fig([F.t(50, 50, 34)]), F.fig([F.t(50, 50, 26)]), F.fig([F.c(50, 50, 17)])], 0,
    '第一列是三个圆、第二列是三个方形，都从大到小；第三列应是三个三角形，同样从大到小，所以问号处是最小的三角形。',
    '按列看：先确认“形状种类”，再确认“大小顺序”。',
    F.mat([F.fig([F.c(50, 50, 40)]), F.fig([F.r(4, 4, 92, 92)]), F.fig([F.t(50, 50, 44)]),
      F.fig([F.c(50, 50, 28)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.t(50, 50, 30)]),
      F.fig([F.c(50, 50, 16)]), F.fig([F.r(32, 32, 36, 36)]), null])));

  list.push(Q('figure', 3, '黑点的数量和颜色同时变化，问号处应该是哪一个？',
    [dotFig(4, true), dotFig(4, false), dotFig(5, true), dotFig(3, true)], 0,
    '数量依次是 1、2、3，每次加 1；颜色按“空心、实心、空心、实心”交替。第四个图形应有 4 个点且为实心。',
    '遇到“数量 + 颜色”双规律，先各自独立推出应满足的条件，再到选项里筛选。',
    F.row([dotFig(1, false), dotFig(2, true), dotFig(3, false), { k: 'q' }])));

  list.push(Q('figure', 3, '图形内部的黑点数与外形边数存在固定关系，问号处应该是哪一个？',
    [polyWithDots(6, 6), polyWithDots(6, 5), polyWithDots(5, 6), polyWithDots(7, 7)], 0,
    '三角形内 3 个点、四边形内 4 个点、五边形内 5 个点，内部点数始终等于外框边数。下一个应是六边形内 6 个点。',
    '“数量相等”类规律，把两个数字分别数出来对照即可。',
    F.row([polyWithDots(3, 3), polyWithDots(4, 4), polyWithDots(5, 5), { k: 'q' }])));

  list.push(Q('figure', 3, '箭头每次转动的角度在增加，问号处应该是哪一个？',
    [F.fig([F.a(50, 50, 135, 60)]), F.fig([F.a(50, 50, 90, 60)]), F.fig([F.a(50, 50, 180, 60)]), F.fig([F.a(50, 50, 45, 60)])], 0,
    '箭头依次指向 0°、45°、90°，每次多转 45°，下一步应为 135°。',
    '角度递增要按“步长固定”累加，不要只看最后两个。',
    F.row([F.fig([F.a(50, 50, 0, 60)]), F.fig([F.a(50, 50, 45, 60)]), F.fig([F.a(50, 50, 90, 60)]), { k: 'q' }])));

  list.push(Q('figure', 3, '每一行的第三个图形是前两个图形“去掉相同、留下不同”的结果，问号处应该是哪一个？',
    [F.fig([F.t(50, 50, 36)]), F.fig([F.c(50, 50, 30)]), F.fig([F.r(18, 18, 64, 64)]), F.fig([F.c(50, 50, 30), F.t(50, 50, 36)])], 0,
    '第一行：正方形在两图中都出现，抵消掉，只剩圆；第二行：三角形抵消，只剩正方形；第三行：圆抵消，只剩三角形。',
    '“求异”叠加：两个图都有的元素删掉，只留只出现一次的元素。',
    F.mat([F.fig([F.r(18, 18, 64, 64)]), F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), F.fig([F.c(50, 50, 30)]),
      F.fig([F.t(50, 50, 36)]), F.fig([F.t(50, 50, 36), F.r(24, 24, 52, 52)]), F.fig([F.r(24, 24, 52, 52)]),
      F.fig([F.c(50, 50, 30)]), F.fig([F.c(50, 50, 30), F.t(50, 50, 36)]), null])));

  list.push(Q('figure', 3, '圆被直径分割成的块数在变化，问号处应该是哪一个？',
    [circleDiameters(4), circleDiameters(5), circleDiameters(3), circleDiameters(6)], 0,
    '1 条直径把圆分成 2 块，2 条分成 4 块，3 条分成 6 块，每次多 2 块。所以 4 条直径应分成 8 块。',
    '几条直径都过圆心时，每加一条就多切出 2 块，块数 = 直径数 × 2。',
    F.row([circleDiameters(1), circleDiameters(2), circleDiameters(3), { k: 'q' }])));

  list.push(Q('figure', 3, '图形内部的黑点数与外形边数存在固定关系，问号处应该是哪一个？',
    [polyWithDots(6, 4), polyWithDots(6, 3), polyWithDots(5, 4), polyWithDots(7, 4)], 0,
    '三角形 3 条边、内部 1 个点；四边形 4 条边、2 个点；五边形 5 条边、3 个点。点数始终比边数少 2，所以六边形应有 4 个点。',
    '这道题的点和边不是相等而是差 2，验证时要拿两三个图形一起对。',
    F.row([polyWithDots(3, 1), polyWithDots(4, 2), polyWithDots(5, 3), { k: 'q' }])));

  list.push(Q('figure', 3, '黑点的数量和填充状态同时变化，问号处应该是哪一个？',
    [dotFig(5, true), dotFig(5, false), dotFig(6, true), dotFig(4, true)], 0,
    '黑点数量依次是 2、3、4，每次加 1；填充状态按“空心、实心、空心”交替。第四个应是 5 个点且为实心。',
    '数量与颜色两条规律分开推，最后合并成一个条件再筛选。',
    F.row([dotFig(2, false), dotFig(3, true), dotFig(4, false), { k: 'q' }])));

  list.push(Q('figure', 3, '三角形的个数和朝向同时变化，问号处应该是哪一个？',
    [multiTri(4, 12, 135), multiTri(4, 12, 90), multiTri(3, 14, 135), multiTri(4, 16, 135)], 0,
    '三角形个数依次是 1、2、3，每次加 1；同时每个三角形依次顺时针转 45°。第四个应是 4 个三角形，各转 135°。',
    '个数增加会让单个图形变小，判断朝向时看最左边那个就可以。',
    F.row([multiTri(1, 24, 0), multiTri(2, 20, 45), multiTri(3, 16, 90), { k: 'q' }])));

  list.push(Q('figure', 3, '边数和内部黑点数同时在减少，问号处应该是哪一个？',
    [polyWithDots(3, 0), polyWithDots(3, 1), polyWithDots(4, 0), polyWithDots(4, 2)], 0,
    '边数依次是 6、5、4，每次减 1；内部点数依次是 3、2、1，每次减 1。第四个应是三角形，且内部没有黑点。',
    '两条都在递减时，先各推一步，再合起来看是否只有一个选项同时满足。',
    F.row([polyWithDots(6, 3), polyWithDots(5, 2), polyWithDots(4, 1), { k: 'q' }])));

  list.push(Q('figure', 3, '两条射线的夹角在按规律增大，问号处应该是哪一个？',
    [angleFig(60), angleFig(45), angleFig(75), angleFig(30)], 0,
    '夹角依次是 15°、30°、45°，每次增加 15°，下一个应是 60°。',
    '角度题用“直角的一半（45°）、直角的三分之一（30°）”做参照来估。',
    F.row([angleFig(15), angleFig(30), angleFig(45), { k: 'q' }])));

  list.push(Q('figure', 3, '阴影小格在九宫格外圈按规律移动，问号处应该是哪一个？',
    [shadowGrid(6), shadowGrid(4), shadowGrid(8), shadowGrid(2)], 0,
    '阴影沿外圈顺时针每次跳 2 格：左上(0)→右上(2)→右下(4)，下一个应是左下(6)。',
    '“跳格”题把外圈 8 个格子依次编号 0–7，再按步长数，不容易错。',
    F.row([shadowGrid(0), shadowGrid(2), shadowGrid(4), { k: 'q' }])));

  list.push(Q('figure', 3, '三角形的个数在增加，同时每个三角形越来越小，问号处应该是哪一个？',
    [multiTri(4, 10), multiTri(4, 14), multiTri(3, 10), multiTri(5, 8)], 0,
    '三角形个数依次是 1、2、3，每次加 1；单个三角形越来越小。第四个应是 4 个更小的三角形。',
    '个数变多时总宽度不变，每个图形自然被挤小，别把“变小”当成单独的规律去数。',
    F.row([multiTri(1, 30), multiTri(2, 22), multiTri(3, 15), { k: 'q' }])));

  list.push(Q('figure', 3, '九宫格中，第三个图形的边数是前两个图形边数之和，问号处应该是哪一个？',
    [F.polyFig(9), F.polyFig(8), F.polyFig(10), F.polyFig(7)], 0,
    '第一行 3 + 4 = 7 条边，第二行 4 + 4 = 8 条边，第三行 5 + 4 = 9 条边，所以问号处是九边形。',
    '边数相加的题，先把每格的边数写出来，再看行或列的数字关系。',
    F.mat([F.polyFig(3), F.polyFig(4), F.polyFig(7),
      F.polyFig(4), F.polyFig(4), F.polyFig(8),
      F.polyFig(5), F.polyFig(4), null])));

  /* 旋转且可缩放的长方形（中心固定） */
  function mkRotRect(size, size2, rot) {
    var s = size, h = s * 0.6;
    return F.r(50 - s / 2, 50 - h / 2, s, h, { rot: rot });
  }


  /* ================= 扩充题库（图形规律，沿用上面的图元函数） ================= */
  function addFig(level, stem, ans, wrongs, explain, tip, stemFig) {
    var seen = {}, opts = [ans], key = JSON.stringify(ans);
    wrongs.forEach(function (o) {
      var k = JSON.stringify(o);
      if (k === key || seen[k]) return;
      seen[k] = 1;
      opts.push(o);
    });
    if (opts.length < 4) return;
    list.push(Q('figure', level, stem, opts, 0, explain, tip, stemFig));
  }

  var N_SQ = F.fig([F.r(18, 18, 64, 64)]);
  var N_CI = F.fig([F.c(50, 50, 30)]);
  var N_TRI = F.fig([F.t(50, 50, 34)]);
  var N_DIA = F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]])]);
  var N_Q = { k: 'q' };

  /* ---- 基础 ---- */
  addFig(1, '黑点的数量按规律变化，问号处应该是哪一个？',
    dotFig(6, true), [dotFig(7, true), dotFig(5, true), dotFig(6, false)],
    '黑点依次是 3 个、4 个、5 个，每次多 1 个，所以下一个应是 6 个。',
    '数量题先数“有几个”，再算每次增加多少。',
    F.row([dotFig(3, true), dotFig(4, true), dotFig(5, true), N_Q]));

  addFig(1, '黑点的数量在减少，问号处应该是哪一个？',
    dotFig(3, true), [dotFig(2, true), dotFig(4, true), dotFig(3, false)],
    '黑点依次是 6 个、5 个、4 个，每次少 1 个，所以下一个应是 3 个。',
    '递减规律同样要数清差值，注意别把“空心点”当成黑点。',
    F.row([dotFig(6, true), dotFig(5, true), dotFig(4, true), N_Q]));

  addFig(1, '外框的边数按规律变化，问号处应该是哪一个？',
    F.polyFig(7), [F.polyFig(6), F.polyFig(8), F.polyFig(5)],
    '外框依次是四边形、五边形、六边形，边数每次加 1，所以下一个应是七边形。',
    '边数规律直接数多边形的边，注意别把圆当成“零边形”来数。',
    F.row([F.polyFig(4), F.polyFig(5), F.polyFig(6), N_Q]));

  addFig(1, '箭头每次按相同角度转动，问号处应该是哪一个？',
    F.fig([F.a(50, 50, 180, 62)]), [F.fig([F.a(50, 50, 240, 62)]), F.fig([F.a(50, 50, 120, 62)]), F.fig([F.a(50, 50, 90, 62)])],
    '箭头依次指向 0°、60°、120°（顺时针每次转 60°），下一步应再转 60°，指向 180°（朝下）。',
    '转 60° 时箭头是斜的，可用“箭头与竖线的夹角”来判断转了多少。',
    F.row([F.fig([F.a(50, 50, 0, 62)]), F.fig([F.a(50, 50, 60, 62)]), F.fig([F.a(50, 50, 120, 62)]), N_Q]));

  addFig(1, '黑色小方块在四个角上按规律移动，问号处应该是哪一个？',
    cornerChip(0), [cornerChip(1), cornerChip(2), chipCenter()],
    '小黑块依次在右上、右下、左下，沿顺时针每次移动一个角，下一个应回到左上角。',
    '四个角按顺时针编号 0—3，走满一圈就回到起点。',
    F.row([cornerChip(1), cornerChip(2), cornerChip(3), N_Q]));

  addFig(1, '小方块的数量按规律变化，问号处应该是哪一个？',
    F.smallSquares(5), [F.smallSquares(4), F.smallSquares(6), F.smallSquares(3)],
    '小方块依次是 2 个、3 个、4 个，每次多 1 个，下一个应有 5 个。',
    '只数内部的小方块，不要把外层边框算进去。',
    F.row([F.smallSquares(2), F.smallSquares(3), F.smallSquares(4), N_Q]));

  addFig(1, '同心圆的数量按规律变化，问号处应该是哪一个？',
    F.nestedCircles(5), [F.nestedCircles(4), F.nestedCircles(6), F.nestedCircles(3)],
    '同心圆依次是 2 层、3 层、4 层，每次多 1 层，下一个应有 5 层。',
    '数同心圆的层数就是数“有几个圈”。',
    F.row([F.nestedCircles(2), F.nestedCircles(3), F.nestedCircles(4), N_Q]));

  addFig(1, '圆的半径按规律变化，问号处应该是哪一个？',
    F.fig([F.c(50, 50, 26)]), [F.fig([F.c(50, 50, 32)]), F.fig([F.c(50, 50, 20)]), F.fig([F.c(50, 50, 14)])],
    '圆的半径依次是 8、14、20，每次增加 6，下一步半径应为 26。',
    '比较圆的直径比比较半径更好判断，直径同样每次增加 12。',
    F.row([F.fig([F.c(50, 50, 8)]), F.fig([F.c(50, 50, 14)]), F.fig([F.c(50, 50, 20)]), N_Q]));

  addFig(1, '三角形每次按相同角度转动，问号处应该是哪一个？',
    F.fig([F.t(50, 50, 34, 0)]), [F.fig([F.t(50, 50, 34, 90)]), F.fig([F.t(50, 50, 34, 180)]), F.fig([F.t(50, 50, 34, 270)])],
    '三角形每次顺时针转 120°：0°、120°、240°，再转 120° 就是 360°，回到初始的尖朝上。',
    '转 120° 是正三角形的“自身重合角”，转三次正好回到原样。',
    F.row([F.fig([F.t(50, 50, 34, 0)]), F.fig([F.t(50, 50, 34, 120)]), F.fig([F.t(50, 50, 34, 240)]), N_Q]));

  addFig(1, '方框内竖线的数量在变化，问号处应该是哪一个？',
    vLinesInBox(6), [vLinesInBox(5), vLinesInBox(7), vLinesInBox(4)],
    '方框里的竖线依次是 3 条、4 条、5 条，每次多 1 条，下一个应有 6 条。',
    '数线时忽略外框，只数框内画出来的线。',
    F.row([vLinesInBox(3), vLinesInBox(4), vLinesInBox(5), N_Q]));

  addFig(1, '黑点沿着边的中点按规律移动，问号处应该是哪一个？',
    pointOnEdge(2), [pointOnEdge(0), pointOnEdge(1), pointOnEdge(3)],
    '黑点依次在左边、上边、右边，沿顺时针每次移动一个位置，下一个应到下边的中点。',
    '把四个边的中点按顺时针编号（上 0、右 1、下 2、左 3），就不会数错。',
    F.row([pointOnEdge(3), pointOnEdge(0), pointOnEdge(1), N_Q]));

  addFig(1, '三角形的个数在变化，问号处应该是哪一个？',
    triGlyphs(5), [triGlyphs(4), triGlyphs(6), triGlyphs(3)],
    '三角形依次是 2 个、3 个、4 个，每次多 1 个，下一个应有 5 个。',
    '个数变多时每个图形会变小，但仍要一一点数，不能只看“看起来变多了”。',
    F.row([triGlyphs(2), triGlyphs(3), triGlyphs(4), N_Q]));

  addFig(1, '阴影小格在九宫格中按规律移动，问号处应该是哪一个？',
    shadowGrid(6), [shadowGrid(7), shadowGrid(5), shadowGrid(2)],
    '阴影依次在左中、正中、右中，每步向右移动一格，再走一格就换到下一行最左边，即左下格。',
    '九宫格按“从左到右、从上到下”编号 0—8，移动时按编号累加最稳妥。',
    F.row([shadowGrid(3), shadowGrid(4), shadowGrid(5), N_Q]));

  addFig(1, '方框内横线的数量在变化，问号处应该是哪一个？',
    F.linesInBox(5), [F.linesInBox(4), F.linesInBox(6), F.linesInBox(3)],
    '方框里的横线依次是 2 条、3 条、4 条，每次多 1 条，下一个应有 5 条。',
    '横线题只数水平线，不要受外框上下两条边干扰。',
    F.row([F.linesInBox(2), F.linesInBox(3), F.linesInBox(4), N_Q]));

  addFig(1, '图形的大小按规律交替变化，问号处应该是哪一个？',
    F.fig([F.c(50, 50, 32)]), [F.fig([F.c(50, 50, 18)]), F.fig([F.r(34, 34, 32, 32)]), F.fig([F.r(41, 41, 18, 18)])],
    '圆按“大、小、大、小”交替，周期是 2，所以第 5 个应与第 1 个相同，是大圆。',
    '交替规律只要确定周期，第 n 个图形就等于第 n−周期 个图形。',
    F.row([F.fig([F.c(50, 50, 32)]), F.fig([F.c(50, 50, 18)]), F.fig([F.c(50, 50, 32)]), F.fig([F.c(50, 50, 18)]), N_Q]));

  addFig(1, '正方形与三角形按规律交替出现，问号处应该是哪一个？',
    N_SQ, [N_TRI, N_CI, N_DIA],
    '方形与三角形交替出现：方、三角、方、三角，周期是 2，所以下一个应回到方形。',
    '两种图形交替时，奇数位是同一种、偶数位是同一种。',
    F.row([N_SQ, N_TRI, N_SQ, N_TRI, N_Q]));

  /* ---- 进阶 ---- */
  addFig(2, '外框的边数按规律变化，问号处应该是哪一个？',
    F.polyFig(9), [F.polyFig(8), F.polyFig(10), F.polyFig(7)],
    '外框依次是六边形、七边形、八边形，边数每次加 1，所以下一个应是九边形。',
    '边数多时容易数错，可以数“角”的个数，与边数相同。',
    F.row([F.polyFig(6), F.polyFig(7), F.polyFig(8), N_Q]));

  addFig(2, '观察九宫格，每一行的边数从左到右依次增加，问号处应该是哪一个？',
    F.polyFig(7), [F.polyFig(6), F.polyFig(8), F.polyFig(5)],
    '第一行 3、4、5，第二行 4、5、6，每行从左到右边数加 1，且下一行比上一行整体多 1。第三行是 5、6、?，所以问号处是七边形。',
    '矩阵题先看行内差，再看行与行之间差多少，两条规律要同时成立。',
    F.mat([F.polyFig(3), F.polyFig(4), F.polyFig(5),
      F.polyFig(4), F.polyFig(5), F.polyFig(6),
      F.polyFig(5), F.polyFig(6), null]));

  addFig(2, '观察九宫格，问号处应该是哪一个？',
    frameWithDots('c', 1), [frameWithDots('r', 1), frameWithDots('c', 2), frameWithDots('t', 1)],
    '每一列的外框形状相同（第一列圆、第二列方、第三列三角），每一行内部的黑点个数相同（第一行 3 个、第二行 2 个、第三行 1 个）。问号处在第一列、第三行，应是“圆内有 1 个点”。',
    '行列各管一个特征时，先分别确定“形状看哪一维、数量看哪一维”。',
    F.mat([frameWithDots('c', 3), frameWithDots('r', 3), frameWithDots('t', 3),
      frameWithDots('c', 2), frameWithDots('r', 2), frameWithDots('t', 2),
      null, frameWithDots('r', 1), frameWithDots('t', 1)]));

  addFig(2, '箭头每次按相同角度转动，问号处应该是哪一个？',
    F.fig([F.a(50, 50, 135, 62)]), [F.fig([F.a(50, 50, 180, 62)]), F.fig([F.a(50, 50, 90, 62)]), F.fig([F.a(50, 50, 225, 62)])],
    '箭头依次指向 0°、45°、90°，每次顺时针转 45°，下一步应指向 135°（右下方）。',
    '45° 这样的中间角度，看箭头与水平、垂直方向的相对关系最准。',
    F.row([F.fig([F.a(50, 50, 0, 62)]), F.fig([F.a(50, 50, 45, 62)]), F.fig([F.a(50, 50, 90, 62)]), N_Q]));

  addFig(2, '阴影小格在九宫格中按规律移动，问号处应该是哪一个？',
    shadowGrid(8), [shadowGrid(7), shadowGrid(5), shadowGrid(6)],
    '阴影从右上格出发，每次沿对角线方向走 2 格：2 → 4（中心）→ 6（左下）→ 8（右下）。所以问号处是右下格。',
    '“跳格”题把九宫格按 0—8 编号，再按固定步长累加，最后落到哪一格最清楚。',
    F.row([shadowGrid(2), shadowGrid(4), shadowGrid(6), N_Q]));

  addFig(2, '每一行的第三个图形是前两个图形的共同部分，问号处应该是哪一个？',
    N_DIA, [N_SQ, N_CI, N_TRI],
    '第一行“方 + 圆”与“方 + 菱”共同含有方形，所以第三个是方形；第二行“圆 + 三角”与“圆 + 菱”共同含有圆，第三个是圆；第三行“菱 + 方”与“菱 + 三角”共同含有菱形，所以问号处是菱形。',
    '“求同”叠加只保留在两个图形里都出现过的元素。',
    F.mat([F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), F.fig([F.r(18, 18, 64, 64), F.p([[50, 14], [86, 50], [50, 86], [14, 50]])]), F.fig([F.r(18, 18, 64, 64)]),
      F.fig([F.c(50, 50, 30), F.t(50, 50, 34)]), F.fig([F.c(50, 50, 30), F.p([[50, 14], [86, 50], [50, 86], [14, 50]])]), F.fig([F.c(50, 50, 30)]),
      F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]]), F.r(26, 26, 48, 48)]), F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]]), F.t(50, 50, 30)]), null]));

  addFig(2, '每一行去掉两个图形共有的部分，剩下的组成第三个图形，问号处应该是哪一个？',
    N_DIA, [N_SQ, N_CI, N_TRI],
    '第一行“方 + 圆”去掉方形，剩圆；第二行“三角 + 圆”去掉圆，剩三角；第三行“菱 + 方”去掉方形，剩菱形。所以问号处是菱形。',
    '“求异”叠加与“求同”正好相反：共有的删掉，只留独有的。',
    F.mat([F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), N_SQ, N_CI,
      F.fig([F.t(50, 50, 34), F.c(50, 50, 30)]), N_CI, N_TRI,
      F.fig([F.p([[50, 14], [86, 50], [50, 86], [14, 50]]), N_SQ.s[0]]), N_SQ, null]));

  addFig(2, '黑点的数量按规律增加，问号处应该是哪一个？',
    dotFig(7, true), [dotFig(6, true), dotFig(5, true), dotFig(7, false)],
    '黑点依次是 4 个、5 个、6 个，每次多 1 个，下一个应是 7 个。',
    '点数接近时最容易数错，可以按“上下两列各几个”分组去数。',
    F.row([dotFig(4, true), dotFig(5, true), dotFig(6, true), N_Q]));

  addFig(2, '方框内竖线的数量在减少，问号处应该是哪一个？',
    vLinesInBox(1), [vLinesInBox(2), vLinesInBox(3), chipCenter()],
    '竖线依次是 4 条、3 条、2 条，每次少 1 条，下一个应有 1 条。',
    '递减题要一路数到底，别在“看起来差不多”时随手选。',
    F.row([vLinesInBox(4), vLinesInBox(3), vLinesInBox(2), N_Q]));

  addFig(2, '阴影部分占整个圆的比例在变化，问号处应该是哪一个？',
    F.pieFig(5, 6), [F.pieFig(4, 6), F.pieFig(1, 2), F.pieFig(1, 3)],
    '阴影依次占 2/6、3/6、4/6，每次增加 1/6，下一项应是 5/6。',
    '比例题先确认“圆被平均分成几份”，再数阴影占几份。',
    F.row([F.pieFig(2, 6), F.pieFig(3, 6), F.pieFig(4, 6), N_Q]));

  addFig(2, '两条射线的夹角按规律变化，问号处应该是哪一个？',
    angleFig(50), [angleFig(60), angleFig(45), angleFig(70)],
    '夹角依次是 20°、30°、40°，每次增加 10°，下一个应是 50°。',
    '角度题可以用“半个直角 45°”作参照，估出比它大还是小。',
    F.row([angleFig(20), angleFig(30), angleFig(40), N_Q]));

  addFig(2, '图形内部的黑点数与外形边数存在固定关系，问号处应该是哪一个？',
    polyWithDots(7, 4), [polyWithDots(7, 3), polyWithDots(6, 4), polyWithDots(8, 4)],
    '四边形内 1 个点、五边形内 2 个点、六边形内 3 个点，内部点数始终比边数少 3，所以七边形内应有 4 个点。',
    '先分别数出“边数”和“点数”，再把两组数字对照找关系。',
    F.row([polyWithDots(4, 1), polyWithDots(5, 2), polyWithDots(6, 3), N_Q]));

  addFig(2, '长方形每次按相同角度转动，问号处应该是哪一个？',
    F.fig([F.r(25, 35, 50, 30, { rot: 90 })]), [F.fig([F.r(25, 35, 50, 30, { rot: 120 })]), F.fig([F.r(25, 35, 50, 30, { rot: 45 })]), F.fig([F.r(25, 35, 50, 30, { rot: 60 })])],
    '长方形依次转了 0°、30°、60°，每次加 30°，下一步应是 90°（长边竖直）。',
    '转 90° 后长短方向互换，是最容易认出来的“关键角”。',
    F.row([F.fig([F.r(25, 35, 50, 30, { rot: 0 })]), F.fig([F.r(25, 35, 50, 30, { rot: 30 })]), F.fig([F.r(25, 35, 50, 30, { rot: 60 })]), N_Q]));

  addFig(2, '三角形的个数不变，但每个三角形都在转动，问号处应该是哪一个？',
    multiTri(2, 20, 135), [multiTri(2, 20, 180), multiTri(2, 20, 90), multiTri(3, 20, 135)],
    '三角形始终是 2 个，朝向依次是 0°、45°、90°，每次顺时针转 45°，下一步应是 135°。',
    '“个数不变、朝向在变”的两条线要分开验证：先确认个数，再看角度。',
    F.row([multiTri(2, 20, 0), multiTri(2, 20, 45), multiTri(2, 20, 90), N_Q]));

  addFig(2, '观察九宫格，每一行边数从左到右依次减少，问号处应该是哪一个？',
    F.polyFig(5), [F.polyFig(6), F.polyFig(4), F.polyFig(7)],
    '第一行 5、4、3，第二行 6、5、4，每行从左到右边数减 1，且下一行整体多 1。第三行是 7、6、?，所以问号处是五边形。',
    '行内递减 + 行间递增，两个方向要一起对，别只看一行。',
    F.mat([F.polyFig(5), F.polyFig(4), F.polyFig(3),
      F.polyFig(6), F.polyFig(5), F.polyFig(4),
      F.polyFig(7), F.polyFig(6), null]));

  /* ---- 挑战 ---- */
  addFig(3, '每一行的第三个图形是前两个图形“去掉共有、保留独有”的结果，问号处应该是哪一个？',
    F.fig([F.c(50, 50, 30), F.t(50, 50, 34)]), [F.fig([F.c(50, 50, 30)]), F.fig([F.t(50, 50, 34)]), N_SQ],
    '第一行：方 + 圆，方 + 三角，共有的是方形，独有的是圆和三角，所以第三个是“圆 + 三角”。',
    '“求异”有时会留下两个元素，这时第三个图形应是这两个元素的叠加，而不是只留一个。',
    F.row([F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), F.fig([F.r(18, 18, 64, 64), F.t(50, 50, 34)]), N_Q]));

  addFig(3, '九宫格中黑点数量遵循同一规律，问号处应该是哪一个？',
    dotFig(4, true), [dotFig(3, true), dotFig(5, true), dotFig(2, true)],
    '每一行中，第三个格子的黑点数等于前两个格子的差：5 − 2 = 3，6 − 4 = 2，第三行 7 − 3 = 4。所以问号处应有 4 个黑点。',
    '矩阵里出现数字关系时，除了“相加”，还要试“相减、相乘”，看哪条规律在三行里都成立。',
    F.mat([dotFig(5, true), dotFig(2, true), dotFig(3, true),
      dotFig(6, true), dotFig(4, true), dotFig(2, true),
      dotFig(7, true), dotFig(3, true), null]));

  addFig(3, '两条射线的夹角按规律增大，问号处应该是哪一个？',
    angleFig(70), [angleFig(60), angleFig(80), angleFig(50)],
    '夹角依次是 10°、20°、40°，相邻两次的差是 10°、20°，差本身每次增加 10°，所以下一个差应是 30°，40° + 30° = 70°。',
    '角度差在变大时，把“差”单独排成数列（10、20、30……）再推下一步。',
    F.row([angleFig(10), angleFig(20), angleFig(40), N_Q]));

  addFig(3, '图形内部的黑点数与外形边数存在固定关系，问号处应该是哪一个？',
    polyWithDots(7, 6), [polyWithDots(7, 5), polyWithDots(6, 6), polyWithDots(8, 7)],
    '四边形内 3 个点、五边形内 4 个点、六边形内 5 个点，点数始终比边数少 1，所以七边形内应有 6 个点。',
    '“边数 − 点数”的差要拿三个图形一起验证，避免只看两个就下结论。',
    F.row([polyWithDots(4, 3), polyWithDots(5, 4), polyWithDots(6, 5), N_Q]));

  addFig(3, '圆被直径分割成的块数在变化，问号处应该是哪一个？',
    circleDiameters(5), [circleDiameters(4), circleDiameters(6), circleDiameters(3)],
    '2 条直径分成 4 块，3 条分成 6 块，4 条分成 8 块，块数 = 直径数 × 2，所以 5 条直径应分成 10 块。',
    '过同一点的直径每增加一条，就多切出 2 块。',
    F.row([circleDiameters(2), circleDiameters(3), circleDiameters(4), N_Q]));

  addFig(3, '外框的边数在减少，而内部黑点数不变，问号处应该是哪一个？',
    polyWithDots(3, 2), [polyWithDots(3, 1), polyWithDots(4, 2), polyWithDots(2, 2)],
    '外框依次是六边形、五边形、四边形，边数每次减 1；内部黑点始终是 2 个。所以下一个应是三角形内 2 个点。',
    '两个特征同时出现时，先用“不变的那个”排除大部分选项，再看变化的那个。',
    F.row([polyWithDots(6, 2), polyWithDots(5, 2), polyWithDots(4, 2), N_Q]));

  addFig(3, '圆的半径和内部黑点数同时变化，问号处应该是哪一个？',
    circleDots(26, 4), [circleDots(26, 3), circleDots(30, 4), circleDots(22, 4)],
    '半径依次是 14、18、22，每次增大 4；黑点依次是 1、2、3 个，每次多 1 个。所以下一个应是半径 26、含 4 个黑点。',
    '双特征题各推一步再合并，只有同时满足两个条件的选项才对。',
    F.row([circleDots(14, 1), circleDots(18, 2), circleDots(22, 3), N_Q]));

  addFig(3, '箭头每次转动的角度在递增，问号处应该是哪一个？',
    F.fig([F.a(50, 50, 210, 60)]), [F.fig([F.a(50, 50, 180, 60)]), F.fig([F.a(50, 50, 240, 60)]), F.fig([F.a(50, 50, 135, 60)])],
    '箭头依次在 0°、30°、75°、135°，每次多转 30°、45°、60°，下一步应再多转 75°，即 135° + 75° = 210°。',
    '“每次多转一点”是二阶规律，要把每一步的角度差写出来再加。',
    F.row([F.fig([F.a(50, 50, 0, 60)]), F.fig([F.a(50, 50, 30, 60)]), F.fig([F.a(50, 50, 75, 60)]), F.fig([F.a(50, 50, 135, 60)]), N_Q]));

  addFig(3, '三角形的个数和朝向同时在变化，问号处应该是哪一个？',
    multiTri(5, 9, 90), [multiTri(5, 9, 120), multiTri(4, 10, 90), multiTri(5, 12, 90)],
    '三角形个数依次是 2、3、4，每次加 1；整体朝向依次是 0°、30°、60°，每次顺时针转 30°。所以下一个应是 5 个三角形、各转 90°，并因个数变多而更小。',
    '个数变多时每个图形自然变小，不要把“变小”当成独立的第三条规律。',
    F.row([multiTri(2, 20, 0), multiTri(3, 16, 30), multiTri(4, 12, 60), N_Q]));

  addFig(3, '九宫格中，第三个图形的边数是前两个图形边数之和减 1，问号处应该是哪一个？',
    F.polyFig(10), [F.polyFig(11), F.polyFig(9), F.polyFig(12)],
    '第一行 3 + 4 − 1 = 6，第二行 4 + 5 − 1 = 8，第三行 5 + 6 − 1 = 10。所以问号处是十边形。',
    '边数运算题先把每格的边数写成数字矩阵，规律立刻显现。',
    F.mat([F.polyFig(3), F.polyFig(4), F.polyFig(6),
      F.polyFig(4), F.polyFig(5), F.polyFig(8),
      F.polyFig(5), F.polyFig(6), null]));

  addFig(3, '每一行的第三个图形是前两个图形的共同部分，问号处应该是哪一个？',
    F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), [N_SQ, N_CI, N_DIA],
    '第一行“方 + 圆 + 三角”与“方 + 圆”共同含有方形和圆，所以第三个是“方 + 圆”。',
    '当每个图形都含多个元素时，“求同”要逐个元素比对，不能只看最外层。',
    F.row([F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30), F.t(50, 50, 30)]), F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), N_Q]));

  addFig(3, '长方形在转动的同时逐渐变小，问号处应该是哪一个？',
    F.fig([mkRotRect(26, 26, 135)]), [F.fig([mkRotRect(34, 34, 135)]), F.fig([mkRotRect(26, 26, 90)]), F.fig([mkRotRect(20, 20, 135)])],
    '长方形依次转了 0°、45°、90°，每次 45°；同时边长依次缩小（50 → 42 → 34）。所以下一个应是更小的长方形，转 135°。',
    '双规律题先量角度、再比大小，两个条件都满足的选项只有一个。',
    F.row([F.fig([mkRotRect(50, 50, 0)]), F.fig([mkRotRect(42, 42, 45)]), F.fig([mkRotRect(34, 34, 90)]), N_Q]));

  addFig(3, '九宫格中黑点数量遵循同一规律，问号处应该是哪一个？',
    dotFig(7, true), [dotFig(6, true), dotFig(8, true), dotFig(5, true)],
    '每一行从左到右黑点各加 2：1、3、5；第二行 2、4、6 与第一行同规律；第三行 3、5、? 应是 7。同时每一列自上而下各加 1。',
    '行列两个方向都能验证时，规律一定成立；只满足一个方向的选项要排除。',
    F.mat([dotFig(1, true), dotFig(3, true), dotFig(5, true),
      dotFig(2, true), dotFig(4, true), dotFig(6, true),
      dotFig(3, true), dotFig(5, true), null]));

  addFig(3, '外框不变，内部黑点在增加，问号处应该是哪一个？',
    frameWithDots('t', 7), [frameWithDots('t', 6), frameWithDots('c', 7), frameWithDots('t', 5)],
    '外框始终是三角形，内部黑点依次是 1、3、5 个（每次加 2），所以下一个应有 7 个。',
    '外部固定、内部按奇数递增，是最常见的复合规律。',
    F.row([frameWithDots('t', 1), frameWithDots('t', 3), frameWithDots('t', 5), N_Q]));

  addFig(3, '阴影部分占整个圆的比例在变化，问号处应该是哪一个？',
    F.pieFig(1, 6), [F.pieFig(1, 5), F.pieFig(1, 7), F.pieFig(2, 6)],
    '阴影依次占 1/3、1/4、1/5，分子都是 1，分母每次加 1，所以下一个应是 1/6。',
    '分子固定、分母递增时，阴影越来越小，但“占几分之一”才是要判断的量。',
    F.row([F.pieFig(1, 3), F.pieFig(1, 4), F.pieFig(1, 5), N_Q]));


  /* ================= 第四批扩充：图形推理 +20（6 基础 / 7 进阶 / 7 挑战） ================= */
  addFig(1, '黑点的数量依次减少，问号处应该是哪一个？',
    dotFig(4, true), [dotFig(3, true), dotFig(5, true), dotFig(4, false)],
    '黑点依次是 7 个、6 个、5 个，每次少 1 个，所以下一个应是 4 个。',
    '先只看“个数”这一条线，别被点的排列位置干扰。',
    F.row([dotFig(7, true), dotFig(6, true), dotFig(5, true), N_Q]));

  addFig(1, '同心圆的层数在增加，问号处应该是哪一个？',
    F.nestedCircles(6), [F.nestedCircles(5), F.nestedCircles(7), F.nestedCircles(4)],
    '同心圆依次是 3 层、4 层、5 层，每次多 1 层，下一个应有 6 层。',
    '数层数从最里面的小圆开始数，一层一层往外加。',
    F.row([F.nestedCircles(3), F.nestedCircles(4), F.nestedCircles(5), N_Q]));

  addFig(1, '小方块的数量在增加，问号处应该是哪一个？',
    F.smallSquares(6), [F.smallSquares(5), F.smallSquares(7), F.smallSquares(4)],
    '小方块依次是 3 个、4 个、5 个，每次多 1 个，下一个应有 6 个。',
    '只数内部的小方块，外框不算在内。',
    F.row([F.smallSquares(3), F.smallSquares(4), F.smallSquares(5), N_Q]));

  addFig(1, '三角形每次顺时针转动相同角度，问号处应该是哪一个？',
    F.fig([F.t(50, 50, 34, 270)]), [F.fig([F.t(50, 50, 34, 180)]), F.fig([F.t(50, 50, 34, 90)]), F.fig([F.t(50, 50, 34, 0)])],
    '三角形依次是 0°、90°、180°，每次顺时针转 90°，下一步应转到 270°（尖朝左）。',
    '转 90° 时最容易记：尖朝上、朝右、朝下、朝左，依次循环。',
    F.row([F.fig([F.t(50, 50, 34, 0)]), F.fig([F.t(50, 50, 34, 90)]), F.fig([F.t(50, 50, 34, 180)]), N_Q]));

  addFig(1, '黑色小方块在四个角上按逆时针方向移动，问号处应该是哪一个？',
    cornerChip(0), [cornerChip(3), cornerChip(1), chipCenter()],
    '黑块依次在左下、右下、右上，沿逆时针每次移动一个角，下一个应回到左上角。',
    '先确定方向（顺时针还是逆时针），再看移动了几格，两者都要对上。',
    F.row([cornerChip(3), cornerChip(2), cornerChip(1), N_Q]));

  addFig(1, '黑点沿着边的中点逆时针移动，问号处应该是哪一个？',
    pointOnEdge(1), [pointOnEdge(3), pointOnEdge(0), pointOnEdge(2)],
    '黑点依次在上边、左边、下边，沿逆时针每次移动一个位置，下一个应到右边的中点。',
    '边的中点按“上 0、右 1、下 2、左 3”编号，逆时针就是编号加 1。',
    F.row([pointOnEdge(0), pointOnEdge(3), pointOnEdge(2), N_Q]));

  addFig(2, '外框的边数在增加，问号处应该是哪一个？',
    F.polyFig(8), [F.polyFig(7), F.polyFig(9), F.polyFig(6)],
    '外框依次是五边形、六边形、七边形，边数每次加 1，下一个应是八边形。',
    '边数多的时候数“角”更省力，角的个数等于边的条数。',
    F.row([F.polyFig(5), F.polyFig(6), F.polyFig(7), N_Q]));

  addFig(2, '箭头每次顺时针转 30°，问号处应该是哪一个？',
    F.fig([F.a(50, 50, 90, 62)]), [F.fig([F.a(50, 50, 60, 62)]), F.fig([F.a(50, 50, 120, 62)]), F.fig([F.a(50, 50, 150, 62)])],
    '箭头依次指向 0°、30°、60°，每次顺时针转 30°，下一步应指向 90°（朝右）。',
    '30° 这种小角度，看箭头离水平、垂直方向偏多少最准。',
    F.row([F.fig([F.a(50, 50, 0, 62)]), F.fig([F.a(50, 50, 30, 62)]), F.fig([F.a(50, 50, 60, 62)]), N_Q]));

  addFig(2, '阴影小格在九宫格中按规律移动，问号处应该是哪一个？',
    shadowGrid(7), [shadowGrid(6), shadowGrid(4), shadowGrid(5)],
    '阴影依次在第二格、第四格、第六格，每次都向右移动两格，所以下一个是第八格（右下角）。',
    '九宫格按 0—8 编号，每次加 2 就能一路推下去。',
    F.row([shadowGrid(1), shadowGrid(3), shadowGrid(5), N_Q]));

  addFig(2, '阴影部分占整个圆的比例在增加，问号处应该是哪一个？',
    F.pieFig(4, 8), [F.pieFig(3, 8), F.pieFig(5, 8), F.pieFig(6, 8)],
    '阴影依次占 1/8、2/8、3/8，每次增加 1/8，下一项应是 4/8（也就是一半）。',
    '圆被平均分成 8 份时，4 份正好是一半，可以拿它当参照。',
    F.row([F.pieFig(1, 8), F.pieFig(2, 8), F.pieFig(3, 8), N_Q]));

  addFig(2, '三角形的个数不变，但每个三角形都在变小并转动，问号处应该是哪一个？',
    multiTri(3, 10, 135), [multiTri(3, 10, 90), multiTri(2, 12, 135), multiTri(3, 14, 135)],
    '三角形始终是 3 个，朝向依次是 0°、45°、90°，每次顺时针转 45°，下一个应是 135°，并且因为不断变小，尺寸应更小。',
    '个数不变时先锁定个数，再分别看“朝向”和“大小”两条线。',
    F.row([multiTri(3, 18, 0), multiTri(3, 15, 45), multiTri(3, 12, 90), N_Q]));

  addFig(2, '外框不变，内部黑点按奇数增加，问号处应该是哪一个？',
    frameWithDots('r', 7), [frameWithDots('r', 6), frameWithDots('c', 7), frameWithDots('r', 5)],
    '外框始终是正方形，内部黑点依次是 1、3、5 个（每次加 2），所以下一个应有 7 个。',
    '外部不变、内部按奇数递增，是图形题里最常见的复合规律。',
    F.row([frameWithDots('r', 1), frameWithDots('r', 3), frameWithDots('r', 5), N_Q]));

  addFig(2, '两条射线的夹角在逐步加大，问号处应该是哪一个？',
    angleFig(60), [angleFig(50), angleFig(75), angleFig(45)],
    '夹角依次是 15°、30°、45°，每次增加 15°，下一个应是 60°。',
    '可以用 45°（半个直角）当参照，判断下一次是超过还是不到 45°。',
    F.row([angleFig(15), angleFig(30), angleFig(45), N_Q]));

  addFig(3, '九宫格中，第三个图形的边数等于前两个边数之差，问号处应该是哪一个？',
    F.polyFig(3), [F.polyFig(4), F.polyFig(5), F.polyFig(6)],
    '第一行 6 − 3 = 3，第二行 7 − 4 = 3，第三行 8 − 5 = 3。三行结果都是 3，所以问号处是三角形。',
    '边数出现“相减”关系时，先把每格边数写成数字矩阵，规律一眼就能看出。',
    F.mat([F.polyFig(6), F.polyFig(3), F.polyFig(3),
      F.polyFig(7), F.polyFig(4), F.polyFig(3),
      F.polyFig(8), F.polyFig(5), null]));

  addFig(3, '每一行的第三个图形是前两个图形“去掉共有”后剩下的部分，问号处应该是哪一个？',
    N_TRI, [N_SQ, N_CI, N_DIA],
    '第一个图含方形、圆、三角，第二个图含方形、圆，共有的方形和圆去掉后，剩下的是三角形。',
    '“求异”就是做减法：共有的删掉，只保留独有的元素。',
    F.row([F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30), F.t(50, 50, 30)]), F.fig([F.r(18, 18, 64, 64), F.c(50, 50, 30)]), N_Q]));

  addFig(3, '外框边数在增加，内部黑点每次多加 2 个，问号处应该是哪一个？',
    polyWithDots(6, 7), [polyWithDots(6, 5), polyWithDots(5, 7), polyWithDots(7, 7)],
    '外框依次是三角形、四边形、五边形（边数 +1），内部黑点依次是 1、3、5 个（每次 +2），所以下一个应是六边形内 7 个点。',
    '两条规律各推一步，再合并：只有同时满足“六边形”和“7 个点”的选项才对。',
    F.row([polyWithDots(3, 1), polyWithDots(4, 3), polyWithDots(5, 5), N_Q]));

  addFig(3, '圆的直径条数在增加，问号处应该是哪一个？',
    circleDiameters(7), [circleDiameters(6), circleDiameters(5), circleDiameters(4)],
    '依次是 4 条、5 条、6 条直径，每次加 1 条，下一个应有 7 条；圆被分成的块数也依次是 8、10、12、14。',
    '过圆心的直径每增加一条，就多切出 2 块，块数 = 直径数 × 2。',
    F.row([circleDiameters(4), circleDiameters(5), circleDiameters(6), N_Q]));

  addFig(3, '三角形的个数在增多，同时整体朝向也在改变，问号处应该是哪一个？',
    multiTri(6, 9, 120), [multiTri(6, 9, 90), multiTri(5, 11, 120), multiTri(6, 12, 120)],
    '个数依次是 3、4、5（每次 +1），朝向依次是 0°、40°、80°（每次 +40°），所以下一个应是 6 个三角形、各转 120°，并因个数变多而更小。',
    '个数一多，单个图形自然就小，不要把“变小”当成独立规律。',
    F.row([multiTri(3, 18, 0), multiTri(4, 15, 40), multiTri(5, 12, 80), N_Q]));

  addFig(3, '箭头每次转动的角度在递增，问号处应该是哪一个？',
    F.fig([F.a(50, 50, 140, 60)]), [F.fig([F.a(50, 50, 120, 60)]), F.fig([F.a(50, 50, 160, 60)]), F.fig([F.a(50, 50, 90, 60)])],
    '箭头依次在 0°、20°、50°、90°，每次多转 20°、30°、40°，下一步应再多转 50°，即 90° + 50° = 140°。',
    '把每一步转过的角度写成一行（20、30、40、50），二阶规律就变成了简单等差。',
    F.row([F.fig([F.a(50, 50, 0, 60)]), F.fig([F.a(50, 50, 20, 60)]), F.fig([F.a(50, 50, 50, 60)]), F.fig([F.a(50, 50, 90, 60)]), N_Q]));

  addFig(3, '每一行的第三个图形是前两个图形的共同部分，问号处应该是哪一个？',
    N_CI, [N_TRI, N_SQ, N_DIA],
    '第一个图含圆和三角，第二个图含圆和方，共同含有的是圆，所以第三个图形是圆。',
    '“求同”只保留两个图里都出现过的元素，只出现一次的要删掉。',
    F.row([F.fig([F.c(50, 50, 30), F.t(50, 50, 34)]), F.fig([F.c(50, 50, 30), F.r(26, 26, 48, 48)]), N_Q]));


  global.BANK_FIGURE = list;
})(window);
