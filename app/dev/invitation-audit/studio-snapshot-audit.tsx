"use client";

import { useMemo, useState } from "react";
import type { InvitationEvent } from "@/components/invitation/types";
import { StudioInvitation } from "@/components/studio/invitation";
import { makeVars } from "@/components/studio/render";
import { TemplateSnapshot } from "@/components/studio/snapshot";
import { sanitizeDoc, type Doc } from "@/lib/canvas/schema";

export function StudioSnapshotAudit({ event }: { event: InvitationEvent }) {
  const [captured, setCaptured] = useState<Doc | null | false>(false);
  const vars = useMemo(() => makeVars({ event, editing: true }), [event]);
  if (captured) return <StudioInvitation doc={captured} event={event} preview />;
  if (captured === null) return <p role="alert">Snapshot failed</p>;
  return <TemplateSnapshot event={event} vars={vars} onDone={doc => setCaptured(doc ? sanitizeDoc(doc) : null)} />;
}
