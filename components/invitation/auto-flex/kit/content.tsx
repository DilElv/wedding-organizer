import { Instagram } from "lucide-react";
import type { InvitationEvent } from "../../types";
import { WEDDING_PRAYER, type autoFlexModel } from "../engine";
import { CopyValue } from "./copy-value";

type Model = ReturnType<typeof autoFlexModel>;

export function Names({ model, className, heading = false }: { model: Model; className?: string; heading?: boolean }) {
  const Tag = heading ? "h1" : "div";
  return <Tag className={className} data-af-part="names"><span>{model.people[0].nickname}</span><em>&amp;</em><span>{model.people[1].nickname}</span></Tag>;
}

export function Monogram({ model, className }: { model: Model; className?: string }) {
  return <div className={className} data-af-part="monogram" aria-label={`Inisial ${model.initials.join(" dan ")}`}><span>{model.initials[0]}</span><i>&amp;</i><span>{model.initials[1]}</span></div>;
}

export function PersonCopy({ person, index, className, buttonClassName }: { person: Model["people"][number]; index: number; className?: string; buttonClassName?: string }) {
  return <div className={className} data-af-part="person-bio"><p>{index === 0 ? "The Groom" : "The Bride"}</p><h3>{person.nickname}</h3><strong>{person.name}</strong>{person.parents && <p>{person.parents}</p>}{person.instagram && <a href={person.instagram} className={buttonClassName} target="_blank" rel="noopener noreferrer"><Instagram size={14}/>Instagram {person.nickname}</a>}</div>;
}

export function Prayer({ className }: { className?: string }) {
  return <div data-af-part="wedding-prayer" className={className}><h3>Doa Pengantin</h3><p lang="ar" dir="rtl">{WEDDING_PRAYER.arabic}</p><p>{WEDDING_PRAYER.translation}</p><p>{WEDDING_PRAYER.source}</p></div>;
}

export function GiftAccount({ account, className, buttonClassName }: { account: InvitationEvent["envelopeAccounts"][number]; className?: string; buttonClassName?: string }) {
  return <details className={className} data-af-part="gift-account"><summary>{account.provider} · {account.holder}</summary><div><p>{account.provider}</p><strong>{account.accountNumber}</strong><p>a.n. {account.holder}</p><CopyValue value={account.accountNumber} label="Copy Nomor Rekening" className={buttonClassName}/></div></details>;
}

export function GiftAddress({ address, className, buttonClassName }: { address: string; className?: string; buttonClassName?: string }) {
  return address ? <details className={className} data-af-part="gift-address"><summary>Kirim Kado Fisik</summary><div><p style={{ whiteSpace: "pre-line" }}>{address}</p><CopyValue value={address} label="Copy Alamat Kado" className={buttonClassName}/></div></details> : null;
}
