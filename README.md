# hdckit

[![NPM version][npm-image]][npm-url]
[![License][license-image]][npm-url]

[npm-image]: https://img.shields.io/npm/v/hdckit?style=flat-square 
[npm-url]: https://npmjs.org/package/hdckit
[license-image]: https://img.shields.io/npm/l/hdckit?style=flat-square

基于 Node.js 实现的鸿蒙 HDC 客户端。

## 安装

你可以在 npm 上获取它。

```bash
npm install hdckit --save
```

## 使用

```javascript
import Hdc from 'hdckit'

const client = Hdc.createClient()

;(async () => {
  const targets = await client.listTargets()
  if (targets.length > 0) {
    const target = await client.getTarget(targets[0])
    const parameters = await target.getParameters()
    console.log(parameters['const.product.name'])
  }
})()
```

### UiDriver 投屏

```javascript
const uiDriver = await target.createUiDriver()

await uiDriver.start()

const displaySize = await uiDriver.getDisplaySize()
await uiDriver.startCaptureScreen(
  (image) => {
    console.log('receive capture screen image', image.length)
  },
  {
    width: Math.round(displaySize.width * 0.3),
    height: Math.round(displaySize.height * 0.3),
  }
)
```

`startCaptureScreen()` 仍接受 `scale`，但从当前版本开始，`hdckit` 会先读取真实屏幕尺寸，再把 `scale` 转换成显式 `width/height` 后下发给 agent，而不会继续把 `scale` 原样透传。这样做是为了绕开部分 OpenHarmony `uitest` agent 在 `copyScreen(scale < 1)` 路径上的错误缩放结果。

如果你已经知道目标尺寸，推荐直接传 `width/height`。更完整的背景和兼容策略见 [docs/capture-screen.md](docs/capture-screen.md)。
