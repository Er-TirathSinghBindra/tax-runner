# 💰 The Tax Run

A satirical Pac-Man style web game where you navigate a maze as a taxpayer seeking to build wealth while evading taxes, inflation, rent, and audits!

![React](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-Fast-yellow) ![Firebase](https://img.shields.io/badge/Firebase-Cloud-orange)

---

## 🚀 Quick Start (React Edition)

Running the modern React version is easy:

```bash
cd tax-run-react
npm install
npm run dev
# Open the URL shown in terminal (e.g. http://localhost:5173)
```

## 🎮 How to Play

1.  **Navigate**: Use **Arrow Keys** or **WASD**.
2.  **Run**: You move automatically! Plan your turns ahead.
3.  **Collect**: Grabbing **💵 Assets** increases your Net Worth (+$10 each).
4.  **Avoid**: Don't let the **4 Tax Collectors** catch you.
5.  **Survive**: Cost of Living drains your money (-$1) every second.

---

## ✨ Features

### ⚛️ Modern Tech Stack
- **React 18 + Vite**: High-performance component-based architecture.
- **Firebase Integration**: Cloud-based High Score leaderboards (fallback to local storage available).
- **Recursive Backtracker Maze**: Procedurally generated, perfectly solvable mazes every round.
- **Variable Enemy Speeds**: Balanced difficulty curves for different competitive strategies.

### 🎨 Visuals
- **HD Resolution**: 1280x720 wide-screen layout.
- **Neon UI**: Glowing borders, Orbitron typography, and dynamic gradients.
- **Responsive HUD**: Live tracking of Net Worth and High Scores.

---

## 👹 The Tax Collectors

| Enemy | Behavior | Speed |
|-------|----------|-------|
| **Income Tax** (👹) | Relentless Chase | Fast |
| **Inflation** (🔥) | Random Chaos | Medium |
| **Rent** (🏠) | Ambush Prediction | Slow |
| **Audit** (📋) | Slow Tracking | Very Slow |

---

## 📂 Legacy Version

The original single-file HTML version is still available for archival purposes.
- Open `tax-run.html` directly in your browser.

---

## 🛠️ Development

### Testing
We use **Vitest** for 100% logic coverage.
```bash
npm test
```

### Configuration
Edit `src/engine/GameEngine.js` to tweak game balance variables.
