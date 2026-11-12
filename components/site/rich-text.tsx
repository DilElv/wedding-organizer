// Teks panjang dari CMS tanpa editor HTML: baris kosong memisah paragraf, "## " jadi subjudul, "- " jadi butir daftar.
// Dirender sebagai elemen React (bukan HTML mentah), jadi aman dari injeksi.
export function RichText({ value, className = "" }: { value: string; className?: string }) {
  const blocks = value.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className={`space-y-5 text-pretty text-lg leading-relaxed text-ink/75 ${className}`}>
      {blocks.map((block, i) => {
        if (block.startsWith("## ")) return <h2 key={i} className="!mt-10 text-[clamp(1.6rem,3vw,2.2rem)] leading-snug text-ink">{block.slice(3)}</h2>;
        const lines = block.split("\n");
        if (lines.every((l) => /^[-•*]\s+/.test(l))) {
          return (
            <ul key={i} className="list-disc space-y-2 pl-6 marker:text-gold-deep">
              {lines.map((l, j) => <li key={j}>{l.replace(/^[-•*]\s+/, "")}</li>)}
            </ul>
          );
        }
        return <p key={i} className="whitespace-pre-line">{block}</p>;
      })}
    </div>
  );
}
