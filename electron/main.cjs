/**
 * OmniAlch desktop shell (Electron).
 *
 * The game bundle in dist/ is served through a custom `app://` scheme so
 * that the renderer can use fetch() for data/recipes/*.json (plain
 * file:// pages cannot fetch), while localStorage keeps a real origin
 * and persists saves between launches.
 */
const { app, BrowserWindow, Menu, protocol, net } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const BUNDLE_ROOT = path.join(__dirname, '..', 'dist');

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
]);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 420,
    minHeight: 560,
    title: 'OmniAlch',
    backgroundColor: '#0d0a1f',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  win.loadURL('app://bundle/index.html');
  return win;
}

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    const url = new URL(request.url);
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const filePath = path.normalize(path.join(BUNDLE_ROOT, rel || 'index.html'));
    if (!filePath.startsWith(BUNDLE_ROOT)) {
      return new Response('forbidden', { status: 403 });
    }
    return net.fetch(pathToFileURL(filePath).toString());
  });

  Menu.setApplicationMenu(null);
  const win = createWindow();

  // CI smoke check: app:// fetch + localStorage persistence
  if (process.env.OMNIALCH_SMOKE === '1') {
    win.webContents.on('did-finish-load', async () => {
      try {
        const res = await win.webContents.executeJavaScript(
          `(async () => {
            localStorage.setItem('omnialch_smoke', 'ok');
            const r = await fetch('./data/recipes/index.json');
            return { ls: localStorage.getItem('omnialch_smoke'), fetchStatus: r.status, packs: (await r.json()).packs.length };
          })()`
        );
        console.log('SMOKE_OK ' + JSON.stringify(res));
      } catch (e) {
        console.log('SMOKE_FAIL ' + (e && e.message));
      }
      app.quit();
    });
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// single instance focus
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
