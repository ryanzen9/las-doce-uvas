# Las Doce Uvas · 跨年 12 颗幸运葡萄

西班牙跨年传统「十二颗幸运葡萄」主题的社交节奏小游戏：跟着太阳门 12 响钟声，每 3 秒吃下一颗幸运青提，吃满 12 颗即可免登录写入全球完成榜，领取「全球第 N 位」喜报、专属动态分享卡片与高清海报。

- 设计稿来源：Doop 画布 `Las Doce Uvas · 跨年十二颗幸运葡萄`（4 幕主舞台、4 个原子组件 + 2 张 OG 分享图，全部 1:1 还原）。
- 技术栈：**Next.js App Router（Cloudflare 官方 `vinext` 模板）** + **Cloudflare Workers** + **Cloudflare D1** + **`cf` CLI 1.4**，SSR 全栈一体。
- 线上预览：**https://las-doce-uvas.rubyceng0326.workers.dev**
- 线上数据库：`las-doce-uvas`（D1，APAC，ID `3b1c7962-f833-45b9-825f-f77b749efeb7`）已创建并写入 `cloudflare.config.ts`，线上迁移 `0001_init.sql` 已应用（当前榜单为空，第 1 位等你来抢）。

## 功能一览

| 舞台 | 体验 |
| --- | --- |
| 01 · 跨年守岁倒计时 | 距马德里太阳门 2027-01-01 00:00（CET，北京时间 07:00）的真实倒计时；零点前可随时点击「试敲演练 · ¡PROBAR!」经 3→2→1 降球进入挑战；倒计时归零时页面自动切换为金色「零点已敲响」徽章与红色「零点已敲响 · 开吃！」按钮，点击直接开始 12 响吃葡萄 |
| 02 · 太阳门降球预警 | 金色光芒 + 3 → 2 → 1 降球倒数 + 西语对话气泡，随时可点「午夜零点 · 开始敲钟！」进入挑战 |
| 03 · 午夜 12 响节奏吃葡萄 | 每 3 秒一响共 12 响（随响切换 `ENERO`~`DICIEMBRE`），点击发光青提、按空格或点击底部大按钮吃下；漏吃变金色虚线 `alert` 态可随时补点。表盘中心进度条显示单响 3 秒倒计时，外圈金色圆弧与「已吃进度 X / 12」反映已吃颗数。**移动端主交互**：游戏进行中底部大按钮显示「吃下了 葡萄的西班牙昵称！」（按西语月份 `ENERO`~`DICIEMBRE`，如「吃下了 JULIO！」），点击标记吃下当前/补点目标，两次钟声之间显示「已吃下 JULIO ✓」；吃满 12 颗后才变为「我吃完了！」，点击上报抢榜并完成游戏 |
| 04 · 全球排名喜报 | 免登录 `POST /api/completions` 按先后写入 D1（自增 `id` 即「全球第 N 位」），展示通关喜报、喜报昵称修改、动态 OG 卡片预览、专属链接、系统分享与 1080×1350 高清海报保存 |

- **零体积音效**：Web Audio API 实时合成铜钟、倒数滴答、吃葡萄波普与通关琶音，不请求任何音频文件；右上角铃铛可随时静音（偏好写入 `localStorage`）。
- **易用与可访问性**：全键盘可用（`Space` 智能吃当前钟声 / 补点最早漏吃的一颗），语义化按钮与 `aria-live` 读屏播报，`prefers-reduced-motion` 降级，桌面按 1280×800 设计坐标等比缩放、≤899px 切换为真正的移动端流式排布。
- **点击即改昵称**：抢榜后签发一次性 `editToken`（D1 仅存 SHA-256 摘要），可凭它在主舞台喜报弹窗或 `/share/[code]` 专属页多次改名，无需登录。
- **SEO / 社交分享**：动态 `generateMetadata`（canonical、OpenGraph、Twitter `summary_large_image`）、首页与战绩页 JSON-LD、`robots.txt`、包含全部战绩页的动态 `sitemap.xml`、PWA `manifest.webmanifest`；首页 OG 使用 Doop 导出的 `/og-image.png`，战绩页 OG 为 1200×630 动态喜报图（按名次与用时实时渲染）。
- **动态 OG 的轻量实现**：构建期用 Chrome 预渲染静态底图 + 字形精灵图集（`scripts/generate-og-assets.mjs` → `lib/og-assets.ts`），Worker 端（`lib/png.ts` + `lib/og-compose.ts`）原生解码 PNG、逐像素合成「第 N 位」「XX.Xs 完美通关」并用 Web Streams 压缩回编码，不依赖 `@vercel/og` / wasm，避免 Workers 128MB 资源上限（1102），首字节约 60ms 且带 isolate 级缓存。

## 页面与接口

| 路径 | 说明 |
| --- | --- |
| `/` | 四幕互动舞台（SSR 读取 D1 最新榜单与人数，首屏直出） |
| `/share/[code]` | SSR 专属喜报落地页（动态 OG / Twitter 卡片、本局玩家可改名、复制、系统分享、保存海报） |
| `POST /api/completions` | 抢榜上报，body `{ durationMs }`，返回 `{ rank, shareCode, nickname, durationMs, createdAt, editToken, totalPlayers }` |
| `PATCH /api/completions/[code]` | 修改幸运昵称，body `{ nickname, editToken }` |
| `GET /share/[code]/og.png` | 动态战绩 OG 图（1200×630 PNG，展示昵称、排名和用时，带昵称版本号的图片长缓存；不存在/缺省时回退 `/og-image.png`）。旧地址 `/api/og?code=...` 保留兼容 |
| `/robots.txt` `/sitemap.xml` `/manifest.webmanifest` | SEO 与 PWA 元数据 |

