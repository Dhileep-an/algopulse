import { Clock, Code2, Footprints, Route, Terminal } from 'lucide-react'
import type { AlgorithmMetadata, PlaybackStatus } from '../types/algopulse'

interface TelemetryPanelProps {
  algorithm: AlgorithmMetadata
  status: PlaybackStatus
  visitedCount: number
  frontierCount: number
  pathCost: number | null
  pathLength: number
  executionTimeMs: number | null
  activePseudocodeLine: number | null
  statusLog: string
  stepIndex: number
  totalSteps: number
}

export function TelemetryPanel({
  algorithm,
  status,
  visitedCount,
  frontierCount,
  pathCost,
  pathLength,
  executionTimeMs,
  activePseudocodeLine,
  statusLog,
  stepIndex,
  totalSteps,
}: TelemetryPanelProps) {
  const costDisplay =
    status === 'no-path'
      ? 'INF'
      : pathCost !== null
        ? String(pathCost)
        : '--'

  return (
    <aside
      aria-label="Telemetry HUD and pseudocode"
      className="flex flex-col gap-3 rounded-xl border border-cyan-500/20 bg-[#090e1a]/90 p-3.5 shadow-[0_0_24px_rgba(6,182,212,0.06)] backdrop-blur-md"
    >
      {/* Telemetry Metrics Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <span>Telemetry HUD</span>
        </div>
        {totalSteps > 0 && (
          <span className="font-mono text-[11px] tabular-nums text-slate-400">
            STEP {Math.min(stepIndex + 1, totalSteps)} / {totalSteps}
          </span>
        )}
      </div>

      {/* Metric Readouts Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-slate-800/90 bg-[#050811]/90 p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <Footprints className="h-3.5 w-3.5 text-cyan-400" />
            <span>Visited Nodes</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-mono text-xl font-bold tabular-nums text-cyan-300">
              {visitedCount}
            </span>
            <span className="font-mono text-[10px] tabular-nums text-slate-500">
              Q:{frontierCount}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-[#050811]/90 p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <Route className="h-3.5 w-3.5 text-emerald-400" />
            <span>Shortest Path Cost</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span
              className={`font-mono text-xl font-bold tabular-nums ${
                status === 'no-path'
                  ? 'text-rose-400'
                  : status === 'completed'
                    ? 'text-emerald-300'
                    : 'text-slate-200'
              }`}
            >
              {costDisplay}
            </span>
            {pathLength > 0 && status === 'completed' && (
              <span className="font-mono text-[10px] tabular-nums text-emerald-400/80">
                {pathLength} hops
              </span>
            )}
          </div>
        </div>

        <div className="col-span-2 flex items-center justify-between rounded-lg border border-slate-800/90 bg-[#050811]/90 px-3 py-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            <span>Execution Time</span>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-cyan-200">
            {executionTimeMs !== null ? `${executionTimeMs.toFixed(3)} ms` : '-- ms'}
          </span>
        </div>
      </div>

      {/* Complexity Badge Card */}
      <div className="rounded-lg border border-cyan-500/20 bg-cyan-950/15 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-white">
            {algorithm.name}
          </span>
          <span
            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
              algorithm.optimal
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
            }`}
          >
            {algorithm.optimal ? 'Optimal' : 'Non-Optimal'}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          {algorithm.tagline}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-[11px]">
          <span className="rounded border border-slate-700/80 bg-slate-950/80 px-2 py-0.5 text-cyan-300">
            Time: {algorithm.timeComplexity}
          </span>
          <span className="rounded border border-slate-700/80 bg-slate-950/80 px-2 py-0.5 text-emerald-300">
            Space: {algorithm.spaceComplexity}
          </span>
        </div>
      </div>

      {/* Synchronized Pseudocode Panel */}
      <div className="flex flex-1 flex-col rounded-lg border border-slate-800/90 bg-[#050811]/95">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            <Code2 className="h-3.5 w-3.5" />
            <span>Synchronized Pseudocode</span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            {activePseudocodeLine !== null ? `LN 0${activePseudocodeLine + 1}` : 'IDLE'}
          </span>
        </div>

        <ol className="flex flex-col gap-0.5 p-2 font-mono text-[11px] leading-relaxed">
          {algorithm.pseudocode.map((line, index) => {
            const isActive = activePseudocodeLine === index
            return (
              <li
                key={line}
                className={`flex items-start gap-2 rounded px-2 py-1 transition-colors duration-100 ${
                  isActive
                    ? 'border-l-2 border-emerald-400 bg-cyan-500/15 text-cyan-100 shadow-[inset_0_0_12px_rgba(34,211,238,0.12)]'
                    : 'border-l-2 border-transparent text-slate-400'
                }`}
              >
                <span
                  className={`select-none tabular-nums ${
                    isActive ? 'font-bold text-emerald-400' : 'text-slate-600'
                  }`}
                >
                  0{index + 1}
                </span>
                <span className="whitespace-pre-wrap break-words">{line}</span>
              </li>
            )
          })}
        </ol>

        {/* Live Telemetry Log Ticker */}
        <div className="mt-auto border-t border-slate-800/80 bg-slate-950/80 px-3 py-2 font-mono text-[11px] text-cyan-300/90">
          <span className="mr-1.5 text-emerald-400">&gt;</span>
          <span className="break-words">{statusLog}</span>
        </div>
      </div>
    </aside>
  )
}
