import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const FPS = 30;
export const DURATION = 23 * FPS;
export type AnuncioProps = { url: string };

const C = {
  ground: "#fbf8f1",
  ink: "#10282a",
  muted: "#55696a",
  teal: "#0f766e",
  tealSoft: "#d9efec",
  amber: "#f6c945",
  amberInk: "#4a3300",
  line: "#e6dfd0",
};
const FONT = "Inter, sans-serif";
const s = (sec: number) => Math.round(sec * FPS);

/** Reloj de escena: acelera las animaciones para que cada escena dure lo que dura su frase. */
const ClockCtx = createContext(1);
function useF() {
  return useCurrentFrame() * useContext(ClockCtx);
}
const Clock: React.FC<{ speed: number; children: React.ReactNode }> = ({ speed, children }) => (
  <ClockCtx.Provider value={speed}>{children}</ClockCtx.Provider>
);

/** Entrada: sube y aparece. `at` en segundos locales a la escena. */
function useIn(at: number, dist = 40) {
  const frame = useF();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - s(at), fps, config: { damping: 200 } });
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
}
function usePop(at: number, damping = 12) {
  const frame = useF();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - s(at), fps, config: { damping } });
}
/** Salida de la escena: se desvanece en los últimos 0.35 s. */
function useOut(total: number) {
  const frame = useF();
  return interpolate(frame, [s(total) - 10, s(total)], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

const Scene: React.FC<{ total: number; children: React.ReactNode }> = ({ total, children }) => (
  <AbsoluteFill style={{ opacity: useOut(total), fontFamily: FONT, color: C.ink }}>
    <div
      style={{
        position: "absolute",
        left: -200,
        top: -300,
        width: 1480,
        height: 1100,
        background:
          "radial-gradient(ellipse at 50% 30%, rgba(15,118,110,0.22), rgba(15,118,110,0) 65%)",
      }}
    />
    {children}
  </AbsoluteFill>
);

const Cap: React.FC<{ h: React.ReactNode; p?: string; top?: number }> = ({ h, p, top = 250 }) => {
  const a = useIn(0.15);
  const b = useIn(0.5);
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top, textAlign: "center" }}>
      <div
        style={{
          ...a,
          fontWeight: 800,
          fontSize: 86,
          lineHeight: 1.06,
          letterSpacing: "-0.035em",
        }}
      >
        {h}
      </div>
      {p && (
        <div
          style={{ ...b, marginTop: 26, fontSize: 40, lineHeight: 1.3, color: C.muted, fontWeight: 500 }}
        >
          {p}
        </div>
      )}
    </div>
  );
};
const Teal: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ color: C.teal }}>{children}</span>
);

