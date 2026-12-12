"use client";

import { useRef, useState } from "react";
import styles from "./kit.module.css";

/** Theme supplies its own grid/masonry composition via className. */
export function Gallery({ images, className = "", empty, minimumSlots = 0, placeholder }: { images: string[]; className?: string; empty?: React.ReactNode; minimumSlots?: number; placeholder?: (index: number) => React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  if (!images.length) return <div data-af-part="gallery-empty">{empty ?? <p>Setiap momen indah akan tersimpan dalam ingatan kami.</p>}</div>;
  return <><div data-af-part="gallery-grid" className={`${styles.gallery} ${className}`}>{images.map((src, index) => <button key={`${src}-${index}`} type="button" aria-label={`Perbesar foto ${index + 1}`} onClick={() => { setSelected(index); dialog.current?.showModal(); }}><img src={src} alt={`Kenangan bersama ${index + 1}`} width={600} height={800} loading="lazy" decoding="async"/></button>)}{Array.from({ length: Math.max(0, minimumSlots - images.length) }, (_, i) => placeholder?.(images.length + i))}</div>
    <dialog ref={dialog} className={styles.lightbox} aria-label="Foto galeri" onClose={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}><div><button type="button" onClick={() => dialog.current?.close()}>Tutup ×</button>{selected !== null && <img src={images[selected]} alt={`Kenangan bersama ${selected + 1}`} width={900} height={1200}/>}</div></dialog></>;
}
