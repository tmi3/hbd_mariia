import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { BirthdayCake } from './components/BirthdayCake';
import { BirthdayCountdown } from './components/BirthdayCountdown';
import { PersonalizeModal } from './components/PersonalizeModal';

const DEFAULT_NOTE =
  'To one of the closest people to my heart… having you in my life is one of the best gifts I’ve ever been given, and your friendship is the truest thing I know. I hope this year brings you everything you wished for tonight, and that your smile stays the brightest part of my days. Happy birthday 🤍';

const PALETTE = ['#ffd166', '#ff8fab', '#6ec6ff', '#7ee081', '#b39ddb', '#fff4e0', '#ff9f5a'];

interface Star {
  x: number;
  y: number;
  r: number;
  s: number;
  o: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  d: number;
}

interface Balloon {
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  r: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  d: number;
  c: string;
  g: number;
  r: number;
  sq?: boolean;
  h?: boolean;
  star?: boolean;
  rot?: number;
  vr?: number;
}

function readInitialName(): string {
  try {
    return decodeURIComponent(window.location.hash.slice(1)).trim();
  } catch {
    return window.location.hash.slice(1).trim();
  }
}

function readInitialNote(): string {
  const params = new URLSearchParams(window.location.search);
  const custom = params.get('note')?.trim();
  return custom || DEFAULT_NOTE;
}