const Check: React.FC<{ size?: number; color?: string; sw?: number }> = ({
  size = 46,
  color = "#fff",
  sw = 3.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const Phone: React.FC<{ at: number; children: React.ReactNode; rotate?: number }> = ({ at, children, rotate = 0 }) => {
  const p = usePop(at, 200);
  return (
    <div
      style={{
        position: "absolute",
        left: 260,
        top: 640,
        width: 560,
        height: 1010,
        borderRadius: 84,
        background: C.ink,
        padding: 14,
        boxShadow: "0 60px 120px -30px rgba(16,40,42,0.55)",
        opacity: p,
        transform: `translateY(${(1 - p) * 200}px) rotate(${(1 - p) * rotate}deg)`,
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 72, overflow: "hidden", background: C.ground }}>
        <div style={{ position: "absolute", top: 18, left: "50%", width: 150, height: 40, marginLeft: -75, borderRadius: 30, background: C.ink, zIndex: 5 }} />
        {children}
      </div>
    </div>
  );
};

const CardHead: React.FC<{ dy?: number }> = ({ dy = 0 }) => (
  <div style={{ background: C.teal, color: "#fff", padding: "96px 44px 56px", borderRadius: "0 0 60px 60px", transform: `translateY(${dy}px)` }}>
    <div style={{ fontSize: 28, opacity: 0.92 }}>Hola, Camila</div>
    <div style={{ fontSize: 54, fontWeight: 800, letterSpacing: "-0.03em", margin: "6px 0 2px" }}>Café Peñuelas</div>
    <div style={{ fontSize: 28, opacity: 0.92 }}>Club Peñuelas</div>
  </div>
);

const Stamp: React.FC<{ n: number; fill: number }> = ({ n, fill }) => (
  <div style={{ position: "relative", aspectRatio: "1", borderRadius: "50%", border: "5px dashed #b9c2bf", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 30, color: "#aab5b2" }}>
    {n}
    <div style={{ position: "absolute", inset: -5, borderRadius: "50%", background: C.teal, display: "grid", placeItems: "center", opacity: Math.min(1, fill), transform: `scale(${0.2 + 0.8 * fill})` }}>
      <Check />
    </div>
  </div>
);

const Pill: React.FC<{ text: string; at: number; style: React.CSSProperties; from: number; hideAt?: number }> = ({ text, at, style, from, hideAt }) => {
  const frame = useF();
  const p = usePop(at, 14);
  const hide = hideAt ? interpolate(frame, [s(hideAt), s(hideAt) + 9], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return (
    <div
      style={{
        position: "absolute",
        padding: "18px 34px",
        borderRadius: 999,
        background: "#fff",
        border: `2px solid ${C.line}`,
        fontWeight: 700,
        fontSize: 32,
        boxShadow: "0 18px 40px -18px rgba(16,40,42,0.35)",
        display: "flex",
        gap: 12,
        alignItems: "center",
        opacity: p * hide,
        transform: `translateX(${(1 - p) * from}px)`,
        ...style,
      }}
    >
      <span style={{ color: C.teal, display: "flex" }}>
        <Check size={32} color={C.teal} sw={2.6} />
      </span>
      {text}
    </div>
  );
};

/* ---------- Escena 1: gancho ---------- */
const Scene1: React.FC = () => {
  const frame = useF();
  const a = useIn(0.2);
  const b = useIn(0.9);
  const card = usePop(0.6, 12);
  const shake = frame > s(2.3) && frame < s(2.3) + 22 ? Math.sin(frame * 1.6) * 8 : 0;
  return (
    <Scene total={3.8}>
      <div style={{ position: "absolute", left: 110, right: 110, top: 280, textAlign: "center", fontWeight: 800, fontSize: 86, lineHeight: 1.06, letterSpacing: "-0.035em" }}>
        <div style={a}>¿Tus clientes vienen una vez…</div>
        <div style={{ ...b, color: C.teal }}>y no vuelven?</div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 820, width: 780, padding: 56, borderRadius: 56, background: "#fff", boxShadow: "0 40px 90px -30px rgba(16,40,42,0.35)", border: `2px solid ${C.line}`, opacity: Math.min(1, card), transform: `translateY(${(1 - card) * 120}px) scale(${0.92 + 0.08 * card})` }}>
        <div style={{ fontSize: 38, fontWeight: 700, marginBottom: 36, color: C.muted }}>Tarjeta de fidelidad</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 28, transform: `translateX(${shake}px)` }}>
          {Array.from({ length: 8 }, (_, i) => {
            const p = spring({ frame: frame - s(1.0 + i * 0.07), fps: FPS, config: { damping: 10 } });
            return (
              <div key={i} style={{ aspectRatio: "1", borderRadius: "50%", border: "6px dashed #b9c2bf", display: "grid", placeItems: "center", fontSize: 40, fontWeight: 700, color: "#aab5b2", opacity: Math.min(1, p), transform: `scale(${0.5 + 0.5 * p})` }}>
                {i + 1}
              </div>
            );
          })}
        </div>
      </div>
    </Scene>
  );
};

