"use client";

// Riwayat undo/redo berbasis snapshot. Dokumen tidak pernah dimutasi, jadi menyimpan referensi lama sudah cukup.
// Perubahan beruntun (geser, ketik) bisa digabung dengan `live` lalu dicatat sekali lewat `commit`.

import { useCallback, useRef, useState } from "react";

const MAX = 100;

export function useHistory<T>(initial: T) {
  const [state, setState] = useState({ past: [] as T[], present: initial, future: [] as T[] });
  // Titik awal perubahan beruntun; null berarti tidak sedang dalam gerakan.
  const base = useRef<T | null>(null);

  /** Perubahan sekali jadi: langsung masuk riwayat. */
  const set = useCallback((next: T | ((prev: T) => T)) => {
    setState((s) => {
      const value = typeof next === "function" ? (next as (p: T) => T)(s.present) : next;
      if (value === s.present) return s;
      return { past: [...s.past, base.current ?? s.present].slice(-MAX), present: value, future: [] };
    });
    base.current = null;
  }, []);

  /** Perubahan sementara selama menggeser atau mengetik: tampil langsung, belum masuk riwayat. */
  const live = useCallback((next: T | ((prev: T) => T)) => {
    setState((s) => {
      if (base.current === null) base.current = s.present;
      const value = typeof next === "function" ? (next as (p: T) => T)(s.present) : next;
      return { ...s, present: value };
    });
  }, []);

  /** Akhiri gerakan: satu langkah undo untuk seluruh gerakan. */
  const commit = useCallback(() => {
    setState((s) => {
      const start = base.current;
      base.current = null;
      if (start === null || start === s.present) return s;
      return { past: [...s.past, start].slice(-MAX), present: s.present, future: [] };
    });
  }, []);

  const undo = useCallback(() => setState((s) => (s.past.length ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] } : s)), []);
  const redo = useCallback(() => setState((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s)), []);

  return { doc: state.present, set, live, commit, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
