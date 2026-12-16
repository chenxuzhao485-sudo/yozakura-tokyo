# 永夜花期 · 开发入口
V2.0 基线 273f2df，标签 eternal-bloom-v2.0。V2.1 的验收提交为 f01a918，标签 eternal-bloom-v2.1。GitHub 默认分支 main，开发分支 codex/eternal-bloom-v2.1。Pages 使用 main 根目录。用户本次授权同步现有进度，后续推送需另行授权。
110 条记录保持不变，末地块中心 646 米，步行终点 648 米。Three.js + 原生 JS + WebGL 2，npm run build 生成独立 index.html。节点测试用 node --test tests/*.test.mjs。
V2.1 已通过本地验收。[在线游戏](https://chenxuzhao485-sudo.github.io/yozakura-tokyo/) · [实拍与对照](v2.1/index.html) · [通行清单](../LOCATIONS.md) · [交互坐标](v2.1/points.csv) · [接口](../ROUTE.md)。
- src/places/layout.mjs 定义新增的 13 个开放地块，kit.js 共用壳体和碰撞，prototypes.js、shops.js、labs.js 分别处理样板、商业和受限设施。局部 u 从街向室内，v 沿立面。两个观察廊以玻璃为界。其余建筑沿用原有开闭范围。
- src/interaction_points.json 含 90 个世界空间锚点，src/interactions.mjs 只读查询。未启用剧情、拾取、对话、权限状态和视线判定。预留滑门固定敞开，二楼未开放。剧情约束见 WORLD_BIBLE.md。
- 保护 src/parcels.mjs、access.mjs、boarding.mjs、sound.js 和铁路时序。移动为 4.2 / 10.8 m/s。V2.1 发布文件 outputs/V2.1/Eternal-Bloom.html 与根 index.html 同一构建。
- 离线验收用本地依赖缓存 npm ci --offline --cache work/npm-cache --no-audit --no-fund，然后 npm run build。准备 work 目录，运行 node build.cjs --preview，再运行 node tests/acceptance.cjs。后者需要 Edge 和项目或 work 下的 playwright-core，仅测试时使用。
- 最近验收 18 项通过。测试基准 tests/fixtures/v20-sites.json 来自 25-final。各阶段见 DEVLOG.md，查版本用 git log -7 --oneline。
