# algopulse

Interactive Cyber-HUD 2D Grid & Weighted-Graph Algorithm Visualizer built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons.

**Live Demo:** [https://Dhileep-an.github.io/algopulse/](https://Dhileep-an.github.io/algopulse/)

## Features

- **Pathfinding & Graph Algorithms**
  - **Dijkstra's Shortest Path** — Guaranteed minimum-cost path across 1× and 5× weighted terrain
  - **A\* Search (Manhattan Heuristic)** — Heuristic-guided weighted search
  - **Breadth-First Search (BFS)** — Unweighted level-order traversal (minimum hops)
  - **Depth-First Search (DFS)** — Unweighted deep branch exploration
- **Maze Generation**
  - **Recursive Division Maze Generator** — Animated cyber-labyrinth generation preserving Start & Target reachability
- **Interactive Controls**
  - **Start / Pause / Resume / Step-Forward** deterministic playback
  - **Animation Speed Slider** (`10ms`–`200ms` step delay)
  - **Terrain Painting**: Draw Walls, Add Weighted Nodes (`5×` traversal cost), Eraser, and draggable Start/Target endpoints
  - **Clear Path** (preserves walls & weights) and **Reset Grid**
- **Telemetry HUD**
  - Live **Visited Nodes** & frontier queue counters
  - **Shortest Path Cost** & hop count readout
  - **Execution Time (ms)** measured via `performance.now()`
  - **Time / Space Complexity** badge per algorithm
  - **Synchronized Pseudocode Panel** highlighting the active step in real time

## Local Setup

```bash
# Clone the repository
git clone https://github.com/Dhileep-an/algopulse.git
cd algopulse

# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build
```

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Lucide React
- GitHub Actions + GitHub Pages
