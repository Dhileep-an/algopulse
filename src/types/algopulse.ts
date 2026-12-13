export type AlgorithmId = 'dijkstra' | 'astar' | 'bfs' | 'dfs'

export type ToolMode = 'wall' | 'weight' | 'eraser'

export type CellKind = 'empty' | 'wall' | 'weight'

export type VisitState = 'unvisited' | 'frontier' | 'visited' | 'path'

export type PlaybackStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'completed'
  | 'no-path'
  | 'maze-generating'

export interface Coord {
  row: number
  col: number
}

export interface GridCell {
  row: number
  col: number
  kind: CellKind
  visitState: VisitState
  distance: number | null
}

export interface AlgorithmMetadata {
  id: AlgorithmId
  name: string
  shortName: string
  weighted: boolean
  optimal: boolean
  timeComplexity: string
  spaceComplexity: string
  tagline: string
  pseudocode: readonly string[]
}

export interface AlgorithmStep {
  kind: 'init' | 'frontier' | 'visit' | 'path' | 'complete' | 'unreachable'
  row: number
  col: number
  pseudocodeLine: number
  visitedCount: number
  frontierCount: number
  currentCost: number | null
  distanceValue?: number
  statusText: string
}

export interface AlgorithmTrace {
  steps: AlgorithmStep[]
  executionTimeMs: number
  found: boolean
  finalPathCost: number | null
  finalPathLength: number
  totalVisited: number
}

export interface MazeStep {
  row: number
  col: number
  kind: CellKind
}
