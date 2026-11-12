"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Semua gerak situs publik. Markup cukup memberi atribut:
//   h1/h2/h3 (di luar .reveal dan form)  baris teks naik dari balik masker
//   .reveal                               blok muncul halus (pudar, naik, fokus)
//   [data-exit]                           blok bergeser naik pelan saat keluar layar (tanpa blur/pudar)
//   [data-words]                          kata demi kata terisi mengikuti gulir
//   [data-hero] / [data-hero-copy]        lengkung foto hero melebar, judul hero keluar
//   [data-clip] / [data-parallax]         foto terbuka dari bawah / gambar bergeser di dalam bingkai
//   [data-hpin] + [data-htrack]           bagian dipin, isi berjalan horizontal (layar lebar)
//   [data-stack-card]                     kartu sticky yang menumpuk, kartu bawah mengecil lalu hilang
//   [data-bg="pearl|soft|blush"]          warna latar halaman berganti halus
//   [data-magnetic] / [data-cursor]       tombol magnetik dan label kursor (mouse saja)
// Bila pengunjung memilih kurangi gerakan, tidak ada yang dijalankan dan konten tampil apa adanya.

const BG: Record<string, string> = { pearl: "#faf7f2", soft: "#f2ece3", blush: "#f3e4dd" };
const EASE = "expo.out";

