import type { RefObject } from "react";
import type { InvitationEvent, InvitationGuest } from "../../types";
import type { autoFlexModel } from "../engine";
import type { CanvasEditor } from "../canvas/layer";

export type AutoFlexInvitationProps = {
  event: InvitationEvent;
  guest?: InvitationGuest | null;
  guestName?: string;
  preview?: boolean;
  initiallyOpen?: boolean;
  /** Mode editor kanvas (hanya di dasbor). */
  canvasEditor?: CanvasEditor;
};

export type ThemeLayoutProps = AutoFlexInvitationProps & {
  model: ReturnType<typeof autoFlexModel>;
  recipient: string;
  date: string;
  opened: boolean;
  opening: boolean;
  onOpen: () => void;
  heroRef: RefObject<HTMLElement | null>;
};
