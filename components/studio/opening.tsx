"use client";

// Layar pembuka "Buka Undangan". Setiap preset punya lapisan dekor sendiri dan gerak pembukaan sendiri:
// gerbang berayun, tirai tersibak, amplop terbuka, gunungan terbelah, bunga mekar menjauh, kelopak berguguran.
// Ornamen tengah bisa diganti dengan aset mana pun dari pustaka.

import { useEffect, useState, type CSSProperties } from "react";
import { ASSET_MAP } from "./assets";
import { BASE_W, fillText, type Opening, type TextVars } from "@/lib/canvas/schema";
import { shade } from "./assets/kit";
import { readableInk } from "@/lib/invitation-text";

export const OPENING_LABEL: Record<Opening["preset"], string> = {
  none: "Tanpa pembuka", gerbang: "Gerbang berayun", tirai: "Tirai tersibak", amplop: "Amplop & segel lilin", gunungan: "Gunungan terbelah", bunga: "Bunga mekar", kelopak: "Kelopak berguguran", anyaman: "Anyaman Priangan tersibak",
};

const CSS = `
.op-root{transition:opacity .8s ease 1.1s, visibility 0s linear 1.9s}
.op-root[data-phase=open]{opacity:0;visibility:hidden;pointer-events:none}
.op-content{transition:opacity .45s ease, transform .6s ease}
.op-root[data-phase=open] .op-content{opacity:0;transform:scale(.94)}
.op-door{transition:transform 1.5s cubic-bezier(.6,.05,.25,1) .2s}
.op-root[data-phase=open] .op-door.l{transform:perspective(1400px) rotateY(105deg)}
.op-root[data-phase=open] .op-door.r{transform:perspective(1400px) rotateY(-105deg)}
.op-curtain{transition:transform 1.6s cubic-bezier(.65,0,.25,1) .15s}
.op-root[data-phase=open] .op-curtain.l{transform:translateX(-102%) scaleX(.45)}
.op-root[data-phase=open] .op-curtain.r{transform:translateX(102%) scaleX(.45)}
.op-flap{transform-origin:50% 0;transition:transform .7s ease .1s}
.op-root[data-phase=open] .op-flap{transform:rotateX(180deg)}
.op-env{transition:transform 1s cubic-bezier(.5,0,.3,1) .65s}
.op-root[data-phase=open] .op-env{transform:translateY(120%)}
.op-half{transition:transform 1.5s cubic-bezier(.6,.05,.25,1) .15s, opacity 1.2s ease .5s}
.op-root[data-phase=open] .op-half.l{transform:translateX(-70%) rotate(-10deg);opacity:0}
.op-root[data-phase=open] .op-half.r{transform:translateX(70%) rotate(10deg);opacity:0}
.op-corner{transition:transform 1.4s cubic-bezier(.3,.6,.3,1) .1s, opacity 1.2s ease .2s}
.op-root[data-phase=open] .op-corner{transform:var(--out) scale(1.7);opacity:0}
.op-slide{transition:transform 1.3s cubic-bezier(.7,0,.25,1) .2s}
.op-root[data-phase=open] .op-slide{transform:translateY(-104%)}
.op-woven{backface-visibility:hidden;transition:transform 1.65s cubic-bezier(.2,.75,.15,1) .12s,filter 1.3s ease .12s}
.op-root[data-phase=open] .op-woven.l{transform:perspective(900px) translateX(-105%) rotateY(-24deg);filter:brightness(.7)}
.op-root[data-phase=open] .op-woven.r{transform:perspective(900px) translateX(105%) rotateY(24deg);filter:brightness(.7)}
@keyframes op-fall{from{transform:translate3d(0,-12vh,0) rotate(0)}to{transform:translate3d(var(--dx),112vh,0) rotate(var(--r))}}
.op-petal{position:absolute;top:0;animation:op-fall var(--t) linear var(--d) infinite}
@keyframes op-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.op-btn{animation:op-breathe 2.6s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.op-root *{transition-duration:.01s!important;animation:none!important}}
`;

const u = (n: number) => `calc(${n} * var(--u))`;

