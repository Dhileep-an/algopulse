import { Activity, Cpu, ShieldCheck } from 'lucide-react'
import type { AlgorithmMetadata, PlaybackStatus } from '../types/algopulse'

interface HeaderHUDProps {
  algorithm: AlgorithmMetadata
  status: PlaybackStatus
}

const STATUS_STYLES: Record<
  PlaybackStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  idle: {
    label: 'STANDBY',
    dotClass: 'bg-slate-400',
    badgeClass: 'border-slate-700/80 bg-slate-900/80 text-slate-300',
  },
  running: {
    label: 'ACTIVE TRACE',
    dotClass: 'bg-cyan-400 animate-ping',
    badgeClass: 'border-cyan-500/40 bg-cyan-950/50 text-cyan-300',
  },
  paused: {
    label: 'PAUSED',
    dotClass: 'bg-amber-400',
    badgeClass: 'border-amber-500/40 bg-amber-950/40 text-amber-300',
  },
  completed: {
    label: 'PATH LOCKED',
    dotClass: 'bg-emerald-400',
    badgeClass: 'border-emerald-500/50 bg-emerald-950/50 text-emerald-300',
  },
  'no-path': {
    label: 'UNREACHABLE',
    dotClass: 'bg-rose-400',
    badgeClass: 'border-rose-500/50 bg-rose-950/40 text-rose-300',
  },
  'maze-generating': {
    label: 'CARVING MAZE',
    dotClass: 'bg-cyan-400 animate-pulse',
    badgeClass: 'border-cyan-500/40 bg-cyan-950/50 text-cyan-300',
  },
}

export function HeaderHUD({ algorithm, status }: HeaderHUDProps) {
  const statusMeta = STATUS_STYLES[status]

  return (
    <header className="relative flex flex-wrap items-center justify-between gap-4 rounded-xl border border-cyan-500/20 bg-[#090e1a]/90 px-4 py-3 shadow-[0_0_24px_rgba(6,182,212,0.08)] backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-950/50 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.2)]">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-mono text-lg font-bold tracking-wider text-white sm:text-xl">
              algo<span className="text-cyan-400">pulse</span>
            </h1>
            <span className="hidden rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-emerald-300 sm:inline-block">
              v1.0
            </span>
          </div>
          <p className="font-mono text-[11px] tracking-wider text-slate-400">
            CYBER-HUD // WEIGHTED GRAPH &amp; PATHFINDING TELEMETRY
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-1.5 font-mono text-xs">
          <Cpu className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-slate-400">TIME</span>
          <span className="font-semibold text-cyan-300">{algorithm.timeComplexity}</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">SPACE</span>
          <span className="font-semibold text-emerald-300">{algorithm.spaceComplexity}</span>
        </div>

        <div className="hidden items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 font-mono text-[11px] md:flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-slate-300">
            {algorithm.weighted ? 'WEIGHTED' : 'UNWEIGHTED'}
          </span>
        </div>

        <div
          className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold tracking-wider ${statusMeta.badgeClass}`}
        >
          <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
          <span>{statusMeta.label}</span>
        </div>
      </div>
    </header>
  )
}
