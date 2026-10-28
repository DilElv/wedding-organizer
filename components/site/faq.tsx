import { Plus } from "lucide-react";

// Akordeon memakai elemen details bawaan: bisa dibuka dengan keyboard dan tetap terbaca tanpa JavaScript.
export function Faq({ items }: { items: { id: string; question: string; answer: string }[] }) {
  const schema = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: items.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  };
  return (
    <div className="divide-y hairline border-y hairline">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {items.map((item) => (
        <details key={item.id} className="group py-1">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-6 py-4 text-left font-sdisplay text-xl sm:text-2xl">
            {item.question}
            <Plus className="shrink-0 text-gold-deep transition-transform duration-300 group-open:rotate-45" aria-hidden />
          </summary>
          <p className="max-w-2xl text-pretty pb-5 pr-10 text-ink/75">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
