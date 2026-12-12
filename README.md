# Bloodline Saga

**English** | [简体中文](#简体中文)

A **cultivation-family management sim**. You play the patriarch of the Chen family, starting as a modest farming and trading household in Linxi County, Jiangnan. Marry well, raise heirs, break through realms, run businesses, and win over the six local factions — until the bloodline ascends, dies out, or is reborn through reincarnation.

The game is a **single file**: `prototype/index.html` contains all HTML, CSS, and JavaScript. No build step, no dependencies, no external assets. Open it in a browser and play.

- **Platform**: designed for mobile portrait (content is capped at 430px), fully playable on desktop
- **Visual style**: Chinese ink-wash aesthetic — rice-paper background, serif headings, cinnabar seal, bamboo-green and gold accents

## Quick Start

**Play locally**

Open `prototype/index.html` in any modern browser.

**Deploy to a server**

Upload `prototype/index.html` to the root of any static site. Nginx example:

```nginx
server {
    listen 80;
    server_name your.domain.com;
    root /www/wwwroot/game/prototype;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Block access to dotfiles (e.g. .git)
    location ~ /\. {
        deny all;
    }
}
```

Add a `listen 443 ssl;` block with any certificate (self-signed is fine) if you need HTTPS.

## Gameplay

Five tabs at the bottom: **Home · Clan · Map · Estate · Path**.

| Tab | Contents |
|---|---|
| Home | Patriarch status, clan prestige, fortune events, advance one year / fast-forward five, recent events, save data, reincarnation hall, achievements |
| Clan | Ancestral treasure, mentorship, clan history, world chronicle, branch families, retainers on assignment, heir, family precepts, guest cultivators, auto-marriage, family tree |
| Map | Regional map, feud ledger, fame ranking, six factions, spirit-vein strongholds, auction house, secret realms |
| Estate | Yearly income breakdown, bank (deposit / lend / borrow), county office, spirit fields, twelve industries, ancestral hall and furnishings, mechanical puppets |
| Path | Cave estate, aptitude and bottlenecks, sect and rank, sect missions, grand tournament, sparring stage, seclusion, cultivation tower, heavenly tribulation, techniques, artifact vault, divine abilities, formations, clan school, alchemy, talismans, spirit beasts, dungeon, wandering |

### Core Systems

- **Bloodline inheritance** — Physique, spiritual root, talent, and blood purity are inherited by children. Marriage is the single most important decision in the game. 14 physiques, 5 spiritual-root tiers.
- **Realm progression** — Qi Refining (9 levels) → Foundation → Golden Core → Nascent Soul → Spirit Transformation → Void Refining → Body Integration → Mahayana → Tribulation. 31 stages total, with aptitude bottlenecks at each major realm.
- **Dual cultivation** — +25% base speed with a spouse, +15% more when mentoring a lower-realm partner, +10% for a different spiritual root.
- **Cave estate** — Open a spirit-vein cave for flat cultivation gain, breakthrough bonus, and yearly herbs. Upgradable to level 10.
- **Bank** — 6% annual interest on deposits, 1.35× return on three-year loans, 1.75× repayment on five-year borrowing (defaulting seizes assets and costs reputation).
- **Reincarnation** — Each finished life yields karma, spendable on 6 permanent upgrades that carry into the next life.
- **Achievements** — 21 achievements, each grants karma and persists across lives.
- **Ancestral treasure** — A six-tier ancestral sword granting breakthrough protection, inheritance guardianship, and deterrence.
- **Feuds** — Angering a faction invites retaliation; settle it by apology or by force.
- **Mentorship** — Youths can be apprenticed along five specializations: martial, literary, alchemy, artifact, or formation.
- **Fame ranking** — Ranked against six factions by a composite of reputation, ascensions, realms, lineage, industry, and population; the top three pay yearly tribute.
- **Sect system** — Join a sect, climb ranks, take missions, compete in tournaments, spar, and trade contribution for techniques and offices.
- **Faction diplomacy** — Six factions with favor scores; gift, trade, marry, send brides, or storm their gates. Also spirit-vein strongholds, auctions, and secret realms.

### Save Data

- Progress is stored in the browser via `localStorage` (key `xuemail_v1`); cross-life progress uses `xuemail_meta_v1`.
- Clearing cache or switching devices loses progress. Use **export save code** on the Home tab (plain ASCII, easy to copy) or download a save file, then import it on another device.

## Project Structure

```
.
├── prototype/
│   └── index.html          # The game (single file, all logic and styles inline)
├── assets/
│   └── ui/                 # SVG UI artwork
│       ├── ui_main.svg
│       ├── ui_marry.svg
│       ├── ui_travel.svg
│       ├── ui_tree.svg
│       └── loop.svg
├── docs/
│   ├── 血脉长歌策划案-v0.1.md
│   └── 血脉长歌策划案-v0.2.xml
├── LICENSE
└── README.md
```

## Development

Everything lives in `prototype/index.html`:

- **Styles** — the `<style>` block in `<head>`, driven by CSS variables (`--paper` rice paper, `--ink` ink, `--accent` cinnabar, `--green` bamboo, `--gold`).
- **Logic** — the `<script>` block. Data tables (physiques, roots, techniques, pills, artifacts, etc.) are defined near the top. Page renderers are `viewHome / viewPeople / viewMap / viewInd / viewDao`, all mounted into `#app` by `render()`.
- **Navigation** — `S.tab` is one of `home / people / map / ind / dao`; the bottom nav is produced by `viewNav()`.

Since it is a single file, just save and refresh — no compile or bundle step.

## License

See [LICENSE](LICENSE).

---

<a id="简体中文"></a>

# 血脉长歌

[English](#bloodline-saga) | **简体中文**

一款**修仙家族经营模拟**游戏。你是陈家的一名家主，带着一族人从江南临溪县的农商之家起步，靠开枝散叶、修炼突破、经营产业、结交势力，一步步把血脉传下去，直到飞升、断绝、或轮回重修。

游戏为**单文件**实现——`prototype/index.html` 一个文件包含全部 HTML / CSS / JavaScript，无构建、无依赖、无外链资源，双击即可游玩。

- 平台：手机竖屏优先（内容区固定 430px，桌面浏览器同样可用）
- 风格：水墨国风（宣纸底、宋体标题、朱砂印章、竹青与金色点缀）

## 快速开始

**本地游玩**

直接用浏览器打开 `prototype/index.html`。

**部署到服务器**

把 `prototype/index.html` 放到任意静态站点的根目录即可。Nginx 示例：

```nginx
server {
    listen 80;
    server_name your.domain.com;
    root /www/wwwroot/game/prototype;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 禁止访问点文件（如 .git）
    location ~ /\. {
        deny all;
    }
}
```

需要 HTTPS 时加一段 `listen 443 ssl;`，证书用任意（自签名也可）即可。

## 玩法概览

底部五个页签：**家 · 族 · 图 · 产 · 道**。

| 页签 | 主要内容 |
|---|---|
| 家 | 家主状态、族望、福缘事件、过一年 / 快进五年、近事、存档、轮回殿、成就 |
| 族 | 镇族之宝、拜师培养、族史、六方纪事、支脉、门下行走、世子、家训、客卿、自动议亲、族谱 |
| 图 | 舆图、仇家名册、修仙名望榜、六方势力、灵脉据点、拍卖会、秘境 |
| 产 | 年入账目、钱庄（存款 / 放贷 / 借款）、官府、灵田、十二种产业、祠堂与陈设、机关傀儡 |
| 道 | 洞府、资质与桎梏、宗门与职阶、差事、大比、演武台、闭关、修炼塔、天劫飞升、功法、器库、神通、阵法、族学、丹房、符箓、灵兽、地牢、云游 |

### 核心系统

- **血脉传承**：体质、灵根、天资、血脉纯度会被子女继承，婚姻是全局最要紧的一步棋；共 14 种体质、5 类灵根。
- **境界体系**：炼气九层 → 筑基 → 金丹 → 元婴 → 化神 → 炼虚 → 合体 → 大乘 → 渡劫，共 31 阶；大境界设资质桎梏。
- **道侣双修**：基础 +25%，带低境界道侣 +15%，异灵根再 +10%。
- **洞府经营**：开辟灵脉洞府，提供固定修为、突破加成与药园产出，可升至 10 级。
- **钱庄**：存款年息 6%、放贷三年回 1.35 倍、借款五年 1.75 倍（逾期收产业、扣声望）。
- **轮回转生**：一世终了结算轮回功德，可兑换 6 项永久加成，转生后继续变强。
- **成就系统**：21 项成就，达成即发功德，跨世保留。
- **镇族之宝**：先祖遗剑，6 个阶位，提供突破庇佑、传承守护与镇宅威慑。
- **仇家恩怨**：与势力结仇后会被寻仇，可赔罪或兴师讨伐了结。
- **拜师培养**：未成年的子弟可拜师，沿武 / 文 / 丹 / 器 / 阵五个方向定向培养。
- **修仙名望榜**：综合声望、飞升、境界、传承、产业、人丁计算名望，与六方势力排名，前三甲每年进贡。
- **宗门体系**：入宗、职阶晋升、差事、大比、演武台、贡献兑换、功法与阁职。
- **势力外交**：六方势力各有好感度，可送礼、通商、联姻、送亲、破门，另有灵脉据点、拍卖会与秘境。

### 存档

- 进度保存在浏览器 `localStorage`（键名 `xuemail_v1`），跨世进度单独存放在 `xuemail_meta_v1`。
- 换设备或清缓存会丢档，可在「家」页**导出存档码**（纯 ASCII，便于复制粘贴）或下载存档文件，之后在另一台设备导入。

## 目录结构

```
.
├── prototype/
│   └── index.html          # 游戏本体（单文件，全部逻辑与样式内联）
├── assets/
│   └── ui/                 # 界面用 SVG 素材
│       ├── ui_main.svg
│       ├── ui_marry.svg
│       ├── ui_travel.svg
│       ├── ui_tree.svg
│       └── loop.svg
├── docs/
│   ├── 血脉长歌策划案-v0.1.md
│   └── 血脉长歌策划案-v0.2.xml
├── LICENSE
└── README.md
```

## 开发说明

所有改动都集中在 `prototype/index.html`：

- **样式**：`<head>` 内的 `<style>` 块，用 CSS 变量统一配色（`--paper` 宣纸、`--ink` 墨色、`--accent` 朱砂、`--green` 竹青、`--gold` 金色）。
- **逻辑**：`<script>` 块，数据表（体质、灵根、功法、丹药、法器等）定义在文件前部，渲染函数为 `viewHome / viewPeople / viewMap / viewInd / viewDao`，统一由 `render()` 挂载到 `#app`。
- **页面切换**：`S.tab` 取 `home / people / map / ind / dao`，底部导航由 `viewNav()` 生成。

因为是单文件，改完保存、刷新浏览器即可看到效果，不需要编译或打包。

## 许可

见 [LICENSE](LICENSE)。
