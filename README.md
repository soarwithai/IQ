# 认知推理能力自测

纯静态单页网站，双击 `index.html` 即可离线使用，也可以直接推到 GitHub Pages。

题库规模：**600 题**（数理推理 120 / 找规律 120 / 类比推理 120 / 空间推理 120 / 图形推理 120），每类下分 3 个难度、每档 40 题，每题都有标准答案、逐步解析和方法提示。
全部为外部经典脚本（无 ES Module、无内联脚本、无网络请求），目录结构扁平，`index.html` 在根目录。

---

## 一、目录结构

```
认知推理自测/
├─ index.html              页面骨架（6 个视图 + 弹窗 + noscript）
├─ README.md               本文件
└─ assets/
   ├─ css/style.css        全站样式（含 760px 响应式、打印样式）
   └─ js/
      ├─ figures.js        图形渲染引擎（SVG 字符串拼装 + 图元库）
      ├─ question-util.js  题目构造器 Q()、类别/难度/分值常量
      ├─ bank-math.js      数理推理题库
      ├─ bank-seq.js       找规律题库（手写 + 程序生成）
      ├─ bank-analogy.js   类比推理题库
      ├─ bank-spatial.js   空间推理题库（含正方体展开图生成）
      ├─ bank-figure.js    图形推理题库（序列 / 九宫格 / 叠加 / 旋转）
      ├─ bank.js           合并题库、去重、打乱选项、生成 id、建索引
      ├─ norm.js           计分、百分位换算、样本累计、水平分档
      └─ app.js            全部界面逻辑（抽题 / 计时 / 答题卡 / 结果 / 练习）
```

脚本加载顺序（`index.html` 底部）必须保持：`figures → question-util → 五个题库 → bank → norm → app`。

---

## 二、本地使用

直接双击 `index.html`，或用任意静态服务器：

```bash
cd ~/Desktop/认知推理自测
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/
```

---

## 三、部署到 GitHub Pages

### 方式 A：命令行（推荐）

```bash
cd ~/Desktop/认知推理自测
git init
git add .
git commit -m "认知推理能力自测 v1"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

然后在 GitHub 仓库页面：**Settings → Pages → Build and deployment**
- Source 选 `Deploy from a branch`
- Branch 选 `main`，目录选 `/ (root)`
- 保存后等 1～2 分钟，访问 `https://<用户名>.github.io/<仓库名>/`

### 方式 B：网页上传

GitHub 新建仓库 → `Add file → Upload files` → 把 `index.html` 和 `assets` 整个拖进去 → Commit → 同样在 Settings → Pages 开启。

> 注意：`index.html` 必须在仓库根目录，`assets/` 与它同级，否则样式和脚本会 404。

---

## 四、计分与「位置」是怎么给的

- 五类各占 20%：空间推理、数理推理、找规律、类比推理、图形推理。
- 难度三档，分值不同：基础 1 分、进阶 2 分、挑战 3 分，满分按卷面实际分值累计。
- 卷面结构固定：每类均分题量（20/40/60 题 → 每类 4/8/12 题），难度配比 3∶4∶3（基础 30% / 进阶 40% / 挑战 30%），保证不同套卷难度可比。
- 「参考指数」均值 100、标准差 15，百分位表示大致高于多少比例的参考人群。

**两段式常模（`norm.js` 的 `CONF`）**

1. 本站样本不足门槛时，按正态近似估算：`z =（得分率 − 0.55）/ 0.17`，再由正态分布求百分位、换算指数。界面上会注明「本站样本仍在积累，当前按参考分布估算」。
2. 本站有效样本达到门槛后（`minSamples: 100`，前台不显示具体数字），自动切换为本站经验常模：用真实成绩分布的百分位反推指数。

指数夹在 55～145，百分位夹在 0.5%～99.5%，避免极端值失真。页面底部有免责说明：**本测试为认知推理能力自测，不是临床或标准化智力测验，结果仅供参考。**

---

## 五、题库怎么加题

题目统一用 `Q()` 构造：

```js
BANK.add(Q({
  cat: 'math',            // math 数理 / seq 找规律 / analogy 类比 / spatial 空间 / figure 图形
  level: 2,               // 1 基础 / 2 进阶 / 3 挑战
  stem: '题干文字',
  options: ['A 项', 'B 项', 'C 项', 'D 项'],
  answer: 2,              // 正确项下标（0 起）
  explain: '为什么这么选，一步一步推。',
  method: '可复用的方法或规律，一两句话。'
}));
```

图形题的 `options` 放图形对象即可（`stem` 里不要再重复描述选项内容）：

```js
options: [
  FIG.fig([FIG.c(50, 50, 30)]),
  FIG.fig([FIG.r(20, 20, 60, 60)])
]
```

常用图元：`c` 圆、`r` 矩形、`t` 三角形、`l` 线、`d` 菱形、`a` 箭头、`p` 多边形、`x` 叉、`row` 一组并排、`mat` 矩阵、`dotsFig` 黑点图、`nestedCircles` 同心圆、`pieFig` 扇形、`polyFig` 正多边形。

`bank-figure.js` 里还备了一批扩充用图元，可直接复用：`vLinesInBox(n)` 竖线方框、`cornerChip(i)` 四角黑块、`pointOnEdge(i)` 边中点黑点、`circleDots(r,n)` 圆内黑点、`shadowGrid(i)` 九宫格阴影、`circleDiameters(n)` 直径分割圆、`angleFig(deg)` 夹角、`multiTri(n,size,deg)` 一组旋转三角形、`polyN(sides,deg)` 任意角度正多边形。

加题规则：
- 新题直接 `BANK.add(...)` 追加到对应 `bank-*.js`，不需要改其他地方；`bank.js` 会自动去重、打乱选项、重新编号。
- 题库总量 **600 题**，五个类别各 **120 题**，每类内部按难度均分为 40 / 40 / 40（基础 / 进阶 / 挑战）。做 60 题卷时每类每难度抽 4 题，重复率很低。
- 找规律类的部分题目由固定参数表驱动生成（参数写死在 `bank-seq.js`），结果可复现，刷新不会变题量。

---

## 六、通关练习

- 5 类 × 3 难度 = 15 关，每关 8 题，优先出本关没做过 / 做错过的题。
- 答完当场判对错，逐题显示正确答案 + 解析 + 方法；答对 ≥ 6 题通关并解锁下一关。
- 通关记录、错题本都存在浏览器本地，换浏览器或清缓存会重置。

---

## 七、本地数据（localStorage）

| key | 内容 |
| --- | --- |
| `crt_samples_v1` | 有效成绩率样本（上限 3000），用于本站常模 |
| `crt_history_v1` | 历史成绩（保留最近 20 条） |
| `crt_practice_v1` | 关卡状态 `{cat}-{level}: {passed, best}` |
| `crt_wrong_v1` | 错题本（上限 300 条） |

清空：浏览器控制台执行 `localStorage.clear()`，或在「说明」页点「清空本站记录」。

---

## 八、后续可继续做的

- 题库继续扩充（现在每类 100 题，可继续往上加，`BANK.add` 自动去重与编号）。
- 增加「按类别单独测」的短卷。
- 结果页增加按难度的正确率曲线，看清是「基础不牢」还是「难题卡住」。
- 若将来想做严肃测评，需要固定题目、等值化与真实常模抽样，这已超出纯静态站的范围。
