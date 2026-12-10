"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useSpell } from "@/components/SpellProvider";
import { track } from "@/lib/analytics";
import { DICTS } from "@/lib/i18n";
import { matches, NAME, type Element, type Point } from "@/lib/spellbook";
import { areaAround, catFlood, INK, projectile, puff, spell, type Effect, type Vec } from "@/lib/spells";

/*
 * La capa de los hechizos (ver SpellProvider): un canvas transparente a pantalla
 * completa encima de la home. Dos modos:
 *  - Suelto: solo pinta los hechizos de las marcas de abajo, de la varita a la obra
 *    que flota; no recoge el puntero, la página se sigue usando.
 *  - Minijuego (`active`): recoge el trazo, enseña la letra guía y la X, bloquea el
 *    scroll y lee cada letra. Cada letra acertada lanza su hechizo contra la obra que
 *    flota, igual que su marca; al completar el nombre, la lluvia de cruces.
 * El mago es el de la home: la varita sale de su SVG y las poses van en su
 * envoltorio (`wizardRef`). Todo lo que se mueve va en un único bucle de
 * requestAnimationFrame mientras la capa está montada.
 */

/** Pausa tras el último trazo antes de leer la letra: deja dibujar la barra de la "t" o el punto de la "i". */
const READ_DELAY = 650;
const MAX_DPR = 2;
/**
 * Resolución adaptativa. Lo caro del canvas no es el JavaScript sino volcar una capa
 * a pantalla completa en cada fotograma, y eso crece con los píxeles. Si mientras se
 * pinta los fotogramas tardan bastante más que en reposo, la densidad baja un escalón
 * (2, 1.5, 1). Se guarda para toda la visita: la capa se retira y se vuelve a montar.
 */
const DPR_STEPS = [2, 1.5, 1];
let dprCap = MAX_DPR;
/** Fallos seguidos en la misma letra tras los que vale cualquier trazo que no sea un toque. */
const MERCY_AFTER = 2;
/** Grosor del trazo de las letras: el de un rotulador, a juego con la tinta de los dibujos. */
const INK_WIDTH = 7;

