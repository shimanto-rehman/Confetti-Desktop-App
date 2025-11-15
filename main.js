const { app, BrowserWindow, globalShortcut, screen, ipcMain } = require('electron');

let overlayWindow = null;

function createOverlayWindow() {
  // Get the display where the cursor is currently located
  const cursorPoint = screen.getCursorScreenPoint();
  const currentDisplay = screen.getDisplayNearestPoint(cursorPoint);
  const { x, y, width, height } = currentDisplay.bounds;
  
  overlayWindow = new BrowserWindow({
    x: x,
    y: y,
    width: width,
    height: height,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: false,
    resizable: false,
    movable: false,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false
    }
  });

  overlayWindow.setIgnoreMouseEvents(true);
  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  
  overlayWindow.loadFile('index.html');
}

// Update window position to current display
function updateWindowPosition() {
  if (!overlayWindow || overlayWindow.isDestroyed()) {
    return;
  }
  
  const cursorPoint = screen.getCursorScreenPoint();
  const currentDisplay = screen.getDisplayNearestPoint(cursorPoint);
  const { x, y, width, height } = currentDisplay.bounds;
  
  overlayWindow.setBounds({ x, y, width, height });
  overlayWindow.webContents.send('resize-display', { width, height });
}

function triggerConfetti() {
  if (!overlayWindow || overlayWindow.isDestroyed()) {
    return;
  }
  
  // Update window position to current display
  updateWindowPosition();
  
  // Show window if not already visible
  if (!overlayWindow.isVisible()) {
    overlayWindow.show();
  }
  
  // Send trigger to renderer (will ADD more confetti, with limit)
  overlayWindow.webContents.send('trigger-confetti');
}

// Listen for animation complete from renderer
ipcMain.on('animation-complete', () => {
  // Hide window when all confetti is done
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.hide();
  }
});

app.whenReady().then(() => {
  createOverlayWindow();
  
  // Enable auto-start on system startup
  app.setLoginItemSettings({
    openAtLogin: true,
    openAsHidden: true,
    name: 'Confetti'
  });
  
  // Register shortcuts
  const registered = globalShortcut.register('Alt+Z', triggerConfetti);
  
  if (registered) {
    console.log('✅ Ready! Press Option+Z (macOS) or Alt+Z to trigger confetti');
    console.log('✅ Auto-start enabled - will run on system startup');
  }
  
  globalShortcut.register('Escape', () => app.quit());
  globalShortcut.register('CommandOrControl+Q', () => app.quit());
  
  console.log('Press Escape or Cmd+Q to quit');
});

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => globalShortcut.unregisterAll());

console.log('🎉 Confetti App Starting...');
