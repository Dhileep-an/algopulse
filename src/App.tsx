import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ALGORITHMS,
  DEFAULT_START,
  DEFAULT_TARGET,
  GRID_COLS,
  GRID_ROWS,
} from './algorithms/metadata'
import {
  clearGridPaths,
  computeAlgorithmTrace,
  createEmptyGrid,
  generateRecursiveDivisionMaze,
} from './algorithms/pathfinding'
import { ControlDeck } from './components/ControlDeck'
import { GridCanvas } from './components/GridCanvas'
import { HeaderHUD } from './components/HeaderHUD'
import { TelemetryPanel } from './components/TelemetryPanel'
import type {
  AlgorithmId,
  AlgorithmStep,
  AlgorithmTrace,
  Coord,
  GridCell,
  PlaybackStatus,
  ToolMode,
} from './types/algopulse'

function applyStepToGrid(prevGrid: GridCell[][], step: AlgorithmStep): GridCell[][] {
  if (
    step.kind !== 'frontier' &&
    step.kind !== 'visit' &&
    step.kind !== 'path'
  ) {
    return prevGrid
  }

  const nextVisitState =
    step.kind === 'frontier'
      ? 'frontier'
      : step.kind === 'visit'
        ? 'visited'
        : 'path'

  const targetCell = prevGrid[step.row]?.[step.col]
  if (!targetCell || targetCell.visitState === nextVisitState) {
    return prevGrid
  }

  // Avoid downgrading a visited or path cell back to frontier
  if (
    nextVisitState === 'frontier' &&
    (targetCell.visitState === 'visited' || targetCell.visitState === 'path')
  ) {
    return prevGrid
  }

  const nextGrid = prevGrid.slice()
  const nextRow = prevGrid[step.row].slice()
  nextRow[step.col] = {
    ...targetCell,
    visitState: nextVisitState,
    distance: step.distanceValue ?? targetCell.distance,
  }
  nextGrid[step.row] = nextRow
  return nextGrid
}

