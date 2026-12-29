# ExamBlitz · 期末速通仪

面向大学生与留学生的中英双语期末周复习神器：支持拖入 PDF 课件、手写笔记照片或文本，一键生成 **考点分级地图**、**可打印一页纸公式速记表（Cheat Sheet）**、**倒计时急救副本**、**游戏化刷题闯关 + 错题急救箱** 以及 **考前 2 小时闪电翻卡**。

## 特性
- **零服务器、零构建、本地隐私存储**：所有课程与 API Key 仅存储在浏览器本地 `localStorage`，支持 JSON 课程包一键分享给室友。
- **双语 + 数学公式友好**：内置 KaTeX 数学公式渲染，适合高数、电路、物理、计算机及英文全科课件。
- **多引擎 AI 支持**：
  - 内置免配置演示课程，打开即可体验全部功能；
  - 支持 **Google Gemini API**（Interactions API，`gemini-helium` / `gemini-4-neon`，原生识图与 PDF 公式解析）；
  - 支持任意 **OpenAI 兼容接口**（DeepSeek / OpenRouter / 硅基流动 / OpenAI）。
- **高颜值导出**：支持浏览器 `Ctrl+P` 打印 A4 考前急救一页纸，以及一键导出高清 PNG 战绩/速记打卡图。

## 本地运行
双击 `start.bat`，或在终端执行：
```bash
python server.py
```
然后访问 `http://127.0.0.1:8765`。

## 免费上线部署（分享网址给全网）
因为是纯静态前端应用，直接把整个 `examblitz` 文件夹拖入 **Cloudflare Pages**、**Vercel** 或 **Netlify** 即可在 30 秒内获得免费公网 HTTPS 网址！
