import { redirect } from "next/navigation";

// Guestbook sekarang berada di dalam tiap proyek: /events/[id]/guestbook.
export default async function GuestsRedirect({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event } = await searchParams;
  redirect(event ? `/events/${event}/guestbook` : "/events");
}
