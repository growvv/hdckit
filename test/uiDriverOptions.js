const assert = require('node:assert/strict')
const { UiDriver } = require('../dist')

async function testConvertsScaleToWidthAndHeight() {
  const driver = new UiDriver({})
  let sentPayload = null

  driver.getDisplaySize = async () => ({ width: 1216, height: 2688 })
  driver.send = async (_module, _api, payload) => {
    sentPayload = payload
    return { sessionId: 1 }
  }

  await driver.startCaptureScreen(() => {}, { scale: 0.3 })

  assert.deepEqual(sentPayload, {
    options: {
      width: 365,
      height: 806,
    },
  })
}

async function testKeepsExplicitWidthAndHeight() {
  const driver = new UiDriver({})
  let displaySizeCalls = 0
  let sentPayload = null

  driver.getDisplaySize = async () => {
    displaySizeCalls += 1
    return { width: 1216, height: 2688 }
  }
  driver.send = async (_module, _api, payload) => {
    sentPayload = payload
    return { sessionId: 2 }
  }

  await driver.startCaptureScreen(() => {}, { width: 365, height: 806 })

  assert.equal(displaySizeCalls, 0)
  assert.deepEqual(sentPayload, {
    options: {
      width: 365,
      height: 806,
    },
  })
}

async function testDropsScaleWhenDisplaySizeUnavailable() {
  const driver = new UiDriver({})
  let sentPayload = null

  driver.getDisplaySize = async () => null
  driver.send = async (_module, _api, payload) => {
    sentPayload = payload
    return { sessionId: 3 }
  }

  await driver.startCaptureScreen(() => {}, { scale: 0.3 })

  assert.deepEqual(sentPayload, {
    options: {},
  })
}

async function main() {
  await testConvertsScaleToWidthAndHeight()
  await testKeepsExplicitWidthAndHeight()
  await testDropsScaleWhenDisplaySizeUnavailable()
  console.log('uiDriverOptions tests passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