export default function SpellLayer({ pendingRef }: { pendingRef: React.RefObject<Element | null> }) {
  const { lang, active, step, status, setStep, setStatus, setMessage, strike, stop, wizardRef, targetRef, castRef } = useSpell();
  const t = DICTS[lang];
  const onClose = stop;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Estado del bucle: refs, para no re-renderizar React en cada trazo.
  const strokes = useRef<Point[]>([]);
  const fading = useRef<{ points: Point[]; life: number; shake: boolean }[]>([]);
  const effects = useRef<Effect[]>([]);
  /*
   * Efectos nuevos: entran en el siguiente fotograma. No se meten directamente en
   * `effects` porque el proyectil lanza su hechizo desde dentro de `update`, que
   * corre mientras el bucle filtra esa lista, y `filter` no ve lo añadido a mitad:
   * el hechizo se perdía y solo se veía el rayo (que sale de un setTimeout).
   */
  const queued = useRef<Effect[]>([]);
  const add = useCallback((e: Effect) => queued.current.push(e), []);
  const strokeId = useRef(0);
  const drawing = useRef(false);
  const readTimer = useRef<number | null>(null);
  const stepRef = useRef(0);
  const statusRef = useRef(status);
  const misses = useRef(0);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  /** Punta de la varita en coordenadas de pantalla (el SVG del mago se encuadra con márgenes). */
  const wandTip = useCallback((): Vec => {
    const svg = wizardRef.current?.querySelector("svg");
    if (!svg) return { x: window.innerWidth * 0.7, y: window.innerHeight * 0.75 };
    const r = svg.getBoundingClientRect();
    const scale = Math.min(r.width / 240, r.height / 290);
    return { x: r.left + (r.width - 240 * scale) / 2 + 8 * scale, y: r.top + (r.height - 290 * scale) / 2 + 180 * scale };
  }, [wizardRef]);

  /**
   * Lanza un hechizo contra la obra que flota: de la varita a su centro, y el hechizo
   * llena toda la obra (no solo un punto). Lo usan los botones y el minijuego: dibujar
   * una letra bien hace lo mismo que pulsar su marca.
   */
  const castAtWork = useCallback(
    (element: Element) => {
      const box = targetRef.current?.getBoundingClientRect();
      const area = box ? { x: box.left, y: box.top, w: box.width, h: box.height } : areaAround({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
      const at = { x: area.x + area.w / 2, y: area.y + area.h / 2 };
      strike("wizard-cast", 750);
      const hit = () => add(spell(element, area, window.innerHeight));
      // El rayo cae del cielo; lo demás sale de la varita.
      if (element === "lightning") window.setTimeout(hit, 180);
      else add(projectile(wandTip(), at, hit));
    },
    [add, strike, targetRef, wandTip],
  );

  /** Lee lo dibujado y lanza el hechizo o el humo. */
  const read = useCallback(() => {
    readTimer.current = null;
    const points = strokes.current;
    strokes.current = [];
    if (points.length < 2) return;
    const box = points.reduce(
      (b, p) => ({ minX: Math.min(b.minX, p.x), maxX: Math.max(b.maxX, p.x), minY: Math.min(b.minY, p.y), maxY: Math.max(b.maxY, p.y) }),
      { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
    );
    const at = { x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 };
    const current = stepRef.current;
    const { letter, element } = NAME[current];

    // Red de seguridad: tras MERCY_AFTER fallos en la misma letra, vale cualquier
    // trazo con algo de tamaño (un toque suelto no).
    const size = Math.max(box.maxX - box.minX, box.maxY - box.minY);
    const mercy = misses.current >= MERCY_AFTER && size > 30;
    if (!mercy && !matches(points, letter).ok) {
      misses.current += 1;
      fading.current.push({ points, life: 1, shake: true });
      add(puff(at));
      strike("wizard-shake", 600);
      setMessage(t.notThat(letter));
      track("minigame_missed", { letter, position: current + 1 });
      return;
    }

    misses.current = 0;
    fading.current.push({ points, life: 1, shake: false });
    setStatus("casting");
    setMessage(t.elements[element]);
    // Como pulsar su marca: el hechizo cae sobre la obra que flota, a la vista.
    castAtWork(element);

    const last = current === NAME.length - 1;
    window.setTimeout(
      () => {
        setStep(current + 1);
        if (last) {
          setStatus("done");
          track("minigame_completed");
          // El premio: la pantalla se llena de gatos pegados al cristal, hacen pluf y
          // vuelve la web de siempre (se cierra el minijuego).
          if (matchMedia("(prefers-reduced-motion: reduce)").matches) window.setTimeout(onClose, 1800);
          else add(catFlood(window.innerWidth, window.innerHeight, onClose));
        } else {
          setStatus("drawing");
          setMessage(t.drawLetter(NAME[current + 1].letter));
        }
      },
      last ? 2200 : 1500,
    );
  }, [add, castAtWork, onClose, setMessage, setStatus, setStep, strike, t]);

  // Canvas a pantalla completa con su densidad de píxeles, y el bucle de dibujo.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    /** El último fotograma dejó el canvas vacío. */
    let blank = false;
    // Duración media del fotograma en reposo (la del dispositivo: 60, 120, o 30 Hz en
    // ahorro de energía) y pintando; y cuántos fotogramas pintados desde el último ajuste.
    let idleMs = 1000 / 60;
    let drawMs = 1000 / 60;
    let drawn = 0;
    const resize = () => {
      blank = false;
      drawn = 0;
      drawMs = idleMs;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // El trazo lleva debajo un borde de papel, como los hechizos: sin él, la tinta se
    // pierde sobre una foto oscura (en el minijuego se dibuja encima de la obra).
    const ink = (points: Point[], dx = 0) => {
      trace(points, dx, "#EAE9E7", INK_WIDTH + 6);
      trace(points, dx, INK, INK_WIDTH);
    };
    const trace = (points: Point[], dx: number, color: string, width: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      points.forEach((p, i) => {
        const prev = points[i - 1];
        if (!prev || prev.stroke !== p.stroke) {
          ctx.moveTo(p.x + dx, p.y);
          ctx.lineTo(p.x + dx + 0.01, p.y); // un toque suelto (el punto de la "i") también se ve
        } else {
          ctx.lineTo(p.x + dx, p.y);
        }
      });
      ctx.stroke();
    };

    const frame = (now: number) => {
      const gap = now - last;
      const dt = Math.min(gap / 1000, 1 / 20);
      last = now;
      effects.current = [...effects.current.filter((e) => e.update(dt)), ...queued.current.splice(0)];
      fading.current = fading.current.filter((f) => (f.life -= dt * 2.2) > 0);
      // Sin nada que pintar (esperando la siguiente letra, o la cola de 4 s antes de
      // retirarse) el canvas ya está limpio: no se borra ni se vuelve a componer.
      const empty = !effects.current.length && !fading.current.length && !strokes.current.length;
      // Un hueco largo es la pestaña en segundo plano, no lentitud: no cuenta.
      if (gap < 100) {
        if (blank) idleMs += (gap - idleMs) * 0.1;
        else {
          drawMs += (gap - drawMs) * 0.1;
          drawn += 1;
        }
      }
      if (drawn > 30 && drawMs > Math.max(20, idleMs * 1.3)) {
        const lower = DPR_STEPS.find((d) => d < Math.min(window.devicePixelRatio || 1, dprCap));
        if (lower) {
          dprCap = lower;
          resize();
        } else drawn = 0;
      }
      if (empty && blank) {
        raf = requestAnimationFrame(frame);
        return;
      }
      blank = empty;
      const shake = Math.max(0, ...effects.current.map((e) => e.shake ?? 0));

      ctx.save();
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      // En píxeles enteros: así lo que se vuelca ya pintado (la capa de gatos) no se remuestrea.
      if (shake > 0) ctx.translate(Math.round((Math.random() - 0.5) * shake), Math.round((Math.random() - 0.5) * shake));
      fading.current.forEach((f) => {
        ctx.globalAlpha = f.life;
        ink(f.points, f.shake ? Math.sin(f.life * 40) * 8 * f.life : 0);
      });
      ctx.globalAlpha = 1;
      ink(strokes.current);
      effects.current.forEach((e) => e.draw(ctx));
      ctx.restore();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Hechizo suelto: se registra en el proveedor y lanza el que estuviera esperando a
  // que la capa se montara.
  useEffect(() => {
    castRef.current = castAtWork;
    if (pendingRef.current) {
      castAtWork(pendingRef.current);
      pendingRef.current = null;
    }
    return () => {
      castRef.current = null;
    };
  }, [castAtWork, castRef, pendingRef]);

  // Teclado, scroll del fondo y foco: solo en el minijuego.
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      if (readTimer.current) window.clearTimeout(readTimer.current);
      misses.current = 0;
      strokes.current = [];
    };
  }, [active, onClose]);

  const point = (e: React.PointerEvent | PointerEvent): Point => ({ x: e.clientX, y: e.clientY, stroke: strokeId.current });

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active || statusRef.current !== "drawing") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (readTimer.current) window.clearTimeout(readTimer.current);
    drawing.current = true;
    strokeId.current += 1;
    strokes.current.push(point(e));
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    // Los eventos agrupados dan un trazo suave aunque el navegador junte movimientos.
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    events.forEach((ev) => strokes.current.push(point(ev)));
  };
  const onPointerUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    readTimer.current = window.setTimeout(read, READ_DELAY);
  };

  const current = NAME[Math.min(step, NAME.length - 1)];

  return createPortal(
    // El contenedor no recoge el puntero: solo el canvas (mientras se dibuja) y la X.
    <div className="pointer-events-none fixed inset-0 z-40 select-none">
      {/* La letra que toca, enorme en el centro, como un surco para calcarla: un
          contorno discontinuo bien visible que avanza despacio, sobre un borde de papel. */}
      {active && status !== "done" && (
        <svg key={step} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full animate-fade-in overflow-visible">
          {/* Debajo, el mismo contorno en papel y más grueso: el surco se ve también
              sobre una foto oscura, como los trazos de los hechizos. */}
          <text
            x="50%"
            y="50%"
            dominantBaseline="central"
            textAnchor="middle"
            className="hand-display"
            style={{ fontSize: "min(56vw, 52vh)" }}
            fill="rgba(255, 255, 255, 0.18)"
            stroke="#EAE9E7"
            strokeOpacity={0.85}
            strokeWidth={8}
            strokeLinejoin="round"
          >
            {current.letter}
          </text>
          <text
            x="50%"
            y="50%"
            dominantBaseline="central"
            textAnchor="middle"
            className="hand-display spell-groove"
            style={{ fontSize: "min(56vw, 52vh)" }}
            fill="none"
            stroke="rgba(20, 18, 20, 0.7)"
            strokeWidth={3}
            strokeDasharray="14 10"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {current.letter}
          </text>
        </svg>
      )}

      {/* Al terminar deja de recoger el puntero: así se puede pulsar "otra vez" o "cerrar" en el lema. */}
      <canvas
        ref={canvasRef}
        aria-label={t.spellIntro}
        className={`absolute inset-0 h-full w-full touch-none ${active && status !== "done" ? "pointer-events-auto cursor-crosshair" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      {/* Mientras llegan los gatos (al terminar) la X sobra: el juego se cierra solo. */}
      {active && status !== "done" && (
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.close}
          // En rojo (la única excepción de color de la interfaz, pedida expresamente): se ve al momento.
          // Bajo la barra de arriba, para no pisar el idioma ni "Madrid, ES".
          className="pointer-events-auto absolute right-[max(0.5rem,env(safe-area-inset-right))] top-[calc(env(safe-area-inset-top)+4.25rem)] p-2 text-alert transition-transform duration-300 hover:rotate-90 md:right-8 md:top-20"
        >
          <svg viewBox="0 0 24 24" className="h-9 w-9 overflow-visible" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round">
            <path d="M4.5 5.5 C9 10 14 15 19.5 18.5 M18.5 4.5 C14 9.5 9.5 14 5 19.5" />
          </svg>
        </button>
      )}
    </div>,
    document.body,
  );
}
