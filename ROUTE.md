# 沿线地点与行程接口

游戏脚本加载后可通过 `window.eternalBloom` 读取第 1 版接口（原 window.yozakura 仍可用）。它只提供观察数据，道口和桥门由游戏内部控制，接口不允许外部写入令牌或开关状态。剧情进度将来应独立于场景对象保存。

## 读取位置和地点

```js
const walk = window.eternalBloom
const state = walk.getState()
const nearby = walk.nearby(15)

const unsubscribe = walk.subscribe(next => {
  console.log(next.metres, next.district)
})
// 调用方卸载时停止监听
unsubscribe()
```

- `getState()` 返回只读快照。包含当前里程 `metres`、全长 `length`、玩家水平坐标 `x` 和 `z`、街区名 `district`、水平转角 `yaw` 与俯仰角 `pitch`。角度使用弧度，正值分别表示向左和向上。
- `nearby(radius = 12)` 查询当前位置前后指定米数内的临街地块，按地块中心与玩家的里程差从小到大排列。范围为 0 到 60 米，超过范围抛出 `RangeError`。它不判断视线、遮挡或可进入性。
- `subscribe(listener)` 在里程、横向位置、街区或朝向变化时把新快照交给监听者，返回取消订阅函数。初始状态用 `getState()` 读取。原地静止时不回调。
- `version` 为 1。扩展无需访问 Three.js 场景、调试跳转或渲染循环。

主路起点为 0 米，终点为 648 米，道口中心在 236 米，密钥门中心在 411.8 米。侧向走进神社或上站台时，里程仍是主街方向的投影，使用 `x` 区分庭院和拜殿，或站台和街道。

## 地点数据

[完整建筑与地点名单](LOCATIONS.md)包含所有登记地块。下表选取部分节点。编号前缀 L、R、C 对应 `left`、`right`、`center`。C061 取舱门中心，位置在主路中线。进入轿厢后 `district` 变为“太空电梯 · 地面层”。在两侧观景台依然属于天穹广场。

每个地点有稳定的地块编号 `id`、道路侧别 `side`、类别 `kind`、中心里程 `metres`、临街面中心坐标 `x` 和 `z`，以及沿街宽度 `width`。距离单位为米。沿街前进时世界坐标的 Z 值减小，左侧 X 为负。朝向改变时左右编号仍以行进方向为准。

| 编号 | 里程 | 类别 | 地点 |
| --- | ---: | --- | --- |
| L001 | 8.8 | shop | 左侧拉面店 |
| L002 | 19.6 | park | 樱花滑梯公园 |
| R003 | 33.0 | cycle-port | 自行车棚 |
| L005 | 52.0 | shrine | 绯铃参道、庭院和拜殿 |
| R015 | 162.6 | park | 水泥管游乐场 |
| R018 | 195.0 | shop | 荞麦面店 |
| R021 | 230.2 | station | 夕凪站的台阶入口 |
| L022 | 236.0 | crossing | 夕凪线平交道 |
| L036 | 386.8 | moat | 星汐环河桥 |
| R038 | 411.8 | gate | 内岸密钥门 |
| L039 | 419.2 | administration | 政务接待厅 |
| L041 | 440.8 | command | 指挥中心 |
| L044 | 473.2 | industry | 军工装配间 |
| R044 | 475.8 | command | 指挥中心和输送装卸间 |
| L045 | 484.0 | data | 数据中心和托盘货仓 |
| L046 | 494.8 | industry | 军工装配间和储罐库 |
| C061 | 639.8 | elevator | 太空电梯地面入口 |

其他类别包括 `house`、`archive`、`data` 和 `plaza`。道口、桥和大门的位置分别取左栏、左侧桥栏和右侧读卡柱。站台只在入口登记一次。街段随行走动态载入或卸载，返回时同一地块保留编号。后续编写剧情请引用编号，并在重排街区时检查对应关系。

夕凪站已改为横向站台。旧版 `R022` 至 `R026` 不再是站台分段，旧版 `tower` 已按机构用途细分。未来接入剧情时，角色持有的密钥应由游戏状态提供。现版开局默认携带哥哥的有效令牌，读取与通行逻辑见 `src/access.mjs`。

## V2.1 交互点

坐标来自 [interaction_points.json](src/interaction_points.json)，构建时嵌入离线网页。世界坐标单位为米，X 向右，Y 向上，Z 为负里程，旋转为弧度。rotation 表示建议观察朝向。position 为设施目标，非玩家站位。visibility 表示设施是否对玩家显露，enabled 决定默认查询是否包含该点。storyFlag 暂为 null，独立剧情系统负责解锁状态。开发说明不进入游戏界面。

```js
const { interactions } = window.eternalBloom
const shelf = interactions.get("R009-shelf")
const shrine = interactions.forLocation("L005")
const candidates = interactions.within({x: -13.9, y: 3.14, z: -49.5}, {
  includeDisabled: true, includeHidden: false
})
```

查询仅筛选空间距离，未来交互执行前还应检测视线、权限与剧情条件。无触发副作用。

运行 `node --test tests/spaces.test.mjs tests/route.test.mjs tests/walk.test.mjs tests/access.test.mjs tests/parcels.test.mjs` 检查地点查询、重新载入、订阅和退订，以及移动、碰撞、道口联动和密钥门。
