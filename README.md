# 对影：一座博弈论影戏园

用皮影戏讲博弈论的互动网站。十八折戏，每折四步：看戏（视频）、入戏（对局）、拆戏（讲解和实验）、验戏（考题）。

在线看：https://kadaliao.github.io/learn-game-theory/

```
pnpm install
gh release download films -D public/videos -p '*.mp4'   # 十八段视频，约 270 MB，不下也能跑，只是没有影戏看
pnpm dev        # http://localhost:5188
pnpm build      # 产物在 dist/，任何静态服务器都能放
```

## 目录

- `src/engine/`：皮影引擎（纯 Canvas），网页和视频共用。`human.ts` 影人，`beast.ts` 动物，`props.ts` 道具，`stage.ts` 舞台，`sound.ts` 锣鼓丝弦
- `src/shows/`：十八折视频的剧本
- `src/games/`：十八场对局
- `src/labs/`：十四个推演实验
- `src/lessons/`：讲解、考题、术语
- `src/store.ts`：火候、等级、影人、匾额、脸谱、温戏、视频看到哪。只存在浏览器的 localStorage（键 `duiying.v1`）
- `video/`：视频流水线

## 改视频

1. 改 `src/shows/` 里的剧本
2. `node video/voice.ts` 重配改过的台词（走 OpenRouter 的 Gemini TTS，需要 `OPENROUTER_API_KEY`；没改的句子用缓存）
3. `node video/timeline.ts` 更新唱词时间
4. `node video/render.ts pd` 渲染单折，或 `zsh video/all.sh 2 pd nash …` 批量
5. 新增了没用过的字，跑 `uv run --with fonttools --with brotli python video/fonts.py` 重做字体子集
6. `python3 video/probe.py` 检查成片
7. `zsh video/upload.sh pd` 压网络版、核对、传到 Releases，并更新 `video/films.sha256`；不写名字就传全部
8. 提交并推送，线上随之更新

## 部署

推到 `main` 就会由 `.github/workflows/pages.yml` 部署到 GitHub Pages。视频不进 git：构建时从 Releases 的 `films` 标签下载，并按 `video/films.sha256` 核对，对不上就不部署。

## 自查

先 `pnpm dev`，再跑下面这些。要查线上，在前面加 `BASE=https://kadaliao.github.io/learn-game-theory/`。

- `node video/bot.ts d pd nash …` 自动打完对局（`m` 是手机尺寸）
- `node video/e2e.ts labs|quiz|drill|player` 走查实验、考题、练功房、播放器；`tabs` 两个标签页同时玩，`resume` 视频续看
- `node video/edge.ts` 旧存档升级、进度串搬家、浏览器不让存
- `node video/sweep.ts` 全站每页在三种宽度下有没有溢出、报错、太小的字
- `node video/seek.ts evo auction` 量点唱词跳转要等多久

## 字体

标题用 WDXL Lubrifont SC，台词用朱雀仿宋，都是 SIL Open Font License 1.1，许可证在 `public/fonts/`。网页里的是按实际用字裁出来的子集。
