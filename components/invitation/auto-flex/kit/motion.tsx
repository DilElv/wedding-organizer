"use client";

import { createContext, useContext } from "react";

export type MotionSettings = {
  enabled: boolean;
  parallax: boolean;
  particles: boolean;
  intensity: number;
  speed: number;
};
export const MotionContext = createContext<MotionSettings>({ enabled: false, parallax: false, particles: false, intensity: 0, speed: 1 });
export const useMotion = () => useContext(MotionContext);