function Ornament({ id, c1, c2, size }: { id: string; c1: string; c2: string; size: number }) {
  const a = ASSET_MAP.get(id);
  if (!a) return null;
  const h = (size * a.h) / a.w;
  return <svg viewBox={`0 0 ${a.w} ${a.h}`} style={{ width: u(size), height: u(h) }} className="overflow-visible" aria-hidden>{a.draw(c1, c2, `op${id}`)}</svg>;
}

/** Dekor latar tiap preset (di belakang teks). */
function Decor({ o }: { o: Opening }) {
  const panel = (side: "l" | "r") => ({
    background: `linear-gradient(${side === "l" ? 90 : 270}deg, ${shade(o.color, -0.15)}, ${o.color} 60%, ${shade(o.color, 0.08)})`,
    transformOrigin: side === "l" ? "0 50%" : "100% 50%",
  });
  switch (o.preset) {
    case "anyaman":
      return <div className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(145deg, ${shade(o.color, .18)}, ${o.color})` }}>
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "url(/studio/priangan/teh-pangalengan.webp)", backgroundSize: "cover", backgroundPosition: "center" }} />
        {(["l", "r"] as const).map((s) => <div key={s} className={`op-woven ${s} absolute inset-y-0 w-[51%] ${s === "l" ? "left-0" : "right-0"}`}
          style={{ backgroundImage: `linear-gradient(${s === "l" ? 90 : 270}deg, #00000055, transparent 16%, transparent 84%, #00000055), url(/studio/priangan/anyaman.webp)`, backgroundSize: "cover, 240px 240px", boxShadow: s === "l" ? "8px 0 30px #172c2270" : "-8px 0 30px #172c2270", transformOrigin: s === "l" ? "0 50%" : "100% 50%" }}>
          <div className="absolute inset-y-[4%] border-y border-[#392d2188]" style={{ left: s === "l" ? u(16) : u(6), right: s === "l" ? u(6) : u(16), borderWidth: u(2) }} />
          <div className="absolute inset-y-[6%] border-y border-[#f7e4ba8c]" style={{ left: s === "l" ? u(23) : u(12), right: s === "l" ? u(12) : u(23), borderWidth: u(1) }} />
        </div>)}
        <div className="absolute left-1/2 top-[12%] h-[32%] w-[70%] -translate-x-1/2 rounded-t-full border-[calc(5*var(--u))] border-[#e6c38b] opacity-45" />
      </div>;
    case "gerbang":
      return (
        <>
          {(["l", "r"] as const).map((s) => (
            <div key={s} className={`op-door ${s} absolute inset-y-0 w-1/2 ${s === "l" ? "left-0" : "right-0"}`} style={panel(s)}>
              <div className="absolute border" style={{ inset: u(18), borderColor: o.color2, borderWidth: u(1.5), borderRadius: s === "l" ? `${u(150)} 0 0 0` : `0 ${u(150)} 0 0` }} />
              <div className="absolute border" style={{ inset: u(26), borderColor: `${o.color2}88`, borderWidth: u(1), borderRadius: s === "l" ? `${u(140)} 0 0 0` : `0 ${u(140)} 0 0` }} />
              <span className="absolute top-1/2 rounded-full" style={{ [s === "l" ? "right" : "left"]: u(14), width: u(10), height: u(42), background: o.color2, transform: "translateY(-50%)" }} />
            </div>
          ))}
        </>
      );
    case "tirai":
      return (
        <>
          {(["l", "r"] as const).map((s) => (
            <div key={s} className={`op-curtain ${s} absolute inset-y-0 w-[52%] ${s === "l" ? "left-0" : "right-0"}`}
              style={{ transformOrigin: s === "l" ? "0 50%" : "100% 50%", background: `repeating-linear-gradient(90deg, ${shade(o.color, -0.22)} 0 ${u(10)}, ${o.color} ${u(22)} ${u(30)}, ${shade(o.color, 0.12)} ${u(36)}, ${shade(o.color, -0.22)} ${u(46)})` }}>
              <div className="absolute inset-x-0 bottom-0" style={{ height: u(14), background: o.color2 }} />
            </div>
          ))}
          <div className="absolute inset-x-0 top-0 z-[1]" style={{ height: u(46), background: `radial-gradient(circle at 50% 0, ${shade(o.color, -0.1)} ${u(22)}, transparent ${u(23)}) 0 100% / ${u(39)} ${u(24)} repeat-x, ${shade(o.color, -0.1)}` }} />
        </>
      );
    case "amplop":
      return (
        <div className="absolute inset-0" style={{ background: shade(o.color2, 0.75) }}>
          <div className="op-env absolute inset-x-0 bottom-0" style={{ height: u(174), perspective: "900px" }}>
            <div className="absolute inset-0" style={{ background: o.color, clipPath: "polygon(0 0, 50% 46%, 100% 0, 100% 100%, 0 100%)" }} />
            <div className="absolute inset-0" style={{ background: shade(o.color, -0.12), clipPath: "polygon(0 100%, 50% 46%, 100% 100%)" }} />
            <div className="op-flap absolute inset-x-0 top-0 h-1/2" style={{ background: shade(o.color, 0.1), clipPath: "polygon(0 0, 100% 0, 50% 92%)" }} />
          </div>
        </div>
      );
    case "gunungan":
      return (
        <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 42%, ${shade(o.color, 0.18)}, ${o.color} 70%)` }}>
          {(["l", "r"] as const).map((s) => (
            <div key={s} className={`op-half ${s} absolute inset-0 grid place-items-center`} style={{ clipPath: s === "l" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)", opacity: 0.95 }}>
              <Ornament id="gunungan" c1={o.color2} c2={shade(o.color, 0.35)} size={360} />
            </div>
          ))}
        </div>
      );
    case "bunga": {
      const spots: [string, string][] = [["0 0", "translate(-30%,-30%)"], ["100% 0", "translate(30%,-30%)"], ["0 100%", "translate(-30%,30%)"], ["100% 100%", "translate(30%,30%)"]];
      return (
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${shade(o.color, 0.85)}, ${shade(o.color, 0.7)})` }}>
          {spots.map(([pos, out], i) => (
            <div key={pos} className="op-corner absolute" style={{ left: pos.startsWith("0") ? u(-14) : undefined, right: pos.startsWith("100") ? u(-14) : undefined, top: pos.endsWith(" 0") ? u(-14) : undefined, bottom: pos.endsWith("100%") ? u(-14) : undefined, transform: `rotate(${[0, 90, 270, 180][i]}deg)`, ["--out" as string]: `${out} rotate(${[0, 90, 270, 180][i]}deg)` }}>
              <Ornament id="buket-sudut" c1={o.color} c2={o.color2} size={210} />
            </div>
          ))}
        </div>
      );
    }
    case "kelopak":
      return (
        <div className="op-slide absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(180deg, ${o.color}, ${shade(o.color, -0.2)})` }}>
          {Array.from({ length: 22 }, (_, i) => (
            <span key={i} className="op-petal" style={{ left: `${(i * 37) % 100}%`, width: u(10 + (i % 4) * 3), height: u(8 + (i % 3) * 3), background: shade(o.color2, (i % 3) * 0.15), borderRadius: "70% 0 70% 0", opacity: 0.85, ["--t" as string]: `${7 + (i % 5)}s`, ["--d" as string]: `${-(i * 0.9)}s`, ["--dx" as string]: `${(i % 2 ? 1 : -1) * (20 + (i % 4) * 15)}px`, ["--r" as string]: `${300 + i * 20}deg` } as CSSProperties} />
          ))}
        </div>
      );
    default:
      return null;
  }
}

