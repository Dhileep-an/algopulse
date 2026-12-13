import {
  BrickWall,
  Eraser,
  Gauge,
  Grid2x2Plus,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trash2,
  Weight,
} from 'lucide-react'
import { ALGORITHM_ORDER, ALGORITHMS } from '../algorithms/metadata'
import type { AlgorithmId, PlaybackStatus, ToolMode } from '../types/algopulse'

interface ControlDeckProps {
  selectedAlgorithm: AlgorithmId
  onSelectAlgorithm: (id: AlgorithmId) => void
  toolMode: ToolMode
  onSelectTool: (tool: ToolMode) => void
  speedMs: number
  onSpeedChange: (ms: number) => void
  status: PlaybackStatus
  onTogglePlayPause: () => void
  onStepForward: () => void
  onGenerateMaze: () => void
  onClearPath: () => void
  onResetGrid: () => void
  canStepForward: boolean
}

export function ControlDeck({
  selectedAlgorithm,
  onSelectAlgorithm,
  toolMode,
  onSelectTool,
  speedMs,
  onSpeedChange,
  status,
  onTogglePlayPause,
  onStepForward,
  onGenerateMaze,
  onClearPath,
  onResetGrid,
  canStepForward,
}: ControlDeckProps) {
  const isBusy = status === 'maze-generating'
  const isRunning = status === 'running'

  return (
    <section
      aria-label="Visualizer controls"
      className="flex flex-col gap-3 rounded-xl border border-cyan-500/20 bg-[#090e1a]/90 p-3.5 shadow-[0_0_24px_rgba(6,182,212,0.06)] backdrop-blur-md"
    >
      {/* Top row: Algorithm selection + Maze generator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            Algorithm
          </span>
          {ALGORITHM_ORDER.map((id) => {
            const meta = ALGORITHMS[id]
            const active = selectedAlgorithm === id
            return (
              <button
                key={id}
                type="button"
                disabled={isRunning || isBusy}
                onClick={() => onSelectAlgorithm(id)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  active
                    ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.2)]'
                    : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-cyan-500/30 hover:text-slate-200'
                }`}
              >
                {meta.shortName}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          disabled={isRunning || isBusy}
          onClick={onGenerateMaze}
          className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-3 py-1.5 font-mono text-xs font-medium text-emerald-300 transition-all hover:border-emerald-400/60 hover:bg-emerald-900/40 hover:shadow-[0_0_14px_rgba(16,185,129,0.2)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Grid2x2Plus className="h-3.5 w-3.5" />
          <span>Recursive Division Maze</span>
        </button>
      </div>

      {/* Bottom row: Playback, Speed, Drawing Tools, Grid Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
        {/* Playback + Speed */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={onTogglePlayPause}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              isRunning
                ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.2)] hover:bg-amber-500/25'
                : 'border-cyan-400/70 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.25)] hover:bg-cyan-500/30'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>{status === 'paused' ? 'Resume' : 'Start'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isRunning || isBusy || !canStepForward}
            onClick={onStepForward}
            title="Advance simulation by 1 step"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 font-mono text-xs font-medium text-slate-200 transition-all hover:border-cyan-500/40 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SkipForward className="h-3.5 w-3.5 text-cyan-400" />
            <span>Step</span>
          </button>

          <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-1.5">
            <Gauge className="h-3.5 w-3.5 text-cyan-400" />
            <label
              htmlFor="speed-slider"
              className="font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Delay
            </label>
            <input
              id="speed-slider"
              type="range"
              min={10}
              max={200}
              step={5}
              value={speedMs}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="cyber-slider w-24 sm:w-28"
            />
            <span className="w-12 text-right font-mono text-xs font-semibold tabular-nums text-cyan-300">
              {speedMs}ms
            </span>
          </div>
        </div>

        {/* Drawing Palette */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 hidden font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500 xl:inline">
            Brush
          </span>
          <button
            type="button"
            disabled={isRunning || isBusy}
            onClick={() => onSelectTool('wall')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              toolMode === 'wall'
                ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <BrickWall className="h-3.5 w-3.5" />
            <span>Wall</span>
          </button>

          <button
            type="button"
            disabled={isRunning || isBusy}
            onClick={() => onSelectTool('weight')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              toolMode === 'weight'
                ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <Weight className="h-3.5 w-3.5 text-amber-400" />
            <span>Weight 5×</span>
          </button>

          <button
            type="button"
            disabled={isRunning || isBusy}
            onClick={() => onSelectTool('eraser')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              toolMode === 'eraser'
                ? 'border-rose-400/60 bg-rose-500/15 text-rose-200'
                : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Erase</span>
          </button>
        </div>

        {/* Clear / Reset */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={onClearPath}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-900/70 px-2.5 py-1.5 font-mono text-xs text-slate-300 transition-all hover:border-cyan-500/40 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Clear Path</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={onResetGrid}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/25 px-2.5 py-1.5 font-mono text-xs text-rose-300 transition-all hover:border-rose-400/60 hover:bg-rose-950/45 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Grid</span>
            <Trash2 className="h-3.5 w-3.5 sm:hidden" />
          </button>
        </div>
      </div>
    </section>
  )
}
