# PDF Clean Copy

**把 PDF 里的文字按正确顺序复制出来，不上传文件。**

[在线使用](https://t-06-08.github.io/pdf-clean-copy/) ·
[English README](README.md) ·
[设计文档](docs/design.md) ·
[路线图](ROADMAP.md)

![PDF Clean Copy 正在清理一篇双栏 PDF](docs/screenshots/app.png)

## 为什么做这个

从 PDF 里复制一段话，本来不该是个工程。但现实常常是：

- 双栏论文复制出来像棋盘格，左右栏一行一行交错。
- 自动换行变成了真正的换行，段落只能手动拼回去。
- 页眉、页脚、页码混在正文中间。
- 常见的"解决办法"是把私人文档上传到在线转换器。对合同、医院信件或未公开草稿来说，这笔交易并不划算。

PDF Clean Copy 只做一件事：把**带文本层**的 PDF 变成按人的阅读顺序排列的纯文本。文件在浏览器里解析；没有上传接口，没有账号，也没有服务端处理。

## 立即使用

1. 打开[在线页面](https://t-06-08.github.io/pdf-clean-copy/)。
2. 拖入 PDF，或点击 **Try a sample PDF** 试用自带样例。
3. 检查预览，然后点击 **Copy text** 或 **Download .txt**。

自带样例是合成的双栏页：[`public/samples/two-column.pdf`](public/samples/two-column.pdf)。典型结果如下：

```text
A Full-Width Heading Spanning Both Columns

Left column starts here and continues on a third line.

A second left paragraph.

Right column starts on its own side. It must come after the whole left column.
```

### 本地运行

需要 Node.js 22.13 以上和 npm。CI 会在 Node.js 22 和 24 上运行测试。

```sh
git clone https://github.com/T-06-08/pdf-clean-copy.git
cd pdf-clean-copy
npm ci
npm run dev
```

打开 Vite 打印的地址，通常是 <http://localhost:5173>。

生产构建：

```sh
npm run build
npm run preview
```

`npm run build` 会把 PDF.js 的 worker、CMaps 和标准字体复制进构建产物。生成的 `dist/` 是纯静态站点，可以直接放到 GitHub Pages 或任意静态文件服务器上。

## 具体解决什么

- **双栏阅读顺序。** 以跨栏标题、通栏小标题为界把页面切成若干条带；每条带先输出左栏，再输出右栏。
- **自动换行。** 同一段内的行会按合适的空格合并；垂直间距明显变大时才另起一段。
- **行末连字符。** `exam-` / `ple` 这类跨行断词，在下一行以小写字母开头时重新拼成一个词。
- **页眉、页脚和页码。** 只在页面顶部/底部边缘、且在多页中重复出现时才删除。
- **中文间距。** 相邻中文字符之间不会插入英文空格。
- **隐私。** 结果在可编辑的预览框里，可复制或下载为 `.txt`；应用不会保存文档内容。

## 不做什么

- **不做 OCR。** 扫描页是没有文本层的图片，会得到明确的错误提示。
- **不提取表格、公式、图表。** 复杂版式会按"尽力而为"的顺序返回，粘贴前请检查。
- **不支持三栏及以上。** 版式分析刻意保守，可能退化为从上到下的简单顺序。
- **不处理旋转文字/特殊页面旋转，不编辑 PDF，不转 Word。**
- **没有账号、云存储、统计或分享链接。**
- **没有上传。** 应用没有服务端接口，无法把 PDF 发出去。

单个文件限制 50 MB。这个限制是为了避免误选超大文件把标签页卡死，并不代表更大的 PDF 一定无法处理。

## 工作原理

```text
本地 PDF 文件
   │ File.arrayBuffer()
   ▼
打包进 Web Worker 的 PDF.js
   │ 带位置的文本片段
   ▼
src/core（纯 TypeScript，无 DOM、无网络）
   lines → running lines → columns → blocks → paragraphs
   │
   ▼
可编辑预览 → 剪贴板 / 下载 .txt
```

阅读顺序逻辑集中在 `src/core`，用合成页面和生成的 PDF 测试样本覆盖。浏览器层刻意保持很薄：PDF.js 负责解析，core 负责阅读顺序的启发式规则。算法、阈值和取舍见 [`docs/design.md`](docs/design.md)。

## 隐私

选中的文件通过 `File.arrayBuffer()` 读取并在页面内解析。没有请求携带 PDF；项目也不包含统计或遥测。PDF.js、worker、CMaps 和标准字体都和应用一起由同一个静态站点提供。

在线版仍需要从 GitHub Pages 加载一次页面。PDF.js 的 worker 可能在第一次处理文件时才下载；在它被浏览器缓存后，断网状态下仍可处理本地文件。要完全本地使用，请在自己机器上运行生产构建。

你可以自己验证"不上传"：打开 DevTools → **Network**，选择一个 PDF，确认没有任何请求包含该文件。网络面板里应当只出现静态应用资源和自带样例（如果你点了样例按钮）。

## 开发

```sh
npm ci              # 按锁文件安装依赖
npm run dev         # Vite 开发服务器，支持 HMR
npm test            # Vitest：单元测试 + 生成的 PDF 集成测试
npm run typecheck   # TypeScript 严格类型检查
npm run build       # 生产构建并复制 PDF.js 资源
npm run preview     # 本地预览生产构建
npm run fixtures    # 重新生成合成 PDF 测试文件（pdfkit）
```

目录结构：

```text
src/
  core/             纯提取、行、版式、段落逻辑
  main.ts           浏览器界面与任务状态
  style.css         响应式、纯本地样式
public/
  samples/          合成示例 PDF
  favicon.svg
scripts/
  copy-pdfjs-assets.mjs
  generate-fixtures.mjs
tests/
  fixtures/expected/  提交到仓库的期望文本
  *.test.ts           单元 + 集成测试
docs/
  design.md
  publishing-checklist.md
  screenshots/
```

示例 PDF 由 `npm run fixtures` 生成；`pdfkit` 只是开发依赖，不会进入浏览器。集成测试用 PDF.js 的 legacy Node 构建读取这些 PDF。

## 给 AI 代理

[`llms.txt`](llms.txt) 是面向 LLM 的精简项目说明，[`AGENTS.md`](AGENTS.md) 是给编码代理的仓库约定。如果改动产品行为、边界或工作流程，请同步更新这两个文件以及两份 README。

## 参与贡献

欢迎贡献，尤其是提供"阅读顺序确实错了"的真实 PDF 案例。请先读 [`CONTRIBUTING.md`](CONTRIBUTING.md)，并使用 issue 模板。**不要附加包含个人或机密信息的 PDF**——issue 是公开的；描述清楚问题或提供合成样例更好。

安全问题请私下报告，见 [`SECURITY.md`](SECURITY.md)。

## 当前状态

**v0.1.1**。目前是一个专注、本地优先的浏览器工具，不是通用 PDF 平台。后续方向见 [`ROADMAP.md`](ROADMAP.md)；是否做新功能，将由真实 bug 和真实使用需求决定，而不是为了堆功能。

## 许可证

[MIT](LICENSE)。第三方声明见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。使用 [PDF.js](https://github.com/mozilla/pdf.js) 构建；PDF 测试样例由 [PDFKit](https://pdfkit.org/) 生成。
