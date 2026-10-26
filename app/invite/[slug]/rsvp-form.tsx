"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Download, CheckCircle2 } from "lucide-react";
export function RsvpForm({ slug }: { slug: string }) {
 const [name,setName]=useState(""); const [phone,setPhone]=useState(""); const [status,setStatus]=useState("ATTENDING"); const [qr,setQr]=useState<string>(); const [message,setMessage]=useState(""); const [loading,setLoading]=useState(false);
 const router=useRouter();
 async function submit(e:React.FormEvent) { e.preventDefault(); setLoading(true); const r=await fetch(`/api/rsvp/${slug}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name,phone,status})}); const d=await r.json(); setLoading(false); if(!r.ok){setMessage(d.error);return;} if(d.invitationUrl){router.push(d.invitationUrl);return;} setMessage("Terima kasih atas konfirmasinya."); if(d.token) setQr(await QRCode.toDataURL(d.token,{width:280,margin:2,color:{dark:"#065f46",light:"#ffffff"}})); }
 if(qr) return <div className="text-center"><CheckCircle2 className="mx-auto mb-3 text-emerald-600" size={42}/><h3 className="text-xl font-bold">Sampai jumpa!</h3><p className="mt-2 text-sm text-slate-500">Tunjukkan QR ini saat registrasi.</p><img className="mx-auto my-5 w-56" src={qr} alt="QR check-in"/><a className="btn-primary" download="qr-wedding.png" href={qr}><Download size={16}/> Simpan QR</a></div>;
 return <form onSubmit={submit}><h3 className="text-xl font-bold">Konfirmasi kehadiran</h3><p className="mb-5 mt-1 text-sm text-slate-500">Mohon isi sebelum hari acara.</p>{message&&<p className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{message}</p>}<label className="label">Nama lengkap</label><input className="field mb-3" value={name} onChange={e=>setName(e.target.value)} required placeholder="Nama Anda"/><label className="label">Nomor WhatsApp</label><input className="field mb-3" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="08..."/><label className="label">Kehadiran</label><select className="field mb-5" value={status} onChange={e=>setStatus(e.target.value)}><option value="ATTENDING">Saya akan hadir</option><option value="DECLINED">Maaf, belum bisa hadir</option></select><button disabled={loading} className="btn-primary w-full">{loading?"Menyimpan...":"Kirim konfirmasi"}</button></form>;
}
