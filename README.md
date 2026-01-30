# 💰 The Tax Run

A satirical Pac-Man style web game where you play as a taxpayer trying to build wealth while avoiding taxes, inflation, rent, and audits!

![Game Preview](https://img.shields.io/badge/HTML5-Canvas-orange) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow) ![Accessibility](https://img.shields.io/badge/A11y-WCAG%202.1-green)

---

## 🎮 How to Play

1. Open `tax-run.html` in any modern web browser
2. Use **Arrow Keys** or **WASD** to move your taxpayer 😟
3. Collect **💵 green dollar assets** to increase your Net Worth (+$10 each)
4. Avoid the **4 tax collectors** trying to seize your assets
5. Survive as long as possible while **Cost of Living** drains -$1 per second
6. Beat your high score!

---

## 👹 Meet Your Enemies

| Enemy | Emoji | Behavior |
|-------|-------|----------|
| **Income Tax** (Red) | 👹 | Aggressive chaser - relentlessly pursues you |
| **Inflation** (Orange) | 🔥 | Fast & unpredictable random movement |
| **Rent** (Purple) | 🏠 | Ambusher - predicts where you're going |
| **Audit** (Blue) | 📋 | Slow but persistent tracker |

---

## 🎯 Game Mechanics

- **Starting Net Worth**: $50
- **Asset Value**: $10 per 💵 collected
- **Cost of Living**: -$1 every second (keeps draining!)
- **Win Condition**: Survive and maximize your Net Worth
- **Lose Conditions**: 
  - Caught by any tax collector
  - Net Worth drops to $0
- **Game Over Message**: "BANKRUPT! Your Assets were Seized."
- **High Score**: Automatically saved to your browser

---

## ✨ Features

### 🎨 Modern Design
- Vibrant gradient background
- Glowing canvas border
- High contrast UI for readability
- Smooth animations and transitions

### ♿ Accessibility
- **Keyboard Navigation**: Full game control with Arrow Keys/WASD
- **Screen Reader Support**: Live announcements for game events
- **Focus Management**: Clear visual focus ring
- **High Contrast**: 4.5:1 ratio for WCAG compliance
- **Colorblind Friendly**: Enemies use both colors AND distinct emoji shapes

### 🔒 Security Architecture
- **Private Class Fields**: Game state protected from console cheating
- **Immutable Configuration**: Constants frozen with `Object.freeze()`
- **XSS Protection**: Input sanitization helpers included

### 💾 Persistence
- High scores saved to browser's `localStorage`
- Persists across sessions
- Displays "🎉 NEW HIGH SCORE! 🎉" celebration

---

## 🛠️ Technical Details

### Technology Stack
- **HTML5 Canvas** for rendering
- **Vanilla JavaScript** (ES6+)
- **CSS3** for styling
- **No dependencies** - completely self-contained

### Architecture
- Object-oriented design with ES6 classes
- Entity-Component pattern
- Private class fields for encapsulation
- 60 FPS game loop with `requestAnimationFrame`

### AI Behaviors
Each enemy has unique pathfinding:
- **Chase Algorithm**: Prioritizes largest axis difference
- **Random Movement**: Unpredictable direction changes
- **Ambush Logic**: Predicts player position 2 steps ahead
- **Slow Pursuit**: 50% movement probability per frame

---

## 🚀 Quick Start

No installation or build process required!

```bash
# Just open the file
start tax-run.html  # Windows
open tax-run.html   # macOS
xdg-open tax-run.html  # Linux
```

Or simply double-click `tax-run.html` in your file explorer.

---

## 📊 Game Stats

- **Grid**: 20×20 cells (600×600 pixels)
- **Assets per Round**: 25
- **Movement Speed**: ~6.67 moves/second
- **Enemy Count**: 4 (one of each type)

---

## 🎯 Controls

| Key | Action |
|-----|--------|
| **Arrow Keys** or **WASD** | Move taxpayer |
| **Space** or **Enter** | Restart (when game over) |
| **Tab** | Focus on game canvas |

---

## 🏆 Tips for High Scores

1. **Keep Moving**: Cost of Living never stops draining
2. **Learn Enemy Patterns**: Each tax type behaves differently
3. **Plan Your Route**: Collect assets efficiently
4. **Use the Grid**: Navigate strategically to avoid ambushes
5. **Watch Your Net Worth**: Don't let it hit $0!

---

## 📝 License

This is a demonstration game created for educational purposes.

---

## 🎮 Enjoy Escaping the Tax System!

Built with ❤️ and a healthy dose of financial satire.
