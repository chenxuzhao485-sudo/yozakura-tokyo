# 沿线地点与行程接口

游戏脚本加载后可通过 `window.yozakura` 读取第 1 版接口。它只提供观察数据，当前没有新剧情、交互按键、触发器或存档逻辑。剧情进度将来应独立于场景对象保存。

## 读取位置和地点

```js
const walk = window.yozakura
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

## 地点数据

每个地点有稳定的地块编号 `id`、道路侧别 `side`、类别 `kind`、中心里程 `metres`、临街面中心坐标 `x` 和 `z`，以及沿街宽度 `width`。距离单位为米。沿街前进时世界坐标的 Z 值减小，左侧 X 为负。朝向改变时左右编号仍以行进方向为准。

| 编号 | 里程 | 类别 | 地点 |
| --- | ---: | --- | --- |
| L001 | 8.8 | shop | 左侧拉面店 |
| L002 | 19.6 | park | 樱花滑梯公园 |
| R003 | 33.0 | cycle-port | 自行车棚 |
| R015 | 162.6 | park | 水泥管游乐场 |
| R048 | 519.0 | station | 夕凪站候车室所在段 |

其他类别包括 `house`、`shrine`、`tower` 和 `plaza`。编号绑定地块，跨地块的站台按段编号。桥面、道口、远景民居和小道具没有单独编号。街段随行走动态载入或卸载，返回时同一地块保留编号。后续编写剧情请引用编号，并在重排街区时检查对应关系。

运行 `node --test tests/route.test.mjs` 检查地点查询、重新载入、订阅和退订。
