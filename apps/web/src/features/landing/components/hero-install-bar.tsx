import { ArrowRight, Check, Copy, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { INSTALL_COMMAND } from '../landing-content';

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'] as const;

interface InstallStage {
  label: string;
  stepTag: string;
  runningText: string;
  doneText: string;
  durationHint?: string;
  targetPercent: number;
}

const STAGES: readonly InstallStage[] = [
  {
    stepTag: '[1/7]',
    label: 'Memeriksa server',
    runningText: 'Memeriksa OS, RAM, disk & port 80/443...',
    doneText: 'Ubuntu 24.04 · RAM 4 GB · Port 80/443 siap',
    targetPercent: 28,
  },
  {
    stepTag: '[5/7]',
    label: 'Mengunduh image SIMSchool',
    runningText: 'Menarik image siap pakai dari GHCR...',
    doneText: 'Image siap pakai terunduh & berjalan',
    durationHint: '38 dtk',
    targetPercent: 74,
  },
  {
    stepTag: '[7/7]',
    label: 'Menyiapkan sekolah & HTTPS',
    runningText: "Menyiapkan modul inti & SSL Let's Encrypt...",
    doneText: "Modul inti aktif · SSL Let's Encrypt otomatis",
    targetPercent: 100,
  },
];

// Timeline in ticks (1 tick = 50ms):
// 0..24  (1.2s) : Typing curl command
// 25..44 (1.0s) : Stage 0 running
// 45..68 (1.2s) : Stage 1 running
// 69..88 (1.0s) : Stage 2 running
// 89..168 (4.0s): Complete + hold before looping
const TYPING_END_TICK = 24;
const STAGE_BOUNDS = [44, 68, 88] as const;
const LOOP_TOTAL_TICKS = 168;

async function copyCommand(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

interface CommandToken {
  text: string;
  className: string;
}

const COMMAND_TOKENS: readonly CommandToken[] = [
  { text: 'curl', className: 'text-sky-300' },
  { text: ' -fsSL ', className: 'text-slate-400' },
  {
    text: 'https://raw.githubusercontent.com/bozid95/simschool-id/main/install.sh',
    className: 'text-slate-100',
  },
  { text: ' | ', className: 'text-slate-400' },
  { text: 'sudo bash', className: 'text-emerald-300' },
];

function renderTypedCommand(visibleChars: number) {
  let remaining = visibleChars;
  return COMMAND_TOKENS.map((token, idx) => {
    if (remaining <= 0) return null;
    const slice = token.text.slice(0, remaining);
    remaining -= token.text.length;
    return (
      <span key={idx} className={token.className}>
        {slice}
      </span>
    );
  });
}

function getProgressPercent(tick: number): number {
  if (tick <= TYPING_END_TICK) return 0;
  if (tick >= STAGE_BOUNDS[2]) return 100;

  let prevBound = TYPING_END_TICK;
  let prevPct = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    const bound = STAGE_BOUNDS[i];
    const targetPct = STAGES[i].targetPercent;
    if (tick <= bound) {
      const ratio = (tick - prevBound) / (bound - prevBound);
      return Math.round(prevPct + ratio * (targetPct - prevPct));
    }
    prevBound = bound;
    prevPct = targetPct;
  }
  return 100;
}

export function HeroInstallBar() {
  const [copied, setCopied] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setTick((prev) => (prev + 1 >= LOOP_TOTAL_TICKS ? 0 : prev + 1));
    }, 50);
    return () => window.clearInterval(id);
  }, [paused]);

  const handleCopy = () => {
    void copyCommand(INSTALL_COMMAND).then((ok) => {
      if (!ok) return;
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleReplay = () => {
    setTick(0);
    setPaused(false);
  };

  const isTyping = tick < TYPING_END_TICK;
  const typedChars = isTyping
    ? Math.max(1, Math.ceil((tick / TYPING_END_TICK) * INSTALL_COMMAND.length))
    : INSTALL_COMMAND.length;
  const progress = getProgressPercent(tick);
  const isDone = tick >= STAGE_BOUNDS[2];
  const spinnerChar = SPINNER_FRAMES[Math.floor(tick / 2) % SPINNER_FRAMES.length];
  const cursorVisible = Math.floor(tick / 6) % 2 === 0;

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="relative">
        <div
          className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-tr from-[#1e3a8a]/25 via-[#fbbf24]/25 to-sky-400/20 opacity-90 blur-xl"
          aria-hidden="true"
        />
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-left shadow-2xl ring-1 ring-white/10">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-900/90 px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span className="size-2.5 shrink-0 rounded-full bg-rose-500/80" aria-hidden="true" />
              <span className="size-2.5 shrink-0 rounded-full bg-amber-400/80" aria-hidden="true" />
              <span
                className="size-2.5 shrink-0 rounded-full bg-emerald-500/80"
                aria-hidden="true"
              />
              <span className="ml-1 truncate font-mono text-[11px] text-slate-400 sm:ml-2">
                root@vps-sekolah: ~
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Lanjutkan animasi' : 'Jeda animasi'}
                title={paused ? 'Lanjutkan' : 'Jeda'}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                {paused ? (
                  <Play className="size-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="size-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Putar ulang simulasi instalasi"
                title="Putar ulang"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Salin perintah instalasi"
                className="ml-0.5 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-[11px] font-medium text-slate-100 transition-all hover:bg-white/20 active:scale-95"
              >
                {copied ? (
                  <>
                    <Check className="size-3 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3" aria-hidden="true" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="h-[380px] space-y-2.5 overflow-hidden p-3.5 font-mono text-[11px] leading-snug text-slate-200 sm:h-[348px] sm:p-5 sm:text-xs">
            <div className="break-all">
              <span className="mr-2 select-none text-[#fbbf24]">$</span>
              {renderTypedCommand(typedChars)}
              {isTyping && (
                <span
                  className={`ml-0.5 inline-block h-3.5 w-1.5 align-middle bg-[#fbbf24] ${cursorVisible ? 'opacity-100' : 'opacity-0'}`}
                  aria-hidden="true"
                />
              )}
            </div>

            {!isTyping && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className={isDone ? 'text-emerald-400' : 'text-sky-300'}>
                    {isDone ? 'Instalasi selesai' : 'Memasang SIMSchool...'}
                  </span>
                  <span className="tabular-nums text-slate-400">{progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      isDone
                        ? 'bg-emerald-400'
                        : 'bg-gradient-to-r from-sky-400 via-cyan-300 to-[#fbbf24]'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              {STAGES.map((stage, idx) => {
                const startTick = idx === 0 ? TYPING_END_TICK : STAGE_BOUNDS[idx - 1];
                const endTick = STAGE_BOUNDS[idx];
                if (tick < startTick) return null;
                const stageDone = tick >= endTick;

                return (
                  <div
                    key={stage.stepTag}
                    className="animate-in fade-in slide-in-from-bottom-1 space-y-0.5 duration-200"
                  >
                    <div className="text-sky-400">
                      ==&gt; <span className="text-slate-200">{stage.stepTag}</span> {stage.label}
                    </div>
                    <div className="pl-4 text-slate-300">
                      {stageDone ? (
                        <>
                          <span className="text-emerald-400">✔</span> {stage.doneText}
                          {stage.durationHint && (
                            <span className="text-slate-500"> ({stage.durationHint})</span>
                          )}
                        </>
                      ) : (
                        <span className="text-amber-300">
                          <span className="inline-block w-3 text-center">{spinnerChar}</span>{' '}
                          {stage.runningText}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {isDone && (
              <div className="animate-in fade-in slide-in-from-bottom-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 duration-300">
                <div className="font-semibold text-emerald-300">✔ SIMSchool siap dipakai!</div>
                <div className="mt-1 space-y-0.5 text-[11px] text-slate-300">
                  <div>
                    Website : <span className="text-sky-300">https://smkn1contoh.sch.id</span>
                  </div>
                  <div>
                    Login : <span className="text-sky-300">https://smkn1contoh.sch.id/login</span>
                  </div>
                  <div>
                    Portal :{' '}
                    <span className="text-sky-300">https://smkn1contoh.sch.id/portal/login</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 sm:gap-x-3 sm:text-xs lg:justify-start">
        <span>Ubuntu / Debian</span>
        <span aria-hidden="true">·</span>
        <span>HTTPS &amp; Docker otomatis</span>
        <span aria-hidden="true">·</span>
        <Link
          to="/panduan/self-host"
          className="inline-flex items-center gap-1 font-medium text-[#1e3a8a] hover:underline"
        >
          Panduan pemasangan
          <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
