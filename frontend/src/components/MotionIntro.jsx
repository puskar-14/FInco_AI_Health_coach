import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bot,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';

const TOTAL_DURATION_MS = 10600;

const INTRO_PALETTES = {
  dark: {
    isDark: true,
    wrapper: 'bg-[#0D0916] text-[#FAF8F5]',
    backdropStyle:
      'radial-gradient(circle at 50% 42%, rgba(245, 185, 66, 0.11) 0%, rgba(56, 189, 248, 0.06) 36%, rgba(13, 9, 22, 0.97) 78%)',
    gridRgba: (alpha) => `rgba(245, 185, 66, ${alpha})`,
    moteColors: ['245, 185, 66', '56, 189, 248', '251, 113, 133'],
    moteAlphaScale: 0.45,
    markRim: 'from-[#F5B942] via-[#FFE082] to-[#FB7185] shadow-amber-500/20',
    markBg: 'bg-[#0D0916]',
    markStops: ['#38BDF8', '#F5B942', '#FB7185'],
    markDot: '#FFE082',
    markBars: '#FAF8F5',
    brandPrimary: 'text-[#FAF8F5]',
    brandAccentGrad: 'from-[#FFE082] via-[#F5B942] to-[#FB7185]',
    brandSubtitle: 'text-[#B8AFCE]',
    dividerBorder: 'border-white/10',
    stepAccent: 'text-[#F5B942]',
    stepSlash: 'text-white/20',
    stepTrack: 'text-[#A89EC4]',
    stepLabel: 'text-[#E6E0F5]',
    skipBtn:
      'text-[#F5B942] hover:text-[#FFE082] bg-[#F5B942]/10 hover:bg-[#F5B942]/20 border border-[#F5B942]/30',
    cardSurface: 'bg-white/[0.04] border border-white/10 shadow-2xl',
    cardDivider: 'border-white/10',
    cardTitle: 'text-[#FAF8F5]',
    subText: 'text-[#B8AFCE]',
    mutedText: 'text-[#A89EC4]',
    mlBadge: 'text-[#38BDF8]',
    barTrack: 'bg-white/[0.06]',
    categories: [
      { name: 'Rent & Housing', tx: 'House Rent Transfer', pct: 42, amount: '₹18,500', bar: 'from-[#38BDF8] to-[#0284C7]' },
      { name: 'Food & Groceries', tx: 'BigBasket • Local Kirana', pct: 26, amount: '₹11,400', bar: 'from-[#F5B942] to-[#D97706]' },
      { name: 'Bills & Utilities', tx: 'Airtel Fiber • Power', pct: 18, amount: '₹7,900', bar: 'from-[#A78BFA] to-[#7C3AED]' },
      { name: 'Fast Food & Orders', tx: 'Zomato • Cafe Coffee Day', pct: 14, amount: '₹6,400', bar: 'from-[#FB7185] to-[#E11D48]' },
    ],
    act1Icon: 'text-[#F5B942]',
    act1Pct: 'text-[#FFE082]',
    headlinePrimary: 'text-[#FAF8F5]',
    headlineHighlightA: 'text-[#F5B942]',
    headlineHighlightB: 'text-[#38BDF8]',
    incomeBox: 'bg-white/[0.04] border-white/10',
    incomeText: 'text-[#38BDF8]',
    expenseBox: 'bg-white/[0.04] border-white/10',
    expenseText: 'text-[#FB7185]',
    savedBox: 'bg-[#F5B942]/15 border-[#F5B942]/40',
    savedLabel: 'text-[#FFE082]',
    savedText: 'text-[#FFE082]',
    tipBox: 'bg-[#FB7185]/10 border-[#FB7185]/30 text-[#FFD5DC]',
    tipIcon: 'text-[#F5B942]',
    tipHighlight: 'text-[#FFE082]',
    scoreCard: 'bg-white/[0.04] border border-[#F5B942]/30',
    scoreTag: 'text-[#F5B942]',
    scoreText: 'text-white',
    scoreDenom: 'text-[#A89EC4]',
    scorePill: 'bg-[#38BDF8]/15 text-[#38BDF8]',
    act3Card1: 'bg-white/[0.04] border border-[#F5B942]/35',
    act3Card1Head: 'text-[#FFE082]',
    act3Card1Pct: 'text-[#F5B942]',
    act3Card1Track: 'bg-white/10',
    act3Card1Bar: 'from-[#F5B942] to-[#FFE082]',
    act3Card2: 'bg-white/[0.04] border border-[#38BDF8]/35',
    act3Card2Head: 'text-[#38BDF8]',
    act3Card2Foot: 'text-[#38BDF8]',
    act3Card3: 'bg-white/[0.04] border border-[#FB7185]/35',
    act3Card3Head: 'text-[#FB7185]',
    act3Card3Foot: 'text-[#FB7185]',
    act3Body: 'text-[#C4B9DF]',
    act4Tagline: 'text-[#F5B942]',
    act4Rule: 'via-[#F5B942]',
    act4Chip: 'bg-white/[0.05] border border-white/10 text-[#D6CFE8]',
    timelineTrack: 'bg-white/[0.06] h-[2px]',
    timelineFill: 'from-[#38BDF8] via-[#F5B942] to-[#FB7185]',
  },
  light: {
    isDark: false,
    wrapper: 'bg-[#F4F6FB] text-[#0F172A]',
    backdropStyle:
      'radial-gradient(circle at 22% 20%, rgba(37, 99, 235, 0.10) 0%, transparent 45%), radial-gradient(circle at 80% 75%, rgba(16, 185, 129, 0.11) 0%, transparent 48%), radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.85) 0%, rgba(244, 246, 251, 0.96) 85%)',
    gridRgba: (alpha) => `rgba(37, 99, 235, ${alpha})`,
    moteColors: ['37, 99, 235', '16, 185, 129', '249, 115, 22'],
    moteAlphaScale: 0.35,
    markRim: 'from-[#2563EB] via-[#10B981] to-[#F97316] shadow-blue-500/20',
    markBg: 'bg-[#0F172A]',
    markStops: ['#38BDF8', '#10B981', '#FBBF24'],
    markDot: '#34D399',
    markBars: '#FFFFFF',
    brandPrimary: 'text-[#0F172A]',
    brandAccentGrad: 'from-[#2563EB] via-[#10B981] to-[#F97316]',
    brandSubtitle: 'text-slate-500',
    dividerBorder: 'border-slate-200',
    stepAccent: 'text-[#2563EB]',
    stepSlash: 'text-slate-300',
    stepTrack: 'text-slate-400',
    stepLabel: 'text-slate-700',
    skipBtn:
      'text-[#2563EB] hover:text-white bg-white hover:bg-[#2563EB] border border-blue-200 shadow-sm',
    cardSurface:
      'bg-white/95 border border-slate-200/90 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)]',
    cardDivider: 'border-slate-100',
    cardTitle: 'text-[#0F172A]',
    subText: 'text-slate-600',
    mutedText: 'text-slate-400',
    mlBadge: 'px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-[10px]',
    barTrack: 'bg-slate-100',
    categories: [
      { name: 'Rent & Housing', tx: 'House Rent Transfer', pct: 42, amount: '₹18,500', bar: 'from-[#2563EB] to-[#1D4ED8]' },
      { name: 'Food & Groceries', tx: 'BigBasket • Local Kirana', pct: 26, amount: '₹11,400', bar: 'from-[#10B981] to-[#059669]' },
      { name: 'Bills & Utilities', tx: 'Airtel Fiber • Power', pct: 18, amount: '₹7,900', bar: 'from-[#0EA5E9] to-[#0284C7]' },
      { name: 'Fast Food & Orders', tx: 'Zomato • Cafe Coffee Day', pct: 14, amount: '₹6,400', bar: 'from-[#F97316] to-[#EA580C]' },
    ],
    act1Icon: 'text-[#2563EB]',
    act1Pct: 'text-[#2563EB]',
    headlinePrimary: 'text-[#0F172A]',
    headlineHighlightA: 'text-[#2563EB]',
    headlineHighlightB: 'text-[#059669]',
    incomeBox: 'bg-blue-50/70 border-blue-100',
    incomeText: 'text-[#2563EB]',
    expenseBox: 'bg-rose-50/70 border-rose-100',
    expenseText: 'text-[#E11D48]',
    savedBox: 'bg-emerald-50 border-emerald-200',
    savedLabel: 'text-emerald-700',
    savedText: 'text-[#059669]',
    tipBox: 'bg-amber-50 border-amber-200/80 text-amber-950',
    tipIcon: 'text-[#F97316]',
    tipHighlight: 'text-[#059669]',
    scoreCard: 'bg-[#0F172A] text-white shadow-xl',
    scoreTag: 'text-[#34D399]',
    scoreText: 'text-white',
    scoreDenom: 'text-slate-400',
    scorePill: 'bg-[#10B981]/20 text-[#34D399]',
    act3Card1:
      'bg-white/95 border border-slate-200 border-t-4 border-t-[#2563EB] shadow-lg shadow-slate-200/60',
    act3Card1Head: 'text-[#0F172A]',
    act3Card1Pct: 'text-[#2563EB]',
    act3Card1Track: 'bg-slate-100',
    act3Card1Bar: 'from-[#2563EB] to-[#38BDF8]',
    act3Card2:
      'bg-white/95 border border-slate-200 border-t-4 border-t-[#10B981] shadow-lg shadow-slate-200/60',
    act3Card2Head: 'text-[#0F172A]',
    act3Card2Foot: 'text-[#059669]',
    act3Card3:
      'bg-white/95 border border-slate-200 border-t-4 border-t-[#F97316] shadow-lg shadow-slate-200/60',
    act3Card3Head: 'text-[#0F172A]',
    act3Card3Foot: 'text-[#EA580C]',
    act3Body: 'text-slate-600',
    act4Tagline: 'text-[#2563EB]',
    act4Rule: 'via-[#2563EB]',
    act4Chip: 'bg-white border border-slate-200 shadow-sm text-slate-700',
    timelineTrack: 'bg-slate-200 h-[3px]',
    timelineFill: 'from-[#2563EB] via-[#10B981] to-[#F97316]',
  },
};

