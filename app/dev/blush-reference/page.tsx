import { notFound } from 'next/navigation';
import { AutoFlexInvitation } from '@/components/invitation/auto-flex/invitation';
import { blushReferenceEvent } from '@/scripts/fixtures/blush-reference';

export const dynamic = 'force-dynamic';

/** Synthetic, DB-free fixture. Never available in production. No reference photos/art. */
export default async function BlushReferenceAudit({ searchParams }: { searchParams: Promise<{ stress?: string; photos?: string; interactive?: string; open?: string; music?: string }> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const params = await searchParams;
  const event = blushReferenceEvent(params);
  return <AutoFlexInvitation event={event} preview={params.interactive !== '1'} initiallyOpen={params.open === '1'}/>;
}