export function App() {
  const [grid, setGrid] = useState<GridCell[][]>(() =>
    createEmptyGrid(GRID_ROWS, GRID_COLS),
  )
  const [start, setStart] = useState<Coord>(DEFAULT_START)
  const [target, setTarget] = useState<Coord>(DEFAULT_TARGET)
  const [selectedAlgorithm, setSelectedAlgorithm] =
    useState<AlgorithmId>('dijkstra')
  const [toolMode, setToolMode] = useState<ToolMode>('wall')
  const [speedMs, setSpeedMs] = useState<number>(25)
  const [status, setStatus] = useState<PlaybackStatus>('idle')

  const [trace, setTrace] = useState<AlgorithmTrace | null>(null)
  const [stepIndex, setStepIndex] = useState<number>(-1)

  const [visitedCount, setVisitedCount] = useState<number>(0)
  const [frontierCount, setFrontierCount] = useState<number>(0)
  const [pathCost, setPathCost] = useState<number | null>(null)
  const [pathLength, setPathLength] = useState<number>(0)
  const [executionTimeMs, setExecutionTimeMs] = useState<number | null>(null)
  const [activePseudocodeLine, setActivePseudocodeLine] = useState<number | null>(
    null,
  )
  const [statusLog, setStatusLog] = useState<string>(
    'READY // Paint walls or 5× weights, then press Start or Step.',
  )

  const mazeTimerRef = useRef<number | null>(null)

  const stopMazeAnimation = useCallback(() => {
    if (mazeTimerRef.current !== null) {
      window.clearInterval(mazeTimerRef.current)
      mazeTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => stopMazeAnimation()
  }, [stopMazeAnimation])

  const resetTelemetry = useCallback((message: string) => {
    setTrace(null)
    setStepIndex(-1)
    setVisitedCount(0)
    setFrontierCount(0)
    setPathCost(null)
    setPathLength(0)
    setExecutionTimeMs(null)
    setActivePseudocodeLine(null)
    setStatusLog(message)
  }, [])

  const applyTraceStep = useCallback(
    (activeTrace: AlgorithmTrace, index: number) => {
      const step = activeTrace.steps[index]
      if (!step) return

      setGrid((prev) => applyStepToGrid(prev, step))
      setStepIndex(index)
      setVisitedCount(step.visitedCount)
      setFrontierCount(step.frontierCount)
      setActivePseudocodeLine(step.pseudocodeLine)
      setStatusLog(step.statusText)

      if (step.kind === 'path' || step.kind === 'complete') {
        setPathCost(step.currentCost)
      }

      if (index >= activeTrace.steps.length - 1) {
        setPathLength(activeTrace.finalPathLength)
        setStatus(activeTrace.found ? 'completed' : 'no-path')
      }
    },
    [],
  )

  // Playback loop for running state; speedMs changes take effect dynamically
  useEffect(() => {
    if (status !== 'running' || !trace) return

    const timerId = window.setInterval(() => {
      setStepIndex((prevIdx) => {
        const nextIdx = prevIdx + 1
        if (nextIdx >= trace.steps.length) {
          window.clearInterval(timerId)
          setStatus(trace.found ? 'completed' : 'no-path')
          return prevIdx
        }

        const step = trace.steps[nextIdx]
        setGrid((prevGrid) => applyStepToGrid(prevGrid, step))
        setVisitedCount(step.visitedCount)
        setFrontierCount(step.frontierCount)
        setActivePseudocodeLine(step.pseudocodeLine)
        setStatusLog(step.statusText)

        if (step.kind === 'path' || step.kind === 'complete') {
          setPathCost(step.currentCost)
        }

        if (nextIdx >= trace.steps.length - 1) {
          setPathLength(trace.finalPathLength)
          setStatus(trace.found ? 'completed' : 'no-path')
        }

        return nextIdx
      })
    }, speedMs)

    return () => window.clearInterval(timerId)
  }, [status, trace, speedMs])

  const startFreshTrace = useCallback(
    (runImmediately: boolean) => {
      const cleanedGrid = clearGridPaths(grid)
      const computed = computeAlgorithmTrace(
        selectedAlgorithm,
        cleanedGrid,
        start,
        target,
      )

      setGrid(cleanedGrid)
      setTrace(computed)
      setExecutionTimeMs(computed.executionTimeMs)
      setPathCost(null)
      setPathLength(0)

      if (computed.steps.length === 0) {
        setStatus('no-path')
        return
      }

      if (runImmediately) {
        applyTraceStep(computed, 0)
        if (computed.steps.length > 1) {
          setStatus('running')
        }
      } else {
        applyTraceStep(computed, 0)
        if (computed.steps.length > 1) {
          setStatus('paused')
        }
      }
    },
    [grid, selectedAlgorithm, start, target, applyTraceStep],
  )

  const handleTogglePlayPause = () => {
    if (status === 'maze-generating') return

    if (status === 'running') {
      setStatus('paused')
      setStatusLog('PAUSED // Use Step to inspect or Resume to continue.')
      return
    }

    if (status === 'paused' && trace && stepIndex < trace.steps.length - 1) {
      setStatus('running')
      return
    }

    startFreshTrace(true)
  }

  const handleStepForward = () => {
    if (status === 'running' || status === 'maze-generating') return

    if (status === 'paused' && trace) {
      const nextIdx = stepIndex + 1
      if (nextIdx < trace.steps.length) {
        applyTraceStep(trace, nextIdx)
      }
      return
    }

    startFreshTrace(false)
  }

  const handleSelectAlgorithm = (id: AlgorithmId) => {
    if (status === 'running' || status === 'maze-generating') return
    setSelectedAlgorithm(id)
    setGrid((prev) => clearGridPaths(prev))
    setStatus('idle')
    resetTelemetry(`ALGORITHM LOADED // ${ALGORITHMS[id].name}`)
  }

  const handleClearPath = () => {
    if (status === 'maze-generating') return
    setGrid((prev) => clearGridPaths(prev))
    setStatus('idle')
    resetTelemetry('PATH CLEARED // Walls and weights preserved.')
  }

  const handleResetGrid = () => {
    stopMazeAnimation()
    setGrid(createEmptyGrid(GRID_ROWS, GRID_COLS))
    setStart(DEFAULT_START)
    setTarget(DEFAULT_TARGET)
    setStatus('idle')
    resetTelemetry('GRID RESET // Matrix restored to clean state.')
  }

  const handleGenerateMaze = () => {
    if (status === 'running' || status === 'maze-generating') return
    stopMazeAnimation()

    const freshGrid = createEmptyGrid(GRID_ROWS, GRID_COLS)
    setGrid(freshGrid)
    setStatus('maze-generating')
    resetTelemetry('CARVING MAZE // Recursive Division in progress...')

    const mazeSteps = generateRecursiveDivisionMaze(
      GRID_ROWS,
      GRID_COLS,
      start,
      target,
    )

    if (mazeSteps.length === 0) {
      setStatus('idle')
      return
    }

    let idx = 0
    const batchSize = 4

    mazeTimerRef.current = window.setInterval(() => {
      const end = Math.min(idx + batchSize, mazeSteps.length)
      const slice = mazeSteps.slice(idx, end)

      setGrid((prev) => {
        const next = prev.map((r) => r.slice())
        for (const step of slice) {
          next[step.row][step.col] = {
            ...next[step.row][step.col],
            kind: step.kind,
          }
        }
        return next
      })

      idx = end
      if (idx >= mazeSteps.length) {
        stopMazeAnimation()
        setStatus('idle')
        setStatusLog(
          `MAZE READY // ${mazeSteps.length} wall segments generated via Recursive Division.`,
        )
      }
    }, 12)
  }

  const handleCellPaint = useCallback(
    (row: number, col: number, modeOverride?: ToolMode) => {
      if (status === 'running' || status === 'maze-generating') return
      if (
        (row === start.row && col === start.col) ||
        (row === target.row && col === target.col)
      ) {
        return
      }

      const activeTool = modeOverride ?? toolMode
      const nextKind =
        activeTool === 'wall'
          ? 'wall'
          : activeTool === 'weight'
            ? 'weight'
            : 'empty'

      setGrid((prev) => {
        const base = status !== 'idle' ? clearGridPaths(prev) : prev
        const currentCell = base[row][col]
        if (currentCell.kind === nextKind && base === prev) {
          return prev
        }
        const next = base.slice()
        const nextRow = base[row].slice()
        nextRow[col] = {
          ...currentCell,
          kind: nextKind,
          visitState: 'unvisited',
          distance: null,
        }
        next[row] = nextRow
        return next
      })

      if (status !== 'idle') {
        setStatus('idle')
        resetTelemetry('GRID MODIFIED // Ready for new trace.')
      }
    },
    [status, start, target, toolMode, resetTelemetry],
  )

  const handleMoveEndpoint = useCallback(
    (endpoint: 'start' | 'target', row: number, col: number) => {
      if (status === 'running' || status === 'maze-generating') return
      if (endpoint === 'start' && row === target.row && col === target.col) {
        return
      }
      if (endpoint === 'target' && row === start.row && col === start.col) {
        return
      }

      // Clear wall/weight under the moved endpoint if needed, and clear old path
      setGrid((prev) => {
        const base = status !== 'idle' ? clearGridPaths(prev) : prev
        const cell = base[row][col]
        if (cell.kind === 'empty' && base === prev) return prev
        const next = base.slice()
        const nextRow = base[row].slice()
        nextRow[col] = {
          ...cell,
          kind: 'empty',
          visitState: 'unvisited',
          distance: null,
        }
        next[row] = nextRow
        return next
      })

      if (endpoint === 'start') {
        setStart({ row, col })
      } else {
        setTarget({ row, col })
      }

      if (status !== 'idle') {
        setStatus('idle')
        resetTelemetry('ENDPOINT REPOSITIONED // Ready for new trace.')
      }
    },
    [status, start, target, resetTelemetry],
  )

  const activeAlgorithm = ALGORITHMS[selectedAlgorithm]
  const canStepForward =
    status !== 'running' &&
    status !== 'maze-generating' &&
    (status !== 'paused' ||
      (trace !== null && stepIndex < trace.steps.length - 1))

  return (
    <div className="hud-grid-bg min-h-screen w-full text-slate-100">
      <div className="mx-auto flex max-w-[1520px] flex-col gap-3.5 px-3 py-3 sm:px-5 sm:py-4">
        <HeaderHUD algorithm={activeAlgorithm} status={status} />

        <ControlDeck
          selectedAlgorithm={selectedAlgorithm}
          onSelectAlgorithm={handleSelectAlgorithm}
          toolMode={toolMode}
          onSelectTool={setToolMode}
          speedMs={speedMs}
          onSpeedChange={setSpeedMs}
          status={status}
          onTogglePlayPause={handleTogglePlayPause}
          onStepForward={handleStepForward}
          onGenerateMaze={handleGenerateMaze}
          onClearPath={handleClearPath}
          onResetGrid={handleResetGrid}
          canStepForward={canStepForward}
        />

        <main className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
          <GridCanvas
            grid={grid}
            start={start}
            target={target}
            toolMode={toolMode}
            status={status}
            onCellPaint={handleCellPaint}
            onMoveEndpoint={handleMoveEndpoint}
          />

          <TelemetryPanel
            algorithm={activeAlgorithm}
            status={status}
            visitedCount={visitedCount}
            frontierCount={frontierCount}
            pathCost={pathCost}
            pathLength={pathLength}
            executionTimeMs={executionTimeMs}
            activePseudocodeLine={activePseudocodeLine}
            statusLog={statusLog}
            stepIndex={stepIndex}
            totalSteps={trace?.steps.length ?? 0}
          />
        </main>
      </div>
    </div>
  )
}

export default App