function FincoBrandMark({ palette, sizeClass = 'w-9 h-9' }) {
  return (
    <div className={`${sizeClass} rounded-xl bg-gradient-to-tr ${palette.markRim} p-[1.5px] shadow-md shrink-0`}>
      <div className={`w-full h-full rounded-[10px] ${palette.markBg} flex items-center justify-center`}>
        <svg viewBox="0 0 32 32" className="w-5 h-5" aria-hidden="true">
          <defs>
            <linearGradient id="fincoMarkGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.markStops[0]} />
              <stop offset="55%" stopColor={palette.markStops[1]} />
              <stop offset="100%" stopColor={palette.markStops[2]} />
            </linearGradient>
          </defs>
          <path
            d="M7 22 L12.5 16.5 L16.5 19.5 L24.5 10"
            fill="none"
            stroke="url(#fincoMarkGrad)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="10" r="2.2" fill={palette.markDot} />
          <path
            d="M8 10 H17 M8 14.5 H13.5"
            fill="none"
            stroke={palette.markBars}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

export default function MotionIntro({ onComplete, theme = 'light' }) {
  // Inverted contrast: dark app theme -> light studio intro; light app theme -> dark sovereign intro
  const palette = theme === 'dark' ? INTRO_PALETTES.light : INTRO_PALETTES.dark;
  const canvasRef = useRef(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    setTimeout(() => {
      onComplete?.();
    }, 550);
  }, [onComplete]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') finishIntro();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishIntro]);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) {
      onComplete?.();
      return;
    }

    const start = performance.now();
    let rafId = 0;

    function tick(now) {
      if (completedRef.current) return;
      const elapsed = Math.min(TOTAL_DURATION_MS, now - start);
      setElapsedMs(elapsed);

      if (elapsed >= TOTAL_DURATION_MS) {
        finishIntro();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishIntro, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const motes = Array.from({ length: 44 }, (_, idx) => ({
      angle: Math.random() * Math.PI * 2,
      z: 0.08 + Math.random() * 0.92,
      speed: 0.0016 + Math.random() * 0.0028,
      size: 0.9 + Math.random() * 1.5,
      color: palette.moteColors[idx % palette.moteColors.length],
    }));

    const startTime = performance.now();
    let animId = 0;

    function draw(now) {
      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      const floorY = h * 0.76;
      const spread = Math.max(w, 900);
      for (let gx = -7; gx <= 7; gx++) {
        ctx.beginPath();
        ctx.moveTo(cx + gx * 42, cy + 55);
        ctx.lineTo(cx + gx * (spread * 0.14), h + 40);
        ctx.strokeStyle = palette.gridRgba(0.045);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      for (let gy = 0; gy < 4; gy++) {
        const offset = ((t * 24 + gy * 55) % 220) / 220;
        const yPos = floorY + Math.pow(offset, 1.8) * (h - floorY + 20);
        ctx.beginPath();
        ctx.moveTo(0, yPos);
        ctx.lineTo(w, yPos);
        ctx.strokeStyle = palette.gridRgba(0.06 * offset);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const maxRadius = Math.hypot(w, h) * 0.54;
      for (const s of motes) {
        s.z += s.speed;
        if (s.z > 1) {
          s.z = 0.06;
          s.angle = Math.random() * Math.PI * 2;
        }
        const dist = Math.pow(s.z, 1.7) * maxRadius;
        const px = cx + Math.cos(s.angle) * dist;
        const py = cy + Math.sin(s.angle) * dist * 0.72;
        const alpha = Math.sin(s.z * Math.PI) * palette.moteAlphaScale;

        ctx.beginPath();
        ctx.arc(px, py, s.size * (0.5 + s.z * 0.8), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${alpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [palette]);

  const progressPct = Math.min(100, (elapsedMs / TOTAL_DURATION_MS) * 100);
  const act =
    elapsedMs < 2750 ? 1 : elapsedMs < 5550 ? 2 : elapsedMs < 8350 ? 3 : 4;

  const act1Ratio = Math.max(0, Math.min(1, elapsedMs / 1800));
  const easedAct1 = 1 - Math.pow(1 - act1Ratio, 3);

  const act2Ratio = Math.max(0, Math.min(1, (elapsedMs - 2750) / 2100));
  const easedAct2 = 1 - Math.pow(1 - act2Ratio, 3);
  const incomeCounter = Math.round(easedAct2 * 68000).toLocaleString('en-IN');
  const expenseCounter = Math.round(easedAct2 * 44200).toLocaleString('en-IN');
  const savingCounter = Math.round(easedAct2 * 23800).toLocaleString('en-IN');
  const healthScore = Math.round(easedAct2 * 84);

  const act3Ratio = Math.max(0, Math.min(1, (elapsedMs - 5550) / 2000));
  const easedAct3 = 1 - Math.pow(1 - act3Ratio, 3);

  return (
    <div
      className={`fixed inset-0 z-50 ${palette.wrapper} flex flex-col justify-between overflow-hidden select-none transition-all duration-500 ease-out ${
        exiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: palette.backdropStyle }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Top Brand Bar + Stage Indicator */}
      <div className="relative z-20 w-full max-w-6xl mx-auto px-6 sm:px-10 pt-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FincoBrandMark palette={palette} sizeClass="w-9 h-9" />
          <div className="leading-tight text-left">
            <div className={`text-base sm:text-lg font-extrabold tracking-tight ${palette.brandPrimary}`}>
              Fin
              <span className={`bg-gradient-to-r ${palette.brandAccentGrad} bg-clip-text text-transparent`}>
                co
              </span>
            </div>
            <div className={`text-[10px] tracking-wider uppercase font-semibold hidden sm:block ${palette.brandSubtitle}`}>
              An AI Finance Health Coach
            </div>
          </div>

          <div
            className={`hidden md:flex items-center gap-2.5 pl-4 ml-2 border-l ${palette.dividerBorder} text-[11px] tracking-[0.2em] uppercase ${palette.stepTrack} font-semibold`}
          >
            <span className={`${palette.stepAccent} font-bold tabular-nums`}>0{act}</span>
            <span className={palette.stepSlash}>/</span>
            <span className="tabular-nums">04</span>
            <span className={palette.stepSlash}>•</span>
            <span className={palette.stepLabel}>
              {act === 1
                ? 'Spending Tracker'
                : act === 2
                ? 'Saving & Analysis'
                : act === 3
                ? 'Goals & Loan Safety'
                : 'Finco'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={`md:hidden text-[11px] tracking-[0.18em] uppercase font-semibold ${palette.stepTrack} tabular-nums`}>
            <span className={`${palette.stepAccent} font-bold`}>0{act}</span>/04
          </span>
          <button
            type="button"
            onClick={finishIntro}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition ${palette.skipBtn}`}
          >
            Skip Intro →
          </button>
        </div>
      </div>

      {/* Main Feature-Showcase Stage */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-5 sm:px-8">
        <div className="w-full max-w-4xl flex flex-col items-center text-center">
          {/* ACT 1: SPENDING */}
          {act === 1 && (
            <div key="act-1" className="w-full max-w-2xl space-y-6">
              <div className={`rounded-3xl ${palette.cardSurface} p-5 sm:p-6 backdrop-blur-md text-left space-y-3.5`}>
                <div className={`flex items-center justify-between text-xs pb-2.5 border-b ${palette.cardDivider}`}>
                  <span className={`font-bold ${palette.cardTitle} flex items-center gap-2`}>
                    <BarChart3 className={`w-4 h-4 ${palette.act1Icon}`} />
                    Monthly Spending Breakdown
                  </span>
                  <span className={`font-bold ${palette.mlBadge}`}>
                    Auto-Sorted by ML
                  </span>
                </div>

                {palette.categories.map((item) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className={`font-semibold ${palette.cardTitle}`}>{item.name}</span>
                        <span className={`ml-2 text-[11px] ${palette.mutedText} hidden sm:inline`}>
                          ({item.tx})
                        </span>
                      </div>
                      <span className={`font-bold tabular-nums ${palette.cardTitle}`}>
                        {item.amount}{' '}
                        <span className={palette.act1Pct}>
                          • {Math.round(item.pct * easedAct1)}%
                        </span>
                      </span>
                    </div>
                    <div className={`h-2.5 rounded-full ${palette.barTrack} overflow-hidden`}>
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${item.bar}`}
                        style={{ width: `${item.pct * 2.1 * easedAct1}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="fin-curtain-text space-y-2">
                <h2 className={`text-2xl sm:text-4xl font-bold tracking-tight ${palette.headlinePrimary}`}>
                  Understand your <span className={palette.headlineHighlightA}>Spending</span> instantly.
                </h2>
                <p className={`text-sm ${palette.subText}`}>
                  Bank &amp; UPI statements automatically classified into Food, Bills, Travel, Rent &amp; more.
                </p>
              </div>
            </div>
          )}

          {/* ACT 2: SAVING & ANALYSIS */}
          {act === 2 && (
            <div key="act-2" className="w-full max-w-3xl space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 text-left">
                <div className={`sm:col-span-8 rounded-3xl ${palette.cardSurface} p-5 backdrop-blur-md space-y-4`}>
                  <div className={`text-xs font-bold ${palette.cardTitle} flex items-center gap-2`}>
                    <TrendingUp className={`w-4 h-4 ${palette.headlineHighlightB}`} />
                    Real-Time Saving &amp; Cashflow Analysis
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 tabular-nums">
                    <div className={`p-3 rounded-2xl border ${palette.incomeBox}`}>
                      <div className={`text-[10px] uppercase tracking-wider font-semibold ${palette.mutedText}`}>
                        Income
                      </div>
                      <div className={`text-base sm:text-lg font-extrabold mt-0.5 ${palette.incomeText}`}>
                        ₹{incomeCounter}
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl border ${palette.expenseBox}`}>
                      <div className={`text-[10px] uppercase tracking-wider font-semibold ${palette.mutedText}`}>
                        Spending
                      </div>
                      <div className={`text-base sm:text-lg font-extrabold mt-0.5 ${palette.expenseText}`}>
                        ₹{expenseCounter}
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl border ${palette.savedBox}`}>
                      <div className={`text-[10px] uppercase tracking-wider font-semibold ${palette.savedLabel}`}>
                        Saved / mo
                      </div>
                      <div className={`text-base sm:text-lg font-extrabold mt-0.5 ${palette.savedText}`}>
                        +₹{savingCounter}
                      </div>
                    </div>
                  </div>

                  <div className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${palette.tipBox}`}>
                    <Sparkles className={`w-4 h-4 shrink-0 ${palette.tipIcon}`} />
                    <span>
                      <strong>Health Coach Tip:</strong> Trim Fast Food &amp; Shopping by 15% to save{' '}
                      <strong className={palette.tipHighlight}>+₹3,400/mo</strong> more.
                    </span>
                  </div>
                </div>

                <div className={`sm:col-span-4 rounded-3xl p-5 backdrop-blur-md flex flex-col items-center justify-center text-center ${palette.scoreCard}`}>
                  <div className={`text-[10px] uppercase tracking-[0.2em] font-bold ${palette.scoreTag}`}>
                    AI Health Score
                  </div>
                  <div className={`text-5xl font-extrabold tabular-nums mt-2 ${palette.scoreText}`}>
                    {healthScore}
                    <span className={`text-base font-medium ${palette.scoreDenom}`}>/100</span>
                  </div>
                  <div className={`mt-2.5 px-3 py-0.5 rounded-full text-[11px] font-bold ${palette.scorePill}`}>
                    Grade A • Strong Surplus
                  </div>
                </div>
              </div>

              <div className="fin-curtain-text space-y-2">
                <h2 className={`text-2xl sm:text-4xl font-bold tracking-tight ${palette.headlinePrimary}`}>
                  Live <span className={palette.headlineHighlightA}>Analysis</span> that grows your{' '}
                  <span className={palette.headlineHighlightB}>Savings</span>.
                </h2>
                <p className={`text-sm ${palette.subText}`}>
                  Know your exact financial health score and where to cut overspending.
                </p>
              </div>
            </div>
          )}

          {/* ACT 3: GOALS, VAULTS, LOANS & AI COACH */}
          {act === 3 && (
            <div key="act-3" className="w-full max-w-4xl space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left">
                <div className={`fin-fade-up rounded-2xl p-4 space-y-2.5 ${palette.act3Card1}`}>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${palette.act3Card1Head}`}>
                      <Target className={`w-4 h-4 ${palette.act1Icon}`} />
                      Yearly &amp; Monthly Goals
                    </span>
                    <span className={`text-[10px] font-extrabold tabular-nums ${palette.act3Card1Pct}`}>
                      {Math.round(easedAct3 * 100)}%
                    </span>
                  </div>
                  <p className={`text-[11px] leading-relaxed ${palette.act3Body}`}>
                    Auto-deduct on your chosen day every month or fill like a Piggybank.
                  </p>
                  <div className={`h-2 rounded-full ${palette.act3Card1Track} overflow-hidden`}>
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${palette.act3Card1Bar}`}
                      style={{ width: `${easedAct3 * 100}%` }}
                    />
                  </div>
                </div>

                <div
                  className={`fin-fade-up rounded-2xl p-4 space-y-2.5 ${palette.act3Card2}`}
                  style={{ animationDelay: '0.12s' }}
                >
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${palette.act3Card2Head}`}>
                    <Lock className={`w-4 h-4 ${palette.act3Card2Foot}`} />
                    Vault Lock &amp; Safe Loans
                  </div>
                  <p className={`text-[11px] leading-relaxed ${palette.act3Body}`}>
                    Take all funds anytime in emergencies, lock goals until 100%, and check safe EMI limits.
                  </p>
                  <div className={`inline-flex items-center gap-1 text-[10px] font-bold ${palette.act3Card2Foot}`}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    EMI Affordability Protected
                  </div>
                </div>

                <div
                  className={`fin-fade-up rounded-2xl p-4 space-y-2.5 ${palette.act3Card3}`}
                  style={{ animationDelay: '0.24s' }}
                >
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${palette.act3Card3Head}`}>
                    <Bot className={`w-4 h-4 ${palette.act3Card3Foot}`} />
                    AI Health Coach Chat
                  </div>
                  <p className={`text-[11px] leading-relaxed ${palette.act3Body}`}>
                    Ask anything about your spending, merchants, goals, or EMI — powered by TF-IDF + Gemini.
                  </p>
                  <div className={`inline-flex items-center gap-1 text-[10px] font-bold ${palette.act3Card3Foot}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Grounded in Your Data
                  </div>
                </div>
              </div>

              <div className="fin-curtain-text space-y-2">
                <h2 className={`text-2xl sm:text-4xl font-bold tracking-tight ${palette.headlinePrimary}`}>
                  Achieve <span className={palette.headlineHighlightA}>Goals</span> &amp; borrow with{' '}
                  <span className={palette.headlineHighlightB}>Confidence</span>.
                </h2>
                <p className={`text-sm ${palette.subText}`}>
                  Every feature works together as your personal finance health coach.
                </p>
              </div>
            </div>
          )}

          {/* ACT 4: FINCO BRAND REVEAL */}
          {act === 4 && (
            <div key="act-4" className="fin-curtain-text space-y-6">
              <div className="inline-flex flex-col items-center">
                <div className="mb-4">
                  <FincoBrandMark palette={palette} sizeClass="w-16 h-16" />
                </div>
                <h1 className="text-6xl sm:text-7xl font-extrabold tracking-tight">
                  <span className={palette.brandPrimary}>Fin</span>
                  <span className={`bg-gradient-to-r ${palette.brandAccentGrad} bg-clip-text text-transparent`}>
                    co
                  </span>
                </h1>
                <p className={`mt-2 text-base sm:text-xl font-bold ${palette.act4Tagline} tracking-wide`}>
                  An AI Finance Health Coach
                </p>
                <div className={`mt-4 h-[2px] w-48 bg-gradient-to-r from-transparent ${palette.act4Rule} to-transparent`} />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
                {['Spending', 'Saving', 'Goals', 'Analysis', 'Loan Safety', 'AI Coach'].map((f) => (
                  <span key={f} className={`px-3 py-1 rounded-full ${palette.act4Chip}`}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Progress Hairline */}
      <div className={`relative z-20 w-full ${palette.timelineTrack}`}>
        <div
          className={`h-full bg-gradient-to-r ${palette.timelineFill}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
