import type {
  AlgorithmId,
  AlgorithmStep,
  AlgorithmTrace,
  Coord,
  GridCell,
  MazeStep,
} from '../types/algopulse'
import { WEIGHT_COST } from './metadata'

interface HeapItem {
  key: number
  tieBreaker: number
  row: number
  col: number
}

class MinHeap {
  private data: HeapItem[] = []

  get size(): number {
    return this.data.length
  }

  push(item: HeapItem): void {
    this.data.push(item)
    this.bubbleUp(this.data.length - 1)
  }

  pop(): HeapItem | undefined {
    if (this.data.length === 0) return undefined
    const top = this.data[0]
    const last = this.data.pop()
    if (this.data.length > 0 && last) {
      this.data[0] = last
      this.sinkDown(0)
    }
    return top
  }

  private compare(a: HeapItem, b: HeapItem): number {
    if (a.key !== b.key) return a.key - b.key
    return a.tieBreaker - b.tieBreaker
  }

  private bubbleUp(index: number): void {
    let idx = index
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1
      if (this.compare(this.data[idx], this.data[parentIdx]) < 0) {
        const tmp = this.data[idx]
        this.data[idx] = this.data[parentIdx]
        this.data[parentIdx] = tmp
        idx = parentIdx
      } else {
        break
      }
    }
  }

  private sinkDown(index: number): void {
    let idx = index
    const length = this.data.length
    while (true) {
      const left = idx * 2 + 1
      const right = idx * 2 + 2
      let smallest = idx

      if (left < length && this.compare(this.data[left], this.data[smallest]) < 0) {
        smallest = left
      }
      if (right < length && this.compare(this.data[right], this.data[smallest]) < 0) {
        smallest = right
      }
      if (smallest === idx) break

      const tmp = this.data[idx]
      this.data[idx] = this.data[smallest]
      this.data[smallest] = tmp
      idx = smallest
    }
  }
}

const DIRECTIONS: readonly Coord[] = [
  { row: -1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
]

function coordKey(row: number, col: number, cols: number): number {
  return row * cols + col
}

function manhattan(a: Coord, b: Coord): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col)
}

function cellWeight(cell: GridCell, row: number, col: number, start: Coord): number {
  if (row === start.row && col === start.col) return 0
  return cell.kind === 'weight' ? WEIGHT_COST : 1
}

function isTraversable(
  grid: GridCell[][],
  row: number,
  col: number,
  start: Coord,
  target: Coord,
): boolean {
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) {
    return false
  }
  if ((row === start.row && col === start.col) || (row === target.row && col === target.col)) {
    return true
  }
  return grid[row][col].kind !== 'wall'
}

function reconstructPath(
  parents: Int32Array,
  cols: number,
  start: Coord,
  target: Coord,
): Coord[] {
  const path: Coord[] = []
  let currKey = coordKey(target.row, target.col, cols)
  const startKey = coordKey(start.row, start.col, cols)

  while (currKey !== -1) {
    const r = Math.floor(currKey / cols)
    const c = currKey % cols
    path.push({ row: r, col: c })
    if (currKey === startKey) break
    currKey = parents[currKey]
  }

  path.reverse()
  return path
}