/* ---------- Escena 2: la solución ---------- */
const QR = [
  "11111110111", "10000010101", "10111010011", "10111011101", "10111010101", "10000010011",
  "11111110101", "00000000110", "10110111011", "01101001101", "11010110111",
];
const Scene2: React.FC = () => {
  const frame = useF();
  const scan = interpolate(frame, [s(1.1), s(1.9), s(2.7)], [0, 280, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const qrOut = interpolate(frame, [s(2.7), s(3.15)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const head = usePop(2.75, 200);
  const body = useIn(3.0, 60);
  return (
    <Scene total={5.0}>
      <Cap h={<>Dale a cada cliente una <Teal>tarjeta de sellos</Teal></>} p="en su celular. Sin app." />
      <Phone at={0.25} rotate={3}>
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: C.ground, zIndex: 4, opacity: qrOut, transform: `scale(${1 + (1 - qrOut) * 0.15})` }}>
          <div style={{ position: "relative", width: 330, height: 330, padding: 22, background: "#fff", borderRadius: 34, border: `2px solid ${C.line}` }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(11, 1fr)", gap: 4, width: "100%", height: "100%" }}>
              {QR.flatMap((r, y) => [...r].map((c, x) => <i key={`${y}-${x}`} style={{ background: c === "1" ? C.ink : "transparent", borderRadius: 3 }} />))}
            </div>
            <div style={{ position: "absolute", left: 14, right: 14, top: 20, height: 8, background: C.teal, borderRadius: 6, boxShadow: "0 0 24px 6px rgba(15,118,110,0.55)", transform: `translateY(${scan}px)` }} />
          </div>
        </div>
        <CardHead dy={-(1 - head) * 140} />
        <div style={{ padding: "36px 36px 0", ...body }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 26 }}>
            <strong style={{ fontSize: 40, letterSpacing: "-0.02em" }}>0 sellos</strong>
            <span style={{ padding: "8px 20px", borderRadius: 999, fontWeight: 700, fontSize: 28, background: "#ece6d8", color: C.muted }}>Te faltan 8</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
            {Array.from({ length: 8 }, (_, i) => <Stamp key={i} n={i + 1} fill={0} />)}
          </div>
        </div>
      </Phone>
      <Pill text="Escanea el QR" at={1.2} from={-80} hideAt={2.4} style={{ left: 70, top: 1180 }} />
      <Pill text="Sin descargar nada" at={3.1} from={80} style={{ right: 60, top: 1360 }} />
    </Scene>
  );
};

/* ---------- Escena 3: los sellos se llenan ---------- */
const CONF = [[160, 700], [860, 640], [90, 1100], [930, 1060], [300, 600], [720, 600], [180, 1450], [880, 1420], [520, 560], [60, 860], [980, 880], [420, 1560]];
const CONF_COL = ["#f6c945", "#0f766e", "#ff8a65", "#7bc8bf", "#f6c945", "#0f766e", "#ffb74d", "#7bc8bf"];
const Scene3: React.FC = () => {
  const frame = useF();
  const { fps } = useVideoConfig();
  const fills = Array.from({ length: 8 }, (_, i) => spring({ frame: frame - s(0.9 + i * 0.3), fps, config: { damping: 9 }, durationInFrames: 14 }));
  const n = fills.filter((f) => f > 0.02).length;
  const bar = interpolate(frame, [s(0.92), s(0.92 + 2.4)], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tEnd = s(0.9 + 7 * 0.3 + 0.3);
  const chip = 1 + 0.25 * Math.sin(Math.min(1, Math.max(0, (frame - tEnd) / 11)) * Math.PI);
  const prize = useIn(1.0, 0);
  const prizeX = (1 - Math.min(1, prize.opacity)) * -60;
  return (
    <Scene total={5.0}>
      <Cap h={<>Cada visita <Teal>suma</Teal></>} p="Y cada sello los acerca a su premio." />
      <Phone at={0.2}>
        <CardHead />
        <div style={{ padding: "36px 36px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 26 }}>
            <strong style={{ fontSize: 40, letterSpacing: "-0.02em" }}>{n} {n === 1 ? "sello" : "sellos"}</strong>
            <span style={{ padding: "8px 20px", borderRadius: 999, fontWeight: 700, fontSize: 28, background: C.amber, color: C.amberInk, transform: `scale(${chip})` }}>{n >= 8 ? "¡Premio listo!" : `Te faltan ${8 - n}`}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
            {fills.map((f, i) => <Stamp key={i} n={i + 1} fill={f} />)}
          </div>
          <div style={{ marginTop: 28, height: 18, borderRadius: 99, background: "#ece6d8", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${bar}%`, background: C.teal, borderRadius: 99 }} />
          </div>
          <div style={{ marginTop: 30, display: "flex", alignItems: "center", gap: 16, padding: "20px 24px", borderRadius: 26, background: C.tealSoft, color: "#0b514c", fontWeight: 700, fontSize: 28, opacity: prize.opacity, transform: `translateX(${prizeX}px)` }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
              <rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
            </svg>
            <span>Café grande gratis al completar</span>
          </div>
        </div>
      </Phone>
      {CONF.map(([x, y], i) => {
        const p = spring({ frame: frame - (tEnd - 2 + i * 1.2), fps, config: { damping: 10 } });
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 22, height: 22, borderRadius: 6, background: CONF_COL[i % CONF_COL.length], opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 80}px) scale(${p}) rotate(${(1 - p) * -90}deg)` }} />;
      })}
    </Scene>
  );
};

/* ---------- Escena 4: la caja ---------- */
const Scene4: React.FC = () => {
  const frame = useF();
  const field = useIn(0.9, 30);
  const client = useIn(1.3);
  const btn = useIn(1.6);
  const press = interpolate(frame, [s(2.4), s(2.4) + 4, s(2.4) + 8], [1, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bar = interpolate(frame, [s(2.55), s(2.55) + 15], [62, 75], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const toast = usePop(2.7, 12);
  return (
    <Scene total={4.4}>
      <Cap h={<>Tú sumas desde <Teal>tu celular</Teal></>} p="Con PIN. Sin hardware extra." />
      <Phone at={0.2}>
        <div style={{ padding: "110px 0 0" }}>
          <div style={{ margin: "0 36px 22px", fontSize: 28, color: C.muted, fontWeight: 600 }}>Modo caja · Café Peñuelas</div>
          <div style={{ margin: "0 36px", padding: "22px 26px", borderRadius: 22, background: "#fff", border: `2px solid ${C.line}`, fontSize: 30, fontWeight: 600, ...field }}>+56 9 1100 0001</div>
          <div style={{ margin: "26px 36px 0", padding: 30, borderRadius: 32, background: "#fff", border: `2px solid ${C.line}`, boxShadow: "0 18px 40px -22px rgba(16,40,42,0.35)", ...client }}>
            <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.02em" }}>Camila Rojas</div>
            <div style={{ color: C.muted, fontSize: 28, marginTop: 4, fontWeight: 500 }}>+56 9 1100 0001</div>
            <div style={{ marginTop: 22, height: 18, borderRadius: 99, background: "#ece6d8", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${bar}%`, background: C.teal, borderRadius: 99 }} />
            </div>
            <div style={{ marginTop: 14, fontSize: 26, fontWeight: 700 }}>{frame >= s(2.6) ? 6 : 5} de 8 sellos</div>
          </div>
          <div style={{ margin: "34px 36px 0", height: 128, borderRadius: 34, background: C.teal, color: "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 40, boxShadow: "0 20px 40px -16px rgba(15,118,110,0.7)", ...btn, transform: `${btn.transform} scale(${press})` }}>Sumar sello</div>
        </div>
        <div style={{ position: "absolute", left: 36, right: 36, bottom: 60, padding: "26px 30px", borderRadius: 28, background: C.ink, color: "#fff", fontWeight: 700, fontSize: 30, display: "flex", gap: 16, alignItems: "center", opacity: Math.min(1, toast), transform: `translateY(${(1 - toast) * 200}px)` }}>
          <Check size={40} color={C.amber} sw={2.6} />Sello sumado a Camila
        </div>
      </Phone>
    </Scene>
  );
};

/* ---------- Escena 5: resultados y WhatsApp ---------- */
const Kpi: React.FC<{ label: string; value: string; sub: string; at: number }> = ({ label, value, sub, at }) => {
  const a = useIn(at, 80);
  return (
    <div style={{ padding: "36px 36px 32px", borderRadius: 40, background: "#fff", border: `2px solid ${C.line}`, boxShadow: "0 28px 60px -34px rgba(16,40,42,0.4)", ...a }}>
      <div style={{ fontSize: 28, color: C.muted, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 100, fontWeight: 800, letterSpacing: "-0.04em", color: C.teal, margin: "8px 0 2px" }}>{value}</div>
      <div style={{ fontSize: 28, color: C.muted, fontWeight: 500 }}>{sub}</div>
    </div>
  );
};
const Scene5: React.FC = () => {
  const frame = useF();
  const k = interpolate(frame, [s(0.8), s(2.2)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const wa = usePop(1.5, 13);
  const note = useIn(2.3, 0);
  return (
    <Scene total={5.0}>
      <Cap h={<>Mira quién vuelve y <Teal>recupera a quien no</Teal></>} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 640, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
        <Kpi label="Clientes activos" value={String(Math.round(128 * k))} sub="últimos 30 días" at={0.6} />
        <Kpi label="Tasa de retorno" value={`${Math.round(64 * k)} %`} sub="volvieron al menos 1 vez" at={0.8} />
      </div>
      <div style={{ position: "absolute", left: 110, right: 110, top: 1130, padding: "40px 44px", borderRadius: "44px 44px 44px 12px", background: "#dcf8c6", fontSize: 36, lineHeight: 1.35, fontWeight: 500, boxShadow: "0 28px 60px -30px rgba(16,40,42,0.45)", opacity: Math.min(1, wa), transform: `translateY(${(1 - wa) * 120}px) scale(${0.94 + 0.06 * wa})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 28, fontWeight: 700, color: "#1b6b3c", marginBottom: 14 }}>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5Z" /></svg>
          Campaña por WhatsApp
        </div>
        Hola Valentina, hace tiempo no te vemos. Tu café grande va por la casa esta semana.
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 460, textAlign: "center", fontSize: 28, color: C.muted, fontWeight: 500, opacity: note.opacity }}>Ejemplo ilustrativo con datos de demostración</div>
    </Scene>
  );
};

/* ---------- Escena 6: cierre (no se desvanece) ---------- */
const Scene6: React.FC<{ url: string }> = ({ url }) => {
  const frame = useF();
  const logo = usePop(0.1, 10);
  const h = useIn(0.5);
  const cta = usePop(1.1, 12);
  const sub = useIn(1.4, 30);
  const pulse = 1 + 0.04 * Math.max(0, Math.sin(Math.max(0, frame - s(1.8)) / FPS * Math.PI * 4));
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: C.ink }}>
      <div style={{ position: "absolute", left: -200, top: -300, width: 1480, height: 1100, background: "radial-gradient(ellipse at 50% 30%, rgba(15,118,110,0.22), rgba(15,118,110,0) 65%)" }} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 560, textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, opacity: Math.min(1, logo), transform: `scale(${0.7 + 0.3 * logo})` }}>
          <div style={{ width: 120, height: 120, borderRadius: 34, background: C.teal, display: "grid", placeItems: "center", boxShadow: "0 24px 50px -16px rgba(15,118,110,0.7)" }}>
            <Check size={64} sw={2.8} />
          </div>
          <b style={{ fontSize: 100, letterSpacing: "-0.04em", color: C.teal }}>Soy Fiel</b>
        </div>
        <div style={{ ...h, marginTop: 70, fontWeight: 800, fontSize: 104, lineHeight: 1.04, letterSpacing: "-0.04em" }}>Que tus clientes vuelvan, una y otra vez</div>
        <div style={{ margin: "64px auto 0", width: 800, height: 140, borderRadius: 40, background: C.teal, color: "#fff", display: "grid", placeItems: "center", fontSize: 48, fontWeight: 800, boxShadow: "0 30px 60px -20px rgba(15,118,110,0.7)", opacity: Math.min(1, cta), transform: `translateY(${(1 - cta) * 60}px) scale(${(0.92 + 0.08 * cta) * pulse})` }}>Prueba 14 días gratis</div>
        <div style={{ ...sub, marginTop: 36, fontSize: 42, color: C.muted, fontWeight: 500 }}>Sin tarjeta · luego desde $24.990 al mes</div>
        {url && <div style={{ ...sub, marginTop: 36, fontSize: 38, fontWeight: 700 }}>{url}</div>}
      </div>
    </AbsoluteFill>
  );
};

// Inicio de cada escena (s) según la locución: cada una arranca 0,15 s antes de su frase.
const T = [0, 2.73, 7.15, 10.83, 13.45, 16.49, 23];
const ORIG = [3.8, 5.0, 5.0, 4.4, 5.0, 3.8];
const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5];

export const Anuncio: React.FC<AnuncioProps> = ({ url }) => (
  <AbsoluteFill style={{ background: C.ground }}>
    {SCENES.map((Sc, i) => (
      <Sequence key={i} from={s(T[i])} durationInFrames={s(T[i + 1] - T[i]) + (i < 4 ? 8 : 0)}>
        <Clock speed={ORIG[i] / (T[i + 1] - T[i])}>
          <Sc />
        </Clock>
      </Sequence>
    ))}
    <Sequence from={s(T[5])} durationInFrames={s(T[6] - T[5])}>
      <Scene6 url={url} />
    </Sequence>
    <Audio src={staticFile("locucion.wav")} />
  </AbsoluteFill>
);