export default function App() {
  const [recipientName, setRecipientName] = useState<string>(readInitialName);
  const [noteText, setNoteText] = useState<string>(readInitialNote);
  const [modalOpen, setModalOpen] = useState(false);
  const [runId, setRunId] = useState(0);

  const [msgContent, setMsgContent] = useState({ en: '', ar: '', name: '' });
  const [msgVisible, setMsgVisible] = useState(false);
  const [cakeVisible, setCakeVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [done, setDone] = useState(false);
  const [holding, setHolding] = useState(false);
  const [smokeActive, setSmokeActive] = useState<boolean[]>([false, false, false, false, false]);
  const [noteVisible, setNoteVisible] = useState(false);
  const [noteMounted, setNoteMounted] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const flameRefs = useRef<(SVGGElement | null)[]>([]);
  const recipientNameRef = useRef(recipientName);

  useEffect(() => {
    recipientNameRef.current = recipientName;
  }, [recipientName]);

  const stateRef = useRef({
    progress: 0,
    holding: false,
    active: false,
    done: false,
    last: 0,
  });

  const partsRef = useRef<Particle[]>([]);
  const starsRef = useRef<Star[]>([]);
  const meteorsRef = useRef<ShootingStar[]>([]);
  const balloonsRef = useRef<Balloon[]>([]);
  const lastSparkleRef = useRef(0);
  const sizeRef = useRef({ w: window.innerWidth, h: window.innerHeight });

  useEffect(() => {
    setIsCoarsePointer(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRecipientName(readInitialName());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const spawnBurstAt = useCallback((x: number, y: number, count = 80) => {
    const c = PALETTE[(Math.random() * PALETTE.length) | 0];
    const c2 = PALETTE[(Math.random() * PALETTE.length) | 0];
    const doubleRing = count >= 70;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count;
      const speed = doubleRing
        ? (i % 2 ? 2.1 : 3.9) + Math.random() * 0.7
        : 1.6 + Math.random() * 2.8;
      partsRef.current.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 1,
        d: doubleRing ? 0.01 + Math.random() * 0.004 : 0.018 + Math.random() * 0.008,
        c: i % 2 ? c : c2,
        g: 0.042,
        r: i % 5 === 0 ? 3.2 : 2,
        star: i % 10 === 0,
      });
    }
  }, []);

  const spawnBurst = useCallback(() => {
    const { w, h } = sizeRef.current;
    const x = w * (0.12 + Math.random() * 0.76);
    const y = h * (0.1 + Math.random() * 0.38);
    spawnBurstAt(x, y, 80);
  }, [spawnBurstAt]);

  const spawnConfetti = useCallback(() => {
    const { w, h } = sizeRef.current;
    for (let i = 0; i < 150; i++) {
      partsRef.current.push({
        x: Math.random() * w,
        y: -20 - Math.random() * h * 0.6,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1 + Math.random() * 3,
        life: 1,
        d: 0.0019,
        c: PALETTE[(Math.random() * PALETTE.length) | 0],
        g: 0.012,
        r: 4 + Math.random() * 1.5,
        sq: true,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.14,
      });
    }
  }, []);

  const spawnHeart = useCallback(() => {
    const { w, h } = sizeRef.current;
    partsRef.current.push({
      x: w * (0.1 + Math.random() * 0.8),
      y: h + 10,
      vx: (Math.random() - 0.5) * 0.6,
      vy: -1.2 - Math.random(),
      life: 1,
      d: 0.0025,
      c: '#ff8fab',
      g: 0,
      r: 10 + Math.random() * 12,
      h: true,
    });
  }, []);

  const spawnBalloon = useCallback(() => {
    if (balloonsRef.current.length >= 14) return;
    const { w, h } = sizeRef.current;
    const balloonColors = ['#ff8fab', '#ffc971', '#b39ddb', '#6ec6ff', '#7ee081'];
    balloonsRef.current.push({
      x: w * (0.08 + Math.random() * 0.84),
      y: h + 45,
      vy: 0.75 + Math.random() * 0.65,
      swayAmp: 12 + Math.random() * 18,
      swayFreq: 0.001 + Math.random() * 0.0008,
      phase: Math.random() * Math.PI * 2,
      r: 14 + Math.random() * 10,
      color: balloonColors[(Math.random() * balloonColors.length) | 0],
    });
  }, []);

  const spawnShootingStar = useCallback(() => {
    const { w, h } = sizeRef.current;
    const speed = 7 + Math.random() * 5;
    const angle = (Math.PI / 6) + (Math.random() * 0.18 - 0.09);
    meteorsRef.current.push({
      x: Math.random() * w * 0.75,
      y: Math.random() * h * 0.35,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 75 + Math.random() * 55,
      life: 1,
      d: 0.015 + Math.random() * 0.008,
    });
  }, []);

  const spawnSparkleTrail = useCallback((x: number, y: number) => {
    const now = performance.now();
    if (now - lastSparkleRef.current < 35) return;
    lastSparkleRef.current = now;
    if (partsRef.current.length > 600) return;
    const c = PALETTE[(Math.random() * PALETTE.length) | 0];
    partsRef.current.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.4 - Math.random() * 0.9,
      life: 0.9,
      d: 0.025,
      c,
      g: 0.015,
      r: 2.4 + Math.random() * 1.4,
      star: Math.random() > 0.45,
    });
  }, []);

  const triggerManualCelebration = useCallback(() => {
    spawnBurst();
    spawnBurst();
    spawnBalloon();
    spawnShootingStar();
    spawnConfetti();
  }, [spawnBurst, spawnBalloon, spawnShootingStar, spawnConfetti]);

  const setHoldState = useCallback((value: boolean) => {
    if (stateRef.current.active && !stateRef.current.done) {
      stateRef.current.holding = value;
      setHolding(value);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (modalOpen) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) {
          setHoldState(true);
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setHoldState(false);
      }
    };
    const handleBlur = () => {
      setHoldState(false);
    };
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setHoldState(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [modalOpen, setHoldState]);

  // Sequence & celebration timers
  useEffect(() => {
    let cancelled = false;
    const timeouts: number[] = [];
    const intervals: number[] = [];
    const extraRafs: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => resolve(), ms);
        timeouts.push(id);
      });

    // Reset state for this run
    stateRef.current = {
      progress: 0,
      holding: false,
      active: false,
      done: false,
      last: performance.now(),
    };
    partsRef.current = [];
    meteorsRef.current = [];
    balloonsRef.current = [];
    if (barFillRef.current) {
      barFillRef.current.style.width = '0%';
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
    flameRefs.current.forEach((f) => {
      if (f) f.style.transform = 'scale(1)';
    });

    setMsgContent({ en: '', ar: '', name: '' });
    setMsgVisible(false);
    setCakeVisible(false);
    setActive(false);
    setDone(false);
    setHolding(false);
    setSmokeActive([false, false, false, false, false]);
    setNoteMounted(false);
    setNoteVisible(false);

    const say = async (en: string, ar: string, ms: number) => {
      if (cancelled) return;
      setMsgContent({ en, ar, name: '' });
      setMsgVisible(true);
      await wait(ms);
      if (cancelled) return;
      setMsgVisible(false);
      await wait(1000);
    };

    const runIntro = async () => {
      await wait(800);
      await say('It’s your birthday', 'Today is all about you', 2800);
      await say('Make a wish', 'Close your eyes and wish with all your heart', 3000);
      if (cancelled) return;
      setCakeVisible(true);
      if (glowRef.current) {
        glowRef.current.style.opacity = '1';
      }
      await wait(1800);
      if (cancelled) return;
      stateRef.current.active = true;
      setActive(true);
    };

    runIntro();

    // Canvas & animation loop
    const bgCanvas = bgCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    const bx = bgCanvas?.getContext('2d');
    const cx = fxCanvas?.getContext('2d');

    const resize = () => {
      const d = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      sizeRef.current = { w, h };
      if (bgCanvas && bx) {
        bgCanvas.width = w * d;
        bgCanvas.height = h * d;
        bx.setTransform(d, 0, 0, d, 0, 0);
      }
      if (fxCanvas && cx) {
        fxCanvas.width = w * d;
        fxCanvas.height = h * d;
        cx.setTransform(d, 0, 0, d, 0, 0);
      }
      starsRef.current = Array.from({ length: 110 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.3,
        s: Math.random() * 2 + 0.5,
        o: Math.random() * 6,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    // Gentle periodic shooting stars across the twilight sky
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      timeouts.push(window.setTimeout(() => spawnShootingStar(), 1400));
      intervals.push(window.setInterval(() => {
        if (Math.random() > 0.25) spawnShootingStar();
      }, 4800));
    }

    const triggerFinish = async () => {
      stateRef.current.done = true;
      stateRef.current.holding = false;
      setDone(true);
      setHolding(false);
      setActive(false);
      if (glowRef.current) {
        glowRef.current.style.opacity = '0';
      }

      for (let i = 0; i < 5; i++) {
        const id = window.setTimeout(() => {
          if (cancelled) return;
          setSmokeActive((prev) => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, i * 90);
        timeouts.push(id);
      }

      await wait(700);
      if (cancelled) return;
      setMsgContent({ en: 'Happy Birthday', ar: '', name: recipientNameRef.current });
      setMsgVisible(true);

      for (let i = 0; i < 9; i++) {
        timeouts.push(
          window.setTimeout(() => {
            if (!cancelled) spawnBurst();
          }, i * 420),
        );
      }
      spawnConfetti();
      for (let i = 0; i < 4; i++) {
        timeouts.push(window.setTimeout(() => {
          if (!cancelled) spawnBalloon();
        }, i * 700));
      }
      intervals.push(window.setInterval(() => spawnBurst(), 1500));
      intervals.push(window.setInterval(() => spawnHeart(), 550));
      intervals.push(window.setInterval(() => spawnBalloon(), 2200));

      await wait(3200);
      if (cancelled) return;
      setNoteMounted(true);
      const r1 = requestAnimationFrame(() => {
        const r2 = requestAnimationFrame(() => {
          if (!cancelled) setNoteVisible(true);
        });
        extraRafs.push(r2);
      });
      extraRafs.push(r1);
    };

    let rafId = 0;
    const loop = (t: number) => {
      const st = stateRef.current;
      const dt = Math.max(0, Math.min((t - st.last) / 1000, 0.05));
      st.last = t;

      if (st.active && !st.done) {
        st.progress = Math.max(
          0,
          Math.min(1, st.progress + (st.holding ? dt / 2.4 : -dt / 3.2)),
        );
        if (barFillRef.current) {
          barFillRef.current.style.width = `${st.progress * 100}%`;
        }
        if (glowRef.current) {
          glowRef.current.style.opacity = String(1 - st.progress * 0.9);
        }
        flameRefs.current.forEach((f, i) => {
          if (!f) return;
          const k = Math.max(0, 1 - Math.max(0, st.progress * 1.15 - i * 0.03));
          const jitter = st.holding ? Math.sin(t / 55 + i) * 2.5 : 0;
          f.style.transform = `scale(${k}) translateX(${jitter}px)`;
        });
        if (st.progress >= 1) {
          triggerFinish();
        }
      }

      const { w, h } = sizeRef.current;
      if (bx) {
        bx.clearRect(0, 0, w, h);
        // Twinkling stars
        for (const s of starsRef.current) {
          bx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin((t / 1000) * s.s + s.o));
          bx.fillStyle = '#ffffff';
          bx.beginPath();
          bx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          bx.fill();
        }

        // Shooting stars
        const activeMeteors: ShootingStar[] = [];
        for (const m of meteorsRef.current) {
          m.x += m.vx;
          m.y += m.vy;
          m.life -= m.d;
          if (m.life <= 0) continue;
          activeMeteors.push(m);
          const mag = Math.hypot(m.vx, m.vy) || 1;
          const tx = m.x - (m.vx / mag) * m.len;
          const ty = m.y - (m.vy / mag) * m.len;
          const grad = bx.createLinearGradient(m.x, m.y, tx, ty);
          grad.addColorStop(0, `rgba(255, 244, 224, ${m.life})`);
          grad.addColorStop(0.35, `rgba(255, 201, 113, ${m.life * 0.55})`);
          grad.addColorStop(1, 'rgba(255, 201, 113, 0)');
          bx.globalAlpha = 1;
          bx.strokeStyle = grad;
          bx.lineWidth = 2;
          bx.beginPath();
          bx.moveTo(m.x, m.y);
          bx.lineTo(tx, ty);
          bx.stroke();

          bx.fillStyle = `rgba(255, 255, 255, ${m.life})`;
          bx.beginPath();
          bx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
          bx.fill();
        }
        meteorsRef.current = activeMeteors;

        // Floating ambient balloons
        const activeBalloons: Balloon[] = [];
        for (const b of balloonsRef.current) {
          b.y -= b.vy;
          if (b.y < -80) continue;
          activeBalloons.push(b);
          const bxPos = b.x + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp;
          bx.globalAlpha = 0.42;
          bx.strokeStyle = 'rgba(255, 244, 224, 0.45)';
          bx.lineWidth = 1;
          bx.beginPath();
          bx.moveTo(bxPos, b.y + b.r * 1.15);
          bx.quadraticCurveTo(bxPos + 6, b.y + b.r * 1.8, bxPos - 2, b.y + b.r * 2.5);
          bx.stroke();

          bx.globalAlpha = 0.5;
          bx.fillStyle = b.color;
          bx.beginPath();
          bx.ellipse(bxPos, b.y, b.r * 0.85, b.r * 1.12, 0, 0, Math.PI * 2);
          bx.fill();

          bx.globalAlpha = 0.4;
          bx.fillStyle = '#ffffff';
          bx.beginPath();
          bx.ellipse(bxPos - b.r * 0.28, b.y - b.r * 0.35, b.r * 0.16, b.r * 0.32, -0.35, 0, Math.PI * 2);
          bx.fill();
        }
        balloonsRef.current = activeBalloons;
        bx.globalAlpha = 1;
      }

      if (cx) {
        cx.globalCompositeOperation = 'destination-out';
        cx.fillStyle = 'rgba(0,0,0,0.2)';
        cx.fillRect(0, 0, w, h);
        cx.globalCompositeOperation = 'lighter';

        const activeParts: Particle[] = [];
        for (const p of partsRef.current) {
          if (p.life <= 0) continue;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.g;
          p.vx *= 0.992;
          p.life -= p.d;
          if (p.life <= 0) continue;
          activeParts.push(p);

          cx.globalAlpha = Math.max(0, Math.min(1, p.life));
          cx.fillStyle = p.c;
          if (p.h) {
            cx.font = `${p.r}px serif`;
            cx.fillText('♥', p.x, p.y);
          } else if (p.star) {
            cx.save();
            cx.translate(p.x, p.y);
            cx.beginPath();
            const outer = p.r * 1.5;
            const inner = p.r * 0.5;
            for (let k = 0; k < 8; k++) {
              const rad = (Math.PI * k) / 4;
              const dist = k % 2 === 0 ? outer : inner;
              const px = Math.cos(rad) * dist;
              const py = Math.sin(rad) * dist;
              if (k === 0) cx.moveTo(px, py);
              else cx.lineTo(px, py);
            }
            cx.closePath();
            cx.fill();
            cx.restore();
          } else if (p.sq) {
            p.rot = (p.rot || 0) + (p.vr || 0);
            cx.save();
            cx.translate(p.x, p.y);
            cx.rotate(p.rot);
            cx.fillRect(-p.r * 0.8, -p.r * 0.5, p.r * 1.6, p.r);
            cx.restore();
          } else {
            cx.beginPath();
            cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            cx.fill();
          }
        }
        partsRef.current = activeParts;
        cx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      extraRafs.forEach((id) => cancelAnimationFrame(id));
      window.removeEventListener('resize', resize);
      timeouts.forEach((id) => clearTimeout(id));
      intervals.forEach((id) => clearInterval(id));
    };
  }, [runId, spawnBurst, spawnConfetti, spawnHeart, spawnBalloon, spawnShootingStar]);

  // Keep recipient name updated if changed after finish
  useEffect(() => {
    if (done) {
      setMsgContent((prev) => ({ ...prev, name: recipientName }));
    }
  }, [done, recipientName]);

  const handleApplyPersonalization = (name: string, note: string) => {
    setRecipientName(name);
    setNoteText(note);
    const url = new URL(window.location.href);
    url.search = '';
    if (note !== DEFAULT_NOTE) {
      url.searchParams.set('note', note);
    }
    url.hash = name ? `#${encodeURIComponent(name)}` : '';
    window.history.replaceState(null, '', url.toString());
    setModalOpen(false);
    setRunId((id) => id + 1);
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, [role="dialog"]')) return;
    spawnBurstAt(e.clientX, e.clientY, 26);
  };

  return (
    <div
      className="relative min-h-full w-full overflow-x-hidden"
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse') {
          spawnSparkleTrail(e.clientX, e.clientY);
        }
      }}
      onClick={handleStageClick}
    >
      {/* Atmospheric drifting aurora */}
      <div className="bg-aurora pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
      <canvas
        ref={bgCanvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />
      <canvas
        ref={fxCanvasRef}
        className="pointer-events-none fixed inset-0 z-[3] h-full w-full"
        aria-hidden="true"
      />

      {/* Quiet utility actions */}
      <div className="fixed right-4 top-4 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={triggerManualCelebration}
          aria-label="Launch fireworks and balloons"
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-[#ffc971] backdrop-blur-sm transition-colors hover:border-[#ffc971]/40 hover:bg-[#ffc971]/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Celebrate</span>
        </button>
        {(active || done) && (
          <button
            type="button"
            onClick={() => setRunId((id) => id + 1)}
            aria-label="Replay birthday celebration"
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-[#c4b5e6] backdrop-blur-sm transition-colors hover:border-[#ffc971]/40 hover:text-[#fff4e0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label="Personalize name and message"
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-[#c4b5e6] backdrop-blur-sm transition-colors hover:border-[#ffc971]/40 hover:text-[#fff4e0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Personalize</span>
        </button>
      </div>

      {/* Main Celebration Stage */}
      <main
        id="app"
        className="relative z-[2] flex min-h-screen flex-col items-center justify-center gap-2.5 px-4 py-16 text-center"
      >
        <div
          className={`flex min-h-[130px] flex-col items-center justify-center px-[18px] transition-all duration-1000 ${
            msgVisible
              ? 'translate-y-0 scale-100 opacity-100'
              : 'translate-y-[14px] scale-[0.98] opacity-0'
          }`}
        >
          <h1 className="font-script birthday-gradient-text text-[clamp(40px,11vw,74px)] leading-[1.1] text-balance">
            {msgContent.en}
          </h1>
          {msgContent.ar && (
            <p className="mt-1.5 text-[clamp(15px,4vw,20px)] font-light tracking-[0.04em] text-[#fff4e0]/90">
              {msgContent.ar}
            </p>
          )}
          {msgContent.name && (
            <p className="mt-1.5 text-[clamp(14px,3.6vw,20px)] font-light uppercase tracking-[0.35em] text-[#c4b5e6]">
              {msgContent.name}
            </p>
          )}
        </div>

        <BirthdayCake
          visible={cakeVisible}
          blowing={holding}
          active={active}
          done={done}
          glowRef={glowRef}
          smokeActive={smokeActive}
          flameRefs={flameRefs}
        />

        {/* Blow progress bar */}
        <div
          className={`h-[3px] w-[150px] overflow-hidden rounded-[2px] bg-white/12 transition-opacity duration-500 ${
            active && !done ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={!active || done}
        >
          <div
            ref={barFillRef}
            className="block h-full w-0 bg-gradient-to-r from-[#ffc971] to-[#ff8fab]"
          />
        </div>

        {/* Instruction hint */}
        {active && !done && (
          <p className="hint-pulse px-4 text-sm leading-[1.7] tracking-[0.03em] text-[#c4b5e6] transition-opacity duration-1000">
            {isCoarsePointer
              ? 'Press and hold the button to blow out the candles'
              : 'Hold SPACE or press & hold below to blow out the candles'}
          </p>
        )}

        {/* Tactile Hold to Blow button (available on both touch and desktop) */}
        {active && !done && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setHoldState(true);
            }}
            onPointerUp={() => setHoldState(false)}
            onPointerLeave={() => setHoldState(false)}
            onPointerCancel={() => setHoldState(false)}
            onKeyDown={(e) => {
              if (e.code === 'Enter') {
                e.preventDefault();
                setHoldState(true);
              }
            }}
            onKeyUp={(e) => {
              if (e.code === 'Enter') {
                setHoldState(false);
              }
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={`min-h-[44px] cursor-pointer whitespace-nowrap rounded-[30px] border border-[#ffc971] px-[30px] py-[13px] text-[15px] text-[#ffc971] transition-colors [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc971] ${
              holding ? 'bg-[#ffc971]/25' : 'bg-[#ffc971]/12 hover:bg-[#ffc971]/20'
            }`}
          >
            Hold to blow
          </button>
        )}

        {/* Heartfelt Note Card */}
        {noteMounted && (
          <div
            className={`note-shimmer max-w-[min(88vw,480px)] rounded-[20px] border border-[#ffc971]/25 bg-white/[0.07] px-[22px] py-4 text-[clamp(15px,3.9vw,18px)] font-light leading-[1.8] text-[#fff4e0] backdrop-blur-[8px] transition-opacity duration-[1600ms] ${
              noteVisible ? 'note-float opacity-100' : 'opacity-0'
            }`}
          >
            {noteText}
          </div>
        )}

        {/* Save-the-date countdown keepsake */}
        <BirthdayCountdown recipientName={recipientName} />
      </main>

      <PersonalizeModal
        open={modalOpen}
        initialName={recipientName}
        initialNote={noteText}
        defaultNote={DEFAULT_NOTE}
        onClose={() => setModalOpen(false)}
        onApply={handleApplyPersonalization}
      />
    </div>
  );
}
