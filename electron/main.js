const { app, BrowserWindow, shell, ipcMain, globalShortcut } = require('electron');
const path = require('path');
const http = require('http');
const https = require('https');
const fs = require('fs');
const { URL } = require('url');

let mainWindow;
let server;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function proxyIcs(reqUrl, res) {
  const parsed = new URL(reqUrl, 'http://127.0.0.1');
  const icsUrl = parsed.searchParams.get('url');
  if (!icsUrl) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Missing url param' }));
    return;
  }

  function fetchWithRedirects(url, redirects = 0) {
    if (redirects > 5) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Too many redirects' }));
      return;
    }
    const mod = url.startsWith('https') ? https : http;
    mod.get(url, { headers: { 'User-Agent': 'JARVIS-Transit/1.0' } }, (upstream) => {
      if (upstream.statusCode >= 300 && upstream.statusCode < 400 && upstream.headers.location) {
        fetchWithRedirects(upstream.headers.location, redirects + 1);
        return;
      }
      const chunks = [];
      upstream.on('data', (c) => chunks.push(c));
      upstream.on('end', () => {
        const body = Buffer.concat(chunks);
        res.writeHead(200, {
          'Content-Type': 'text/calendar; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(body);
      });
    }).on('error', (err) => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    });
  }

  fetchWithRedirects(icsUrl);
}

function startServer(distPath) {
  return new Promise((resolve) => {
    server = http.createServer((req, res) => {
      if (req.url.startsWith('/api/ics')) {
        proxyIcs(req.url, res);
        return;
      }

      let filePath = path.join(distPath, req.url === '/' ? 'index.html' : req.url);
      filePath = decodeURIComponent(filePath.split('?')[0]);

      if (!fs.existsSync(filePath)) {
        filePath = path.join(distPath, 'index.html');
      }

      const ext = path.extname(filePath);
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
      });
    });

    server.listen(19847, '127.0.0.1', () => {
      resolve(19847);
    });
  });
}

async function createWindow() {
  const distPath = path.join(__dirname, '..', 'dist');
  const port = await startServer(distPath);

  mainWindow = new BrowserWindow({
    width: 420,
    height: 820,
    resizable: true,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#030712',
    webPreferences: {
      webSecurity: false,
      nodeIntegration: false,
      contextIsolation: true,
      nativeWindowOpen: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  mainWindow.loadURL(`http://127.0.0.1:${port}`);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://accounts.google.com') || url.startsWith('https://login.microsoftonline.com')) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 500,
          height: 700,
          webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
          },
        },
      };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('did-create-window', (childWindow) => {
    childWindow.webContents.on('did-finish-load', async () => {
      const childUrl = childWindow.webContents.getURL();
      if (childUrl.startsWith('http://127.0.0.1:19847')) {
        const hash = await childWindow.webContents.executeJavaScript('window.location.hash');
        if (hash && hash.includes('access_token')) {
          const fullUrl = childUrl.split('#')[0] + hash;
          const escaped = JSON.stringify(fullUrl);
          mainWindow.webContents.executeJavaScript(
            `window.postMessage({ type: 'oauth-redirect', url: ${escaped} }, '*');`
          );
          childWindow.close();
        }
      }
    });
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  ipcMain.handle('toggle-always-on-top', () => {
    if (!mainWindow) return false;
    const next = !mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(next, 'floating');
    mainWindow.webContents.send('always-on-top-changed', next);
    return next;
  });

  ipcMain.handle('get-always-on-top', () => {
    return mainWindow ? mainWindow.isAlwaysOnTop() : false;
  });
}

app.whenReady().then(() => {
  createWindow();
  globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (!mainWindow) return;
    const next = !mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(next, 'floating');
    mainWindow.webContents.send('always-on-top-changed', next);
  });
});

app.on('window-all-closed', () => {
  globalShortcut.unregisterAll();
  if (server) server.close();
  app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) createWindow();
});
