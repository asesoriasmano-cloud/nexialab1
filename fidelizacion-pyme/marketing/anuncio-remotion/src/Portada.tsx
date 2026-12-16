import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const PORTADA_FPS = 30;
export const PORTADA_DURATION = 3.2 * PORTADA_FPS; // 96 cuadros

const C = {
  ground: "#fbf8f1",
  ink: "#10282a",
  teal: "#0f766e",
  tealSoft: "#d9efec",
  amber: "#f6c945",
  amberInk: "#4a3300",
};
const FONT = "Inter, sans-serif";

export type Variante = "A" | "B" | "C" | "D" | "E" | "F";
export type PortadaProps = { variante: Variante };

type Tema = {
  bg: string; // fondo
  fg: string; // texto principal
  hi: string; // color del resalte (2.ª línea)
  hiFg: string; // texto sobre el resalte
  kicker: string;
  l1: string;
  l2: string;
  sub: string;
  size: number;
  l2Size?: number;
};

/** Seis ideas de portada, todas con la paleta del anuncio (tinta, verde azulado, crema, ámbar). */
export const TEMAS: Record<Variante, Tema> = {
  // La idea original: «¿Eres fiel… o infiel?»
  A: { bg: C.ink, fg: C.ground, hi: C.amber, hiFg: C.amberInk, kicker: "SEAMOS HONESTOS", l1: "¿ERES FIEL…", l2: "O INFIEL?", sub: "Tu local favorito lo está mirando.", size: 190 },
  // Más directa: «¿Eres infiel?»
  B: { bg: C.teal, fg: "#ffffff", hi: C.amber, hiFg: C.amberInk, kicker: "A VER, CONFIESA", l1: "¿ERES", l2: "INFIEL?", sub: "Tranquilo: con un sello se te perdona.", size: 230 },
  // Picardía con premio
  C: { bg: C.amber, fg: C.ink, hi: C.ink, hiFg: C.amber, kicker: "NUEVA FILOSOFÍA", l1: "NO ES INFIDELIDAD", l2: "SI EL PREMIO VALE LA PENA", sub: "Soy Fiel", size: 112, l2Size: 84 },
  // Dolor real: la billetera
  D: { bg: C.ground, fg: C.ink, hi: C.teal, hiFg: "#ffffff", kicker: "SÉ HONESTO", l1: "¿CUÁNTAS TARJETAS", l2: "SIN COMPLETAR?", sub: "Infiel serial, ¿o solo olvidadizo?", size: 118, l2Size: 118 },
  // Frase de marca
  E: { bg: C.teal, fg: "#ffffff", hi: C.ground, hiFg: C.teal, kicker: "SOY FIEL", l1: "FIEL HASTA", l2: "EL ÚLTIMO SELLO", sub: "¿Y tú?", size: 160, l2Size: 130 },
  // Drama del local
  F: { bg: C.ink, fg: C.ground, hi: C.teal, hiFg: "#ffffff", kicker: "ÚLTIMA HORA", l1: "TU CAFÉ SE SIENTE", l2: "TRAICIONADO", sub: "Te vimos entrar al de la esquina.", size: 108, l2Size: 118 },
};

export const Portada: React.FC<PortadaProps> = ({ variante }) => {
  const t = TEMAS[variante];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const k = spring({ frame, fps, config: { damping: 200 } });
  const a = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 140 } });
  // La segunda línea llega con una pausa de suspenso y un golpe.
  const b = spring({ frame: frame - 38, fps, config: { damping: 10, stiffness: 170 } });
  const sub = spring({ frame: frame - 60, fps, config: { damping: 200 } });
  // Sacudida corta al aparecer la segunda línea.
  const shake = frame >= 38 && frame < 50 ? Math.sin(frame * 2.7) * (50 - frame) * 0.9 : 0;
  // Fundido final para el corte hacia el anuncio.
  const out = interpolate(frame, [PORTADA_DURATION - 6, PORTADA_DURATION], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ background: t.bg, fontFamily: FONT, color: t.fg, opacity: out }}>
      <Cuerpo t={t} k={k} a={a} b={b} sub={sub} shake={shake} />
    </AbsoluteFill>
  );
};

/** Contenido de la portada; también se usa para la imagen fija (con todo ya visible). */
export const Cuerpo: React.FC<{ t: Tema; k: number; a: number; b: number; sub: number; shake: number }> = ({ t, k, a, b, sub, shake }) => (
  <AbsoluteFill>
    {/* Resplandor suave detrás del texto */}
    <div style={{ position: "absolute", left: -300, top: 400, width: 1680, height: 1200, background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.10), rgba(255,255,255,0) 62%)" }} />

    <div style={{ position: "absolute", left: 80, right: 80, top: 330, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
      <span style={{ display: "inline-block", fontWeight: 800, fontSize: 38, letterSpacing: "0.28em", padding: "14px 30px", borderRadius: 999, border: `3px solid ${t.fg}`, opacity: 0.9 }}>{t.kicker}</span>
    </div>

    <div style={{ position: "absolute", left: 60, right: 60, top: 560, textAlign: "center", transform: `translateX(${shake}px)` }}>
      <div style={{ fontWeight: 900, fontSize: t.size, lineHeight: 0.98, letterSpacing: "-0.045em", opacity: a, transform: `translateY(${(1 - a) * 90}px) scale(${0.9 + 0.1 * a})` }}>{t.l1}</div>
      <div style={{ marginTop: 28, display: "inline-block", background: t.hi, color: t.hiFg, borderRadius: 36, padding: "10px 46px 18px", fontWeight: 900, fontSize: t.l2Size ?? t.size, lineHeight: 1.02, letterSpacing: "-0.045em", opacity: b, transform: `scale(${0.6 + 0.4 * b}) rotate(${(1 - b) * -5 - 1.5}deg)` }}>{t.l2}</div>
    </div>

    <div style={{ position: "absolute", left: 100, right: 100, top: 1290, textAlign: "center", fontWeight: 600, fontSize: 52, lineHeight: 1.25, opacity: sub, transform: `translateY(${(1 - sub) * 24}px)` }}>{t.sub}</div>

    {/* Marca */}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", opacity: k, fontWeight: 800, fontSize: 46, letterSpacing: "-0.02em" }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 16 }}>
        <span style={{ width: 54, height: 54, borderRadius: 16, background: t.hi, color: t.hiFg, display: "inline-grid", placeItems: "center" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
        </span>
        Soy Fiel
      </span>
    </div>
  </AbsoluteFill>
);

/** Imagen fija: todo visible, sin animación (para portada/miniatura). */
export const PortadaFija: React.FC<PortadaProps> = ({ variante }) => (
  <AbsoluteFill style={{ background: TEMAS[variante].bg, fontFamily: FONT, color: TEMAS[variante].fg }}>
    <Cuerpo t={TEMAS[variante]} k={1} a={1} b={1} sub={1} shake={0} />
  </AbsoluteFill>
);