type Props = { opening: Opening; vars: TextVars; titleFont: string; cover?: string | null; onOpen?: () => void; onDone?: () => void };

export function OpeningScreen({ opening: o, vars, titleFont, cover, onOpen, onDone }: Props) {
  const [phase, setPhase] = useState<"closed" | "open" | "gone">("closed");

  // Halaman tidak bisa digulir sampai undangan dibuka.
  useEffect(() => {
    if (phase !== "closed") return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = prev; };
  }, [phase]);

  if (phase === "gone" || o.preset === "none") return null;
  const open = () => {
    setPhase("open");
    onOpen?.();
    setTimeout(() => { setPhase("gone"); onDone?.(); }, 2000);
  };
  const env = o.preset === "amplop";
  const light = o.preset === "bunga" || o.preset === "amplop";
   const paper = light ? shade(o.color2, .75) : o.color;
   const ink = readableInk(light ? o.color : o.ink, paper);

  return (
    <div className="op-root fixed inset-0 z-[90] flex justify-center" data-phase={phase} style={{ background: light ? shade(o.color2, 0.8) : shade(o.color, -0.35) }} role="dialog" aria-label="Pembuka undangan">
      <style>{CSS}</style>
      <div className="relative h-[100dvh] w-full max-w-[430px] overflow-y-auto overflow-x-hidden" style={{ containerType: "inline-size", ["--u" as string]: `calc(100cqw / ${BASE_W})` } as CSSProperties}>
        <div className="relative isolate flex min-h-full flex-col">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10"><Decor o={o} /></div>
        <div className="op-content relative z-[2] flex flex-1 flex-col items-center justify-center px-[calc(32*var(--u))] py-[calc(38*var(--u))] text-center [overflow-wrap:anywhere]" style={{ color: ink, minHeight: env ? "calc(100dvh - 174 * var(--u))" : "100dvh" }}>
          {o.photo && cover && (
            <div className="overflow-hidden border-[calc(3*var(--u))] shadow-xl" style={{ width: u(env ? 120 : 170), height: u(env ? 150 : 220), borderRadius: `${u(100)} ${u(100)} ${u(14)} ${u(14)}`, borderColor: o.color2 }}>
              <img src={cover} alt="" className="h-full w-full object-cover" />
            </div>
          )}
          {!(o.photo && cover) && o.asset && o.preset !== "gunungan" && <Ornament id={o.asset} c1={o.color2} c2={light ? shade(o.color2, -0.3) : shade(o.color2, 0.4)} size={env ? 110 : 150} />}
          <p className="mt-[calc(18*var(--u))] text-[calc(12*var(--u))] uppercase tracking-[.3em] opacity-80">The Wedding of</p>
          <h1 className="mt-[calc(14*var(--u))] w-full whitespace-pre-line text-[calc(38*var(--u))] leading-[1.35]" style={{ fontFamily: `"${titleFont}", cursive` }}>{fillText(o.title.replace(/\{pria\}\s*&\s*\{wanita\}/g, "{pria}\n&\n{wanita}"), vars)}</h1>
          <div className="mt-[calc(22*var(--u))] w-full rounded-[calc(16*var(--u))] px-[calc(12*var(--u))] py-[calc(14*var(--u))]" style={{ background: light ? "#fffaf0" : shade(o.color, -.12), color: readableInk(light ? o.color : o.ink, light ? "#fffaf0" : shade(o.color, -.12)) }}>
            <p className="text-[calc(12*var(--u))] leading-[1.6]">Kepada Yth. Bapak/Ibu/Saudara/i</p>
            <p className="mt-[calc(6*var(--u))] text-[calc(20*var(--u))] font-semibold leading-[1.5]">{vars.tamu}</p>
          </div>
          {!env && (
            <button type="button" onClick={open} className="op-btn mt-[calc(26*var(--u))] min-h-12 rounded-full px-[calc(26*var(--u))] py-[calc(12*var(--u))] text-[calc(14*var(--u))] font-semibold shadow-lg" style={{ background: o.color2, color: readableInk(o.preset === "anyaman" ? o.ink : o.color, o.color2) }}>
              {o.button}
            </button>
          )}
        </div>
        {env && (
          <button type="button" onClick={open} aria-label={o.button} className="op-btn relative z-[3] grid shrink-0 place-items-center self-center" style={{ height: u(174), paddingBottom: "env(safe-area-inset-bottom)" }}>
            <Ornament id="segel-lilin" c1={o.color2} c2={shade(o.color2, -0.3)} size={86} />
            <span className="mt-[calc(8*var(--u))] rounded-full bg-white/85 px-[calc(14*var(--u))] py-[calc(6*var(--u))] text-[calc(12*var(--u))] font-semibold" style={{ color: o.color }}>{o.button}</span>
          </button>
        )}
        </div>
      </div>
    </div>
  );
}
