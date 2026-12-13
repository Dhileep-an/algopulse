import { Crosshair, Navigation, Weight } from 'lucide-react'
import { memo, useRef } from 'react'
import type { Coord, GridCell, PlaybackStatus, ToolMode } from '../types/algopulse'

interface GridCanvasProps {
  grid: GridCell[][]
  start: Coord
  target: Coord
  toolMode: ToolMode
  status: PlaybackStatus
  onCellPaint: (row: number, col: number, modeOverride?: ToolMode) => void
  onMoveEndpoint: (endpoint: 'start' | 'target', row: number, col: number) => void
}

interface CellViewProps {
  cell: GridCell
  isStart: boolean
  isTarget: boolean
  onPointerDown: (row: number, col: number, button: number) => void
  onPointerEnter: (row: number, col: number) => void
}

const CellView = memo(function CellView({
  cell,
  isStart,
  isTarget,
  onPointerDown,
  onPointerEnter,
}: CellViewProps) {
  let baseClass =
    'bg-[#0a101f] border-[#131d33] hover:border-cyan-500/40'
  let animClass = ''

  if (isStart) {
    baseClass =
      'bg-emerald-500/25 border-emerald-400 shadow-[inset_0_0_10px_rgba(16,185,129,0.55),0_0_10px_rgba(16,185,129,0.4)] cursor-grab active:cursor-grabbing z-10'
  } else if (isTarget) {
    baseClass =
      'bg-cyan-500/25 border-cyan-300 shadow-[inset_0_0_10px_rgba(34,211,238,0.6),0_0_10px_rgba(34,211,238,0.45)] cursor-grab active:cursor-grabbing z-10'
  } else if (cell.kind === 'wall') {
    baseClass =
      'bg-slate-800 border-slate-600/80 shadow-[inset_0_1px_0_rgba(148,163,184,0.2)]'
    animClass = 'animate-wall'
  } else if (cell.visitState === 'path') {
    baseClass =
      'bg-emerald-500 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.65)] z-[5]'
    animClass = 'animate-path'
  } else if (cell.visitState === 'visited') {
    baseClass =
      'bg-cyan-600/35 border-cyan-500/35'
    animClass = 'animate-visited'
  } else if (cell.visitState === 'frontier') {
    baseClass =
      'bg-sky-400/75 border-cyan-300/80 shadow-[0_0_8px_rgba(56,189,248,0.55)] z-[2]'
    animClass = 'animate-frontier'
  } else if (cell.kind === 'weight') {
    baseClass =
      'bg-amber-500/15 border-amber-400/50 hover:border-amber-300'
  }

  return (
    <div
      role="gridcell"
      aria-label={`Row ${cell.row}, Column ${cell.col}${
        isStart
          ? ', Start node'
          : isTarget
            ? ', Target node'
            : cell.kind === 'wall'
              ? ', Wall'
              : cell.kind === 'weight'
                ? ', Weighted node 5x'
                : ''
      }`}
      onPointerDown={(e) => {
        e.preventDefault()
        onPointerDown(cell.row, cell.col, e.button)
      }}
      onPointerEnter={() => onPointerEnter(cell.row, cell.col)}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative flex aspect-square items-center justify-center rounded-[2px] border transition-colors duration-100 select-none ${baseClass} ${animClass}`}
    >
      {isStart && (
        <Navigation className="h-[68%] w-[68%] fill-emerald-400/30 text-emerald-300 drop-shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
      )}
      {isTarget && (
        <Crosshair className="h-[72%] w-[72%] text-cyan-200 drop-shadow-[0_0_6px_rgba(34,211,238,0.9)]" />
      )}
      {!isStart && !isTarget && cell.kind === 'weight' && (
        <Weight
          className={`h-[62%] w-[62%] ${
            cell.visitState === 'path'
              ? 'text-slate-950'
              : cell.visitState === 'visited'
                ? 'text-amber-300'
                : 'text-amber-400'
          }`}
        />
      )}
    </div>
  )
})

export function GridCanvas({
  grid,
  start,
  target,
  toolMode,
  status,
  onCellPaint,
  onMoveEndpoint,
}: GridCanvasProps) {
  const dragModeRef = useRef<'none' | 'paint' | 'erase' | 'start' | 'target'>('none')
  const isLocked = status === 'running' || status === 'maze-generating'

  const handlePointerDown = (row: number, col: number, button: number) => {
    if (isLocked) return

    if (row === start.row && col === start.col) {
      dragModeRef.current = 'start'
      return
    }
    if (row === target.row && col === target.col) {
      dragModeRef.current = 'target'
      return
    }

    if (button === 2) {
      dragModeRef.current = 'erase'
      onCellPaint(row, col, 'eraser')
      return
    }

    dragModeRef.current = 'paint'
    onCellPaint(row, col, toolMode)
  }

  const handlePointerEnter = (row: number, col: number) => {
    if (isLocked) return
    const dragMode = dragModeRef.current
    if (dragMode === 'none') return

    if (dragMode === 'start') {
      onMoveEndpoint('start', row, col)
    } else if (dragMode === 'target') {
      onMoveEndpoint('target', row, col)
    } else if (dragMode === 'erase') {
      onCellPaint(row, col, 'eraser')
    } else if (dragMode === 'paint') {
      onCellPaint(row, col, toolMode)
    }
  }

  const stopDragging = () => {
    dragModeRef.current = 'none'
  }

  const cols = grid[0]?.length ?? 41
  const rows = grid.length

  return (
    <div
      className="relative flex flex-col gap-2.5 rounded-xl border border-cyan-500/20 bg-[#070b15]/95 p-3 shadow-[0_0_32px_rgba(6,182,212,0.08)]"
      onPointerUp={stopDragging}
      onPointerLeave={stopDragging}
    >
      {/* Top tactical bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2 font-mono text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="text-cyan-300">
            MATRIX [{rows}×{cols}]
          </span>
          <span className="hidden text-slate-500 sm:inline">
            {rows * cols} NODES
          </span>
          <span className="text-slate-500">
            S({start.row},{start.col}) → T({target.row},{target.col})
          </span>
        </div>
        <div className="text-slate-400">
          Drag <span className="text-emerald-300">Start</span> /{' '}
          <span className="text-cyan-300">Target</span> • Left-drag paint • Right-click erase
        </div>
      </div>

      {/* 2D Grid */}
      <div
        role="grid"
        aria-label="Algorithm visualization grid"
        className="grid w-full gap-[2px] rounded-lg border border-slate-800/90 bg-[#050811] p-1.5 touch-none select-none"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        }}
      >
        {grid.map((rowArr) =>
          rowArr.map((cell) => {
            const isStart = cell.row === start.row && cell.col === start.col
            const isTarget = cell.row === target.row && cell.col === target.col
            return (
              <CellView
                key={`${cell.row}-${cell.col}`}
                cell={cell}
                isStart={isStart}
                isTarget={isTarget}
                onPointerDown={handlePointerDown}
                onPointerEnter={handlePointerEnter}
              />
            )
          }),
        )}
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-[11px] text-slate-400">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-emerald-400 bg-emerald-500/30" />
            Start
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-cyan-300 bg-cyan-500/30" />
            Target
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-slate-600 bg-slate-800" />
            Wall
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-amber-400/60 bg-amber-500/20" />
            Weight (5×)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-cyan-300/80 bg-sky-400/75" />
            Frontier
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-cyan-500/40 bg-cyan-600/35" />
            Visited
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-[2px] border border-emerald-300 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
            Shortest Path
          </span>
        </div>
      </div>
    </div>
  )
}