export function SiteMotion() {
  const pathname = usePathname();
  const lenis = useRef<Lenis | null>(null);

  // Gulir halus sekali untuk seluruh sesi.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("js-motion")) return;
    const instance = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: { offset: -90 } });
    lenis.current = instance;
    instance.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); instance.destroy(); lenis.current = null; };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("js-motion")) return;
    lenis.current?.scrollTo(0, { immediate: true });
    const site = document.querySelector<HTMLElement>(".site");
    const intro = root.classList.contains("intro-play");
    const start = intro ? 1.35 : 0.15;
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      // Bagian pertama tiap halaman tanpa blur: teks yang terlihat saat halaman dibuka harus langsung tajam.
      const firstSection = document.querySelector("main section");
      // Judul: baris naik dari balik masker.
      gsap.utils.toArray<HTMLElement>("main :is(h1, h2, h3)").forEach((el) => {
        if (el.closest(".reveal, form, [data-words], [data-nosplit]")) { gsap.set(el, { visibility: "visible" }); return; }
        const hero = el.tagName === "H1";
        SplitText.create(el, {
          type: "lines", mask: "lines", autoSplit: true,
          onSplit(self) {
            gsap.set(el, { visibility: "visible" });
            // Masker baris memotong ekor huruf (g, j, y) dan diakritik: beri ruang di atas dan bawah.
            const masks = (self as unknown as { masks?: HTMLElement[] }).masks ?? [];
            if (masks.length) gsap.set(masks, { paddingBlock: "0.14em", marginBlock: "-0.14em" });
            return gsap.from(self.lines, {
              yPercent: 115, rotate: 2, duration: hero ? 1.4 : 1.15, ease: EASE, stagger: 0.09, delay: hero ? start : 0,
              scrollTrigger: hero ? undefined : { trigger: el, start: "top 88%", once: true },
            });
          },
        });
      });

      // Blok: pudar, naik, dan fokus.
      gsap.utils.toArray<HTMLElement>("main .reveal").forEach((el) => {
        const delay = parseFloat(getComputedStyle(el).getPropertyValue("--d")) / 1000 || 0;
        const inHero = Boolean(el.closest("[data-hero-copy]"));
        const sharp = Boolean(firstSection?.contains(el));
        // Blur masuk tipis (maks 4px) dan cepat jelas (<0.4s) agar teks langsung terbaca.
        gsap.fromTo(el, { autoAlpha: 0, y: sharp ? 16 : 28, filter: sharp ? "blur(0px)" : "blur(4px)" }, {
          autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "power2.out", delay: inHero ? start + 0.35 + delay : Math.min(delay, 0.24),
          scrollTrigger: inHero ? undefined : { trigger: el, start: "top 94%", once: true },
          clearProps: "filter",
        });
      });

      // Keluar: blok bergeser naik pelan saat meninggalkan layar. Tanpa blur dan tanpa pudar,
      // agar isi tetap terbaca sampai benar-benar keluar layar.
      gsap.utils.toArray<HTMLElement>("main [data-exit]").forEach((el) => {
        gsap.to(el, { y: -40, ease: "none", scrollTrigger: { trigger: el, start: "bottom 30%", end: "bottom top", scrub: true } });
      });

      // Kata terisi mengikuti gulir.
      gsap.utils.toArray<HTMLElement>("main [data-words]").forEach((el) => {
        const split = SplitText.create(el, { type: "words" });
        gsap.fromTo(split.words, { opacity: 0.35 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 45%", scrub: true } });
      });

      // Hero: lengkung foto melebar, gambar mendekat, judul keluar.
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      if (hero) {
        gsap.fromTo(hero, { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: hero, start: "top 92%", end: "top 8%", scrub: true } });
        const img = hero.querySelector("img");
        if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: hero, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(hero, { yPercent: 18, autoAlpha: 0, duration: 1.6, ease: EASE, delay: start + 0.25 });
      }
      const heroCopy = document.querySelector<HTMLElement>("[data-hero-copy]");
      if (heroCopy) gsap.to(heroCopy, { y: -120, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: heroCopy, start: "top top", end: "bottom top", scrub: true } });

      // Foto terbuka dari bawah, lalu gambar di dalamnya bergeser pelan.
      gsap.utils.toArray<HTMLElement>("main [data-clip]").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 85%", once: true }, clearProps: "clipPath" });
      });
      gsap.utils.toArray<HTMLElement>("main [data-parallax]").forEach((img) => {
        gsap.fromTo(img, { yPercent: -9, scale: 1.18 }, { yPercent: 9, scale: 1.18, ease: "none", scrollTrigger: { trigger: img.parentElement ?? img, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // Kartu bertumpuk: kartu yang tertutup kartu berikutnya mengecil sedikit, lalu hilang penuh
      // tepat saat tertutup. Tanpa blur dan tanpa setengah transparan, agar kartu di atas selalu terbaca.
      const cards = gsap.utils.toArray<HTMLElement>("main [data-stack-card]");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next || next.parentElement !== card.parentElement) return;
        gsap.to(card, { scale: 0.94, ease: "none", scrollTrigger: { trigger: next, start: "top bottom", end: "top 30%", scrub: true } });
        gsap.to(card, { autoAlpha: 0, ease: "none", scrollTrigger: { trigger: next, start: "top 30%", end: "top 18%", scrub: true } });
      });

      // Latar halaman berganti warna halus mengikuti bagian yang sedang dibaca.
      if (site) {
        gsap.set(site, { "--bg": BG.pearl });
        gsap.utils.toArray<HTMLElement>("main [data-bg]").forEach((section) => {
          const color = BG[section.dataset.bg ?? "pearl"] ?? BG.pearl;
          ScrollTrigger.create({
            trigger: section, start: "top 55%", end: "bottom 55%",
            onToggle: (self) => { if (self.isActive) gsap.to(site, { "--bg": color, duration: 0.9, ease: "power2.out", overwrite: "auto" }); },
          });
        });
      }

      // Footer terungkap dari balik konten: isi footer naik pelan.
      const footer = document.querySelector<HTMLElement>("[data-footer-inner]");
      if (footer) gsap.fromTo(footer, { yPercent: -16 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: footer.parentElement, start: "top bottom", end: "bottom bottom", scrub: true } });

      // Layar lebar: bagian dipin dan isinya berjalan horizontal.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.utils.toArray<HTMLElement>("main [data-hpin]").forEach((section) => {
          const track = section.querySelector<HTMLElement>("[data-htrack]");
          if (!track) return;
          const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
          if (distance() < 40) return;
          gsap.to(track, {
            x: () => -distance(), ease: "none",
            scrollTrigger: { trigger: section, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
          });
        });
      });
      cleanups.push(() => mm.revert());
    }, document.body);

    // Tombol magnetik dan kursor berlabel: hanya untuk mouse.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const move = (e: MouseEvent) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.35); };
        const leave = () => { x(0); y(0); };
        el.addEventListener("mousemove", move); el.addEventListener("mouseleave", leave);
        cleanups.push(() => { el.removeEventListener("mousemove", move); el.removeEventListener("mouseleave", leave); gsap.set(el, { x: 0, y: 0 }); });
      });
      cleanups.push(cursor());
    }

    // Font dan gambar selesai dimuat bisa mengubah tinggi halaman: hitung ulang posisi pemicu.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    root.classList.add("motion-ready");

    return () => {
      window.removeEventListener("load", refresh);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [pathname]);

  return null;
}

// Titik kursor yang membesar dan memberi label di atas elemen [data-cursor="Lihat"].
function cursor() {
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(dot);
  const x = gsap.quickTo(dot, "x", { duration: 0.45, ease: "power3" });
  const y = gsap.quickTo(dot, "y", { duration: 0.45, ease: "power3" });
  const move = (e: MouseEvent) => {
    x(e.clientX); y(e.clientY);
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor], a, button, label");
    const label = target?.dataset.cursor ?? "";
    dot.textContent = label;
    dot.classList.toggle("is-label", Boolean(label));
    dot.classList.toggle("is-link", Boolean(target) && !label);
  };
  window.addEventListener("mousemove", move);
  return () => { window.removeEventListener("mousemove", move); dot.remove(); };
}
