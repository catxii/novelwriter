const { app, BrowserWindow } = require('electron')
const fs = require('fs/promises')
const path = require('path')

const projectRoot = path.resolve(__dirname, '..')
const packagedEntry = path.join(projectRoot, 'release', 'app_unpacked', 'electron', 'main.cjs')
const outputPath = path.join(projectRoot, 'docs', 'homepage.png')

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function waitForLoad(webContents) {
  if (!webContents || webContents.isLoadingMainFrame() === false) {
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    webContents.once('did-finish-load', resolve)
  })
}

async function waitForMainWindow(timeoutMs = 30000) {
  const startedAt = Date.now()
  while (Date.now() - startedAt < timeoutMs) {
    const window = BrowserWindow.getAllWindows().find((item) => !item.isDestroyed())
    if (window) {
      return window
    }
    await delay(250)
  }
  throw new Error('Timed out waiting for the main window')
}

app.whenReady().then(async () => {
  require(packagedEntry)

  const mainWindow = await waitForMainWindow()
  await waitForLoad(mainWindow.webContents)
  await delay(4000)

  const image = await mainWindow.capturePage()
  await fs.mkdir(path.dirname(outputPath), { recursive: true })
  await fs.writeFile(outputPath, image.toPNG())

  console.log(`Saved screenshot to ${outputPath}`)
  app.exit(0)
}).catch((error) => {
  console.error(error)
  app.exit(1)
})
