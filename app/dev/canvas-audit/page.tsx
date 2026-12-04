import { notFound } from "next/navigation";
import { CanvasAudit } from "./test-editor";

export const dynamic = "force-dynamic";

/** Local interactive regression fixture: no accounts, database or production writes. */
export default function CanvasAuditPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <CanvasAudit />;
}
