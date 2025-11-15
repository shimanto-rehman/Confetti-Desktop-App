# 🎉 Confetti Desktop App

A beautiful desktop application that triggers confetti animations with a global keyboard shortcut. Press **Alt+Z** on Windows/Linux or **Option+Z** on macOS to fill your screen with colorful confetti!

## Features

- 🎊 Global keyboard shortcut (Alt+Z / Option+Z) works system-wide
- 🖥️ Transparent overlay window - confetti appears over any application
- 🎨 Colorful, physics-based confetti animation
- 🚫 Click-through overlay - doesn't interfere with your work
- 🔄 Cross-platform support (macOS, Windows, Linux)

## Installation

### Prerequisites

Make sure you have Node.js installed (version 16 or higher recommended).

### Install Dependencies

```bash
npm install
```

## Running the App

### Development Mode

```bash
npm start
```

The app will start in the background. Press **Alt+Z** (Windows/Linux) or **Option+Z** (macOS) anywhere on your system to trigger confetti!

## Building the App

### Build for macOS

```bash
npm run build:mac
```

This creates a `.dmg` installer and `.zip` file in the `dist` folder.

### Build for Windows

```bash
npm run build:win
```

This creates an `.exe` installer and portable version in the `dist` folder.

### Build for Linux

```bash
npm run build:linux
```

This creates `.AppImage` and `.deb` packages in the `dist` folder.

### Build for All Platforms

```bash
npm run build
```

## How It Works

The app uses Electron to create a transparent, always-on-top overlay window that displays confetti animations. When you press the global keyboard shortcut:

1. The overlay window becomes visible
2. Confetti particles are spawned from both sides of the screen
3. Physics simulation makes them fly across the screen naturally
4. Once the animation completes, the window hides itself automatically

## Customization

### Change the Keyboard Shortcut

Edit `main.js` and modify the shortcut registration:

```javascript
const registered = globalShortcut.register('Alt+Z', () => {
  triggerConfetti();
});
```

You can use combinations like:
- `Alt+C` - Alt+C
- `CommandOrControl+Shift+P` - Cmd+Shift+P on macOS, Ctrl+Shift+P on Windows/Linux
- `Super+Space` - Windows/Command key + Space

### Customize Confetti Colors

Edit `confetti.js` and modify the `COLORS` array:

```javascript
const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
  '#F8B500', '#FF1744', '#76FF03', '#FF4081'
];
```

### Adjust Animation Physics

In `confetti.js`, you can modify:

```javascript
const PARTICLE_SIZE_MIN = 4;     // Minimum particle size
const PARTICLE_SIZE_MAX = 8;     // Maximum particle size
const GRAVITY = 0.4;              // How fast particles fall
const DECAY = 0.94;               // How quickly particles slow down
const LIFETIME_TICKS = 300;       // How long particles live (frames)
```

### Change Burst Settings

In `confetti.js`, modify the `fireConfetti()` function:

```javascript
manager.shoot({
  particleCount: 300,    // Number of particles
  angle: 60,             // Launch angle (degrees)
  spread: 100,           // Spread angle (degrees)
  startVelocity: 90,     // Initial launch speed
  origin: {              // Starting position (0-1 range)
    x: -0.1,
    y: 1.1
  }
});
```

## Project Structure

```
Confetti-MacOS-App/
├── main.js              # Electron main process - handles overlay window & shortcuts
├── confetti.js          # Confetti animation engine and renderer
├── index.html           # Overlay window HTML
├── package.json         # Project configuration and build settings
├── icon.png             # App icon
└── README.md            # This file
```

## Troubleshooting

### Shortcut not working

- Make sure no other application is using the same shortcut
- On macOS, you might need to grant accessibility permissions
- Try running the app with administrator/root privileges

### Confetti not visible

- Check if the overlay window is being blocked by other always-on-top windows
- Make sure your graphics drivers are up to date
- Try adjusting the `alwaysOnTop` level in `main.js`

### App won't build

- Make sure all dependencies are installed: `npm install`
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check that you have the required build tools for your platform

## Technologies Used

- **Electron** - Cross-platform desktop app framework
- **Canvas API** - Hardware-accelerated graphics rendering
- **Node.js** - JavaScript runtime

## License

MIT License - Feel free to use and modify as you wish!

## Author

Shimanto Rehman

---

Press **Alt+Z** / **Option+Z** and enjoy the confetti! 🎊