### 数据表 `completions`（`migrations/0001_init.sql`）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | 严格递增不复用，直接作为「全球第 N 位」名次 |
| `share_code` | `TEXT NOT NULL UNIQUE` | 8 位免混淆短分享码 |
| `nickname` | `TEXT NOT NULL` | 默认分配趣味幸运昵称，可凭 token 修改（≤16 字符） |
| `edit_token_hash` | `TEXT NOT NULL` | 改名凭证 SHA-256 摘要 |
| `duration_ms` | `INTEGER NOT NULL CHECK (10000..21600000)` | 吃满 12 颗的通关用时（毫秒） |
| `created_at` | `TEXT NOT NULL` | ISO 时间戳 |

## 本地开发

要求：Node.js 最新 LTS、`pnpm 12+`、已登录的 `cf` CLI 1.4+（`cf auth whoami`）。

```bash
pnpm install
pnpm db:migrate:local   # 将 migrations/ 应用到本地 D1（.cloudflare/state）
pnpm dev                # cf dev → 本地 Workers + D1 联调
```

其他脚本：

```bash
pnpm typecheck          # cf workers types + tsc --noEmit
pnpm build              # cf build → .cloudflare/output Build Output v1
pnpm preview            # 构建后用 vite preview 本地预览生产 Worker
```

## 部署与重新发布

已执行（`cf deploy`，当前线上版本可通过 workers.dev 访问）：

```bash
pnpm db:migrate:remote   # 已应用 0001_init.sql 到线上 D1
pnpm deploy              # 已部署 Worker：https://las-doce-uvas.rubyceng0326.workers.dev
```

后续发布只需：

```bash
pnpm typecheck && pnpm deploy
```

绑定自定义域名后无需改代码：`generateMetadata` 会按请求的 `x-forwarded-host` / `host` 自动生成 canonical、OG 图与 sitemap 的绝对地址。

## 项目结构

```
app/
  layout.tsx                 字体、全局 Metadata、viewport 与 theme-color
  page.tsx                   首页 SSR（D1 榜单 + JSON-LD）→ <GameShell />
  globals.css                Doop Design Tokens、1280×800 缩放舞台、移动端适配、动效
  share/[code]/page.tsx      SSR 专属喜报页 + 动态 Metadata + JSON-LD
  share/[code]/og.png/route.ts  动态战绩 OG 图（/share/[code]/og.png，对社交爬虫友好）
  api/completions/…          抢榜 POST / 改名 PATCH
  api/og/route.tsx           旧 OG 地址兼容层（复用 lib/og-response.ts）
  robots.ts / sitemap.ts / manifest.ts / not-found.tsx
components/
  GameShell.tsx              四幕状态机、抢榜提交、音效偏好、分享弹窗挂载
  stages/                    CountdownStage / AlertStage / PlayStage / ResultStage
  GrapeDial.tsx              CQ 单位缩放的 480×480 表盘（12 颗青提四态 + 进度圆弧）
  GrapeMascot.tsx / StatusPill.tsx / FestiveButton.tsx / AzulejoTile.tsx   Doop 原子组件
  Art.tsx / Bunting.tsx      画板内全部矢量插画（舞台、彩旗、贴纸、皇冠国王…）
  ShareModal.tsx             「晒出好运勋章」弹窗（改昵称 / 预览 / 复制 / 分享 / 海报 / 榜单）
  SharePageActions.tsx       喜报页客户端交互（改名 / 复制 / 系统分享 / 海报）
lib/
  db.ts                      D1 访问层（抢榜、改名、榜单、分享码校验）
  constants.ts               马德里 2027 零点、12 响节奏、格式化与校验常量
  sound.ts                   Web Audio 合成音效
  poster.ts                  1080×1350 高清海报 Canvas 合成
  art-svg.ts                 纯字符串 SVG 素材（OG 底图、海报、Logo）
  og-assets.ts               预渲染 OG 底图/字形图集（由 scripts/generate-og-assets.mjs 生成）
  og-response.ts             OG 图 HTTP 响应（缓存头、回退首页 OG）
  og-compose.ts              OG 精灵合成器（名次/用时排版、缓存）
  png.ts                     零依赖 PNG 解码 / RGB 编码（Compression Streams）
  storage.ts / validation.ts / security.ts / site.ts / types.ts
scripts/generate-og-assets.mjs  可选：重新生成 OG 底图与精灵图集（需本机 Chrome）
assets/og/                   OG 生成调试图（base.png / atlas.png / manifest.json）
migrations/0001_init.sql     D1 建表与索引
public/                      favicon.svg、Doop 导出 OG 图（og-image.png / og-rank.png）
cloudflare.config.ts         Worker 配置：ASSETS + DB（D1）绑定
```

战报昵称使用 Noto Sans SC 和 Noto Emoji 的单色字形，按需从 `public/og-font/` 加载。字体许可随资源附带，重建方法见 `scripts/generate-og-nicknames.py`。