export function computeAlgorithmTrace(
  algorithm: AlgorithmId,
  grid: GridCell[][],
  start: Coord,
  target: Coord,
): AlgorithmTrace {
  const rows = grid.length
  const cols = grid[0].length
  const totalCells = rows * cols
  const steps: AlgorithmStep[] = []

  const t0 = performance.now()

  const visited = new Uint8Array(totalCells)
  const parents = new Int32Array(totalCells).fill(-1)
  const dist = new Float64Array(totalCells).fill(Infinity)

  let visitedCount = 0
  let frontierCount = 0
  let found = false

  const startKey = coordKey(start.row, start.col, cols)
  const targetKey = coordKey(target.row, target.col, cols)

  if (algorithm === 'dijkstra' || algorithm === 'astar') {
    const pq = new MinHeap()
    const inFrontier = new Uint8Array(totalCells)

    dist[startKey] = 0
    const startH = algorithm === 'astar' ? manhattan(start, target) : 0
    pq.push({
      key: startH,
      tieBreaker: startH,
      row: start.row,
      col: start.col,
    })
    inFrontier[startKey] = 1
    frontierCount = 1

    steps.push({
      kind: 'init',
      row: start.row,
      col: start.col,
      pseudocodeLine: 0,
      visitedCount: 0,
      frontierCount,
      currentCost: 0,
      distanceValue: 0,
      statusText:
        algorithm === 'astar'
          ? `INIT A*: g(start)=0, h=${startH}, f=${startH}`
          : 'INIT DIJKSTRA: dist[start]=0 pushed to min-heap',
    })

    while (pq.size > 0) {
      const current = pq.pop()
      if (!current) break
      const uKey = coordKey(current.row, current.col, cols)
      if (visited[uKey]) continue

      visited[uKey] = 1
      if (inFrontier[uKey]) {
        inFrontier[uKey] = 0
        frontierCount = Math.max(0, frontierCount - 1)
      }
      visitedCount++

      const gVal = dist[uKey]

      if (uKey === targetKey) {
        found = true
        steps.push({
          kind: 'visit',
          row: current.row,
          col: current.col,
          pseudocodeLine: 3,
          visitedCount,
          frontierCount,
          currentCost: gVal,
          distanceValue: gVal,
          statusText: `TARGET ACQUIRED at (${current.row}, ${current.col}) | cost=${gVal}`,
        })
        break
      }

      steps.push({
        kind: 'visit',
        row: current.row,
        col: current.col,
        pseudocodeLine: 4,
        visitedCount,
        frontierCount,
        currentCost: gVal,
        distanceValue: gVal,
        statusText:
          algorithm === 'astar'
            ? `VISIT (${current.row}, ${current.col}) | g=${gVal}, f=${current.key}`
            : `VISIT (${current.row}, ${current.col}) | dist=${gVal}`,
      })

      for (const dir of DIRECTIONS) {
        const nr = current.row + dir.row
        const nc = current.col + dir.col
        if (!isTraversable(grid, nr, nc, start, target)) continue

        const vKey = coordKey(nr, nc, cols)
        if (visited[vKey]) continue

        const stepCost = cellWeight(grid[nr][nc], nr, nc, start)
        const tentativeG = gVal + stepCost

        if (tentativeG < dist[vKey]) {
          dist[vKey] = tentativeG
          parents[vKey] = uKey
          const hVal = algorithm === 'astar' ? manhattan({ row: nr, col: nc }, target) : 0
          const fVal = tentativeG + hVal
          pq.push({
            key: fVal,
            tieBreaker: hVal,
            row: nr,
            col: nc,
          })
          if (!inFrontier[vKey]) {
            inFrontier[vKey] = 1
            frontierCount++
          }

          steps.push({
            kind: 'frontier',
            row: nr,
            col: nc,
            pseudocodeLine: 7,
            visitedCount,
            frontierCount,
            currentCost: gVal,
            distanceValue: tentativeG,
            statusText:
              algorithm === 'astar'
                ? `RELAX (${nr}, ${nc}) | w=${stepCost}× -> g=${tentativeG}, f=${fVal}`
                : `RELAX (${nr}, ${nc}) | w=${stepCost}× -> dist=${tentativeG}`,
          })
        }
      }
    }
  } else if (algorithm === 'bfs') {
    const queue: Coord[] = [start]
    let head = 0
    visited[startKey] = 1
    dist[startKey] = 0
    frontierCount = 1

    steps.push({
      kind: 'init',
      row: start.row,
      col: start.col,
      pseudocodeLine: 0,
      visitedCount: 0,
      frontierCount,
      currentCost: 0,
      distanceValue: 0,
      statusText: `INIT BFS: enqueued start (${start.row}, ${start.col})`,
    })

    while (head < queue.length) {
      const current = queue[head++]
      const uKey = coordKey(current.row, current.col, cols)
      frontierCount = Math.max(0, frontierCount - 1)
      visitedCount++

      const hops = dist[uKey]

      if (uKey === targetKey) {
        found = true
        steps.push({
          kind: 'visit',
          row: current.row,
          col: current.col,
          pseudocodeLine: 3,
          visitedCount,
          frontierCount,
          currentCost: hops,
          distanceValue: hops,
          statusText: `TARGET ACQUIRED at (${current.row}, ${current.col}) | hops=${hops}`,
        })
        break
      }

      steps.push({
        kind: 'visit',
        row: current.row,
        col: current.col,
        pseudocodeLine: 4,
        visitedCount,
        frontierCount,
        currentCost: hops,
        distanceValue: hops,
        statusText: `EXPLORE (${current.row}, ${current.col}) | layer=${hops}`,
      })

      for (const dir of DIRECTIONS) {
        const nr = current.row + dir.row
        const nc = current.col + dir.col
        if (!isTraversable(grid, nr, nc, start, target)) continue

        const vKey = coordKey(nr, nc, cols)
        if (!visited[vKey]) {
          visited[vKey] = 1
          parents[vKey] = uKey
          dist[vKey] = hops + 1
          queue.push({ row: nr, col: nc })
          frontierCount++

          steps.push({
            kind: 'frontier',
            row: nr,
            col: nc,
            pseudocodeLine: 7,
            visitedCount,
            frontierCount,
            currentCost: hops,
            distanceValue: hops + 1,
            statusText: `ENQUEUE (${nr}, ${nc}) | layer=${hops + 1}`,
          })
        }
      }
    }
  } else {
    // DFS
    const stack: Coord[] = [start]
    const inFrontier = new Uint8Array(totalCells)
    dist[startKey] = 0
    inFrontier[startKey] = 1
    frontierCount = 1

    steps.push({
      kind: 'init',
      row: start.row,
      col: start.col,
      pseudocodeLine: 0,
      visitedCount: 0,
      frontierCount,
      currentCost: 0,
      distanceValue: 0,
      statusText: `INIT DFS: pushed start (${start.row}, ${start.col}) to stack`,
    })

    while (stack.length > 0) {
      const current = stack.pop()
      if (!current) break
      const uKey = coordKey(current.row, current.col, cols)
      if (inFrontier[uKey]) {
        inFrontier[uKey] = 0
        frontierCount = Math.max(0, frontierCount - 1)
      }
      if (visited[uKey]) continue

      visited[uKey] = 1
      visitedCount++
      const depth = dist[uKey]

      if (uKey === targetKey) {
        found = true
        steps.push({
          kind: 'visit',
          row: current.row,
          col: current.col,
          pseudocodeLine: 3,
          visitedCount,
          frontierCount,
          currentCost: depth,
          distanceValue: depth,
          statusText: `TARGET ACQUIRED at (${current.row}, ${current.col}) | depth=${depth}`,
        })
        break
      }

      steps.push({
        kind: 'visit',
        row: current.row,
        col: current.col,
        pseudocodeLine: 4,
        visitedCount,
        frontierCount,
        currentCost: depth,
        distanceValue: depth,
        statusText: `VISIT (${current.row}, ${current.col}) | depth=${depth}`,
      })

      // Reverse direction order so pop order explores Up -> Right -> Down -> Left
      for (let i = DIRECTIONS.length - 1; i >= 0; i--) {
        const dir = DIRECTIONS[i]
        const nr = current.row + dir.row
        const nc = current.col + dir.col
        if (!isTraversable(grid, nr, nc, start, target)) continue

        const vKey = coordKey(nr, nc, cols)
        if (!visited[vKey]) {
          parents[vKey] = uKey
          dist[vKey] = depth + 1
          stack.push({ row: nr, col: nc })
          if (!inFrontier[vKey]) {
            inFrontier[vKey] = 1
            frontierCount++
          }

          steps.push({
            kind: 'frontier',
            row: nr,
            col: nc,
            pseudocodeLine: 7,
            visitedCount,
            frontierCount,
            currentCost: depth,
            distanceValue: depth + 1,
            statusText: `PUSH (${nr}, ${nc}) | depth=${depth + 1}`,
          })
        }
      }
    }
  }

  let finalPathCost: number | null = null
  let finalPathLength = 0

  if (found) {
    const path = reconstructPath(parents, cols, start, target)
    finalPathLength = Math.max(0, path.length - 1)
    let accumulatedCost = 0

    for (const node of path) {
      const stepCost = cellWeight(grid[node.row][node.col], node.row, node.col, start)
      accumulatedCost += stepCost
      steps.push({
        kind: 'path',
        row: node.row,
        col: node.col,
        pseudocodeLine: 3,
        visitedCount,
        frontierCount,
        currentCost: accumulatedCost,
        distanceValue: accumulatedCost,
        statusText: `TRACE PATH (${node.row}, ${node.col}) | cumulative cost=${accumulatedCost}`,
      })
    }

    finalPathCost = accumulatedCost
    steps.push({
      kind: 'complete',
      row: target.row,
      col: target.col,
      pseudocodeLine: 3,
      visitedCount,
      frontierCount,
      currentCost: finalPathCost,
      distanceValue: finalPathCost,
      statusText: `PATH LOCKED: ${finalPathLength} hops | total cost=${finalPathCost} | ${visitedCount} visited`,
    })
  } else {
    steps.push({
      kind: 'unreachable',
      row: target.row,
      col: target.col,
      pseudocodeLine: 1,
      visitedCount,
      frontierCount: 0,
      currentCost: null,
      statusText: `SEARCH EXHAUSTED: Target unreachable after ${visitedCount} visited nodes`,
    })
  }

  const executionTimeMs = Number((performance.now() - t0).toFixed(3))

  return {
    steps,
    executionTimeMs,
    found,
    finalPathCost,
    finalPathLength,
    totalVisited: visitedCount,
  }
}

export function createEmptyGrid(rows: number, cols: number): GridCell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      kind: 'empty',
      visitState: 'unvisited',
      distance: null,
    })),
  )
}

export function clearGridPaths(grid: GridCell[][]): GridCell[][] {
  return grid.map((row) =>
    row.map((cell) => ({
      ...cell,
      visitState: 'unvisited',
      distance: null,
    })),
  )
}

function randomFrom(values: number[]): number {
  return values[Math.floor(Math.random() * values.length)]
}

/**
 * Generates an animated sequence of wall placements using Recursive Division.
 * Walls align on even coordinates and passages on odd coordinates so rooms
 * never seal each other off, while Start and Target remain guaranteed open.
 */
export function generateRecursiveDivisionMaze(
  rows: number,
  cols: number,
  start: Coord,
  target: Coord,
): MazeStep[] {
  const steps: MazeStep[] = []
  const isProtected = (r: number, c: number) =>
    (r === start.row && c === start.col) || (r === target.row && c === target.col)

  // Perimeter border walls
  for (let c = 0; c < cols; c++) {
    if (!isProtected(0, c)) steps.push({ row: 0, col: c, kind: 'wall' })
  }
  for (let r = 1; r < rows - 1; r++) {
    if (!isProtected(r, cols - 1)) steps.push({ row: r, col: cols - 1, kind: 'wall' })
  }
  for (let c = cols - 1; c >= 0; c--) {
    if (!isProtected(rows - 1, c)) steps.push({ row: rows - 1, col: c, kind: 'wall' })
  }
  for (let r = rows - 2; r >= 1; r--) {
    if (!isProtected(r, 0)) steps.push({ row: r, col: 0, kind: 'wall' })
  }

  function divide(rStart: number, rEnd: number, cStart: number, cEnd: number): void {
    const height = rEnd - rStart + 1
    const width = cEnd - cStart + 1
    if (height < 3 || width < 3) return

    const possibleRows: number[] = []
    for (let r = rStart + 1; r <= rEnd - 1; r++) {
      if (r % 2 === 0) possibleRows.push(r)
    }
    const possibleCols: number[] = []
    for (let c = cStart + 1; c <= cEnd - 1; c++) {
      if (c % 2 === 0) possibleCols.push(c)
    }

    if (possibleRows.length === 0 && possibleCols.length === 0) return

    let horizontal: boolean
    if (possibleRows.length === 0) {
      horizontal = false
    } else if (possibleCols.length === 0) {
      horizontal = true
    } else if (height > width) {
      horizontal = true
    } else if (width > height) {
      horizontal = false
    } else {
      horizontal = Math.random() < 0.5
    }

    if (horizontal) {
      const wallRow = randomFrom(possibleRows)
      const passageCols: number[] = []
      for (let c = cStart; c <= cEnd; c++) {
        if (c % 2 === 1) passageCols.push(c)
      }
      const passageCol =
        passageCols.length > 0
          ? randomFrom(passageCols)
          : Math.floor((cStart + cEnd) / 2)

      for (let c = cStart; c <= cEnd; c++) {
        if (c !== passageCol && !isProtected(wallRow, c)) {
          steps.push({ row: wallRow, col: c, kind: 'wall' })
        }
      }

      divide(rStart, wallRow - 1, cStart, cEnd)
      divide(wallRow + 1, rEnd, cStart, cEnd)
    } else {
      const wallCol = randomFrom(possibleCols)
      const passageRows: number[] = []
      for (let r = rStart; r <= rEnd; r++) {
        if (r % 2 === 1) passageRows.push(r)
      }
      const passageRow =
        passageRows.length > 0
          ? randomFrom(passageRows)
          : Math.floor((rStart + rEnd) / 2)

      for (let r = rStart; r <= rEnd; r++) {
        if (r !== passageRow && !isProtected(r, wallCol)) {
          steps.push({ row: r, col: wallCol, kind: 'wall' })
        }
      }

      divide(rStart, rEnd, cStart, wallCol - 1)
      divide(rStart, rEnd, wallCol + 1, cEnd)
    }
  }

  divide(1, rows - 2, 1, cols - 2)
  return steps
}
