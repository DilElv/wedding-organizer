"use client";

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Download, Send } from 'lucide-react';
import QRCode from 'qrcode';
import type { InvitationGuest, InvitationWish } from '../../../types';
import type { AutoFlexInvitationProps } from '../../kit/types';
import styles from './reference.module.css';

type Attendance = 'ATTENDING' | 'DECLINED';

/** One reference-shaped form, the same two public API contracts. A successful
 * operation is checkpointed independently so retrying a partial failure never
 * repeats an already-saved wish or public guest registration. No invented totals. */
export function BlushWishes({ event, guest, guestName, preview }: AutoFlexInvitationProps) {
  const [name, setName] = useState(guest?.name || guestName || '');
  const [wishName, setWishName] = useState((guest?.name || guestName || '').slice(0, 80));
  const [message, setMessage] = useState('');
  const [attendance, setAttendance] = useState<Attendance | ''>(guest?.rsvp !== 'PENDING' ? guest?.rsvp || '' : '');
  const [phone, setPhone] = useState(guest?.phone || '');
  const [pax, setPax] = useState(guest?.pax || 1);
  const [wishes, setWishes] = useState(event.wishes);
  const [showAll, setShowAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [qr, setQr] = useState(guest?.rsvp === 'ATTENDING' ? guest.qrDataUrl || '' : '');
  const inFlight = useRef(false);
  const identity = useRef<Pick<InvitationGuest, 'token'> | null>(guest || null);
  const savedAttendance = useRef(guest?.rsvp && guest.rsvp !== 'PENDING' ? JSON.stringify([guest.name.trim(), guest.phone || '', guest.pax, guest.rsvp]) : '');
  const savedWish = useRef('');
  const visible = showAll ? wishes : wishes.slice(0, 6);
  useEffect(() => setHydrated(true), []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (preview || inFlight.current) return;
    const trimmedName = name.trim(), trimmedMessage = message.trim();
    const publicName = trimmedName.length > 80 ? wishName.trim() : trimmedName;
    if (!trimmedName || !attendance) { setError('Isi nama dan konfirmasi kehadiran Anda.'); return; }
    if (!/^[0-9+()\-\s]*$/.test(phone.trim())) { setError('Nomor WhatsApp tidak valid.'); return; }
    if (trimmedMessage && (!publicName || publicName.length > 80)) { setError('Nama pada ucapan harus diisi, maksimal 80 karakter.'); return; }
    inFlight.current = true; setBusy(true); setError(''); setNotice('');
    const rsvpKey = JSON.stringify([trimmedName, phone.trim(), pax, attendance]);
    const wishKey = JSON.stringify([publicName, trimmedMessage]);
    let rsvpSaved = false;
    let qrUnavailable = false;
    try {
      if (savedAttendance.current !== rsvpKey) {
        const response = await fetch(`/api/rsvp/${event.slug}`, {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ name: trimmedName, phone: phone.trim(), pax, status: attendance, guestToken: identity.current?.token }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Konfirmasi belum tersimpan. Silakan coba lagi.');
        savedAttendance.current = rsvpKey;
        // Reuse only the token returned for this submission, never another guest.
        const prefix = `/invite/${event.slug}/guest/`;
        const returnedToken = data.token || (typeof data.invitationUrl === 'string' && data.invitationUrl.startsWith(prefix) ? data.invitationUrl.slice(prefix.length) : '');
        if (typeof returnedToken === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(returnedToken)) identity.current = { token: returnedToken };
        if (attendance === 'DECLINED') setQr('');
        else if (data.token) {
          try { setQr(await QRCode.toDataURL(data.token, { width: 320, margin: 2, color: { dark: '#0c090c', light: '#ffffff' } })); }
          catch { qrUnavailable = true; }
        }
      }
      rsvpSaved = true;
      if (trimmedMessage && savedWish.current !== wishKey) {
        const response = await fetch(`/api/wishes/${event.slug}`, {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: publicName, message: trimmedMessage }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Ucapan belum terkirim. Silakan coba lagi.');
        const wish: InvitationWish = data.wish;
        savedWish.current = wishKey;
        setWishes(current => current.some(item => item.id === wish.id) ? current : [wish, ...current]);
      }
      setMessage('');
      const confirmation = trimmedMessage ? 'Terima kasih, konfirmasi dan ucapan Anda sudah kami terima.' : 'Terima kasih, konfirmasi Anda sudah kami terima.';
      setNotice(confirmation + (qrUnavailable ? ' QR belum dapat ditampilkan; hubungi penyelenggara untuk registrasi.' : ''));
    } catch (caught) {
      const detail = caught instanceof Error ? caught.message : 'Pengiriman gagal. Silakan coba lagi.';
      setError(rsvpSaved ? `Kehadiran sudah tersimpan. ${detail} Kirim kembali untuk mengulang ucapan saja.` : detail);
    } finally { inFlight.current = false; setBusy(false); }
  }

  return <div className={styles.wishes} data-af-part="rsvp-wishes">
    <h2 className={styles.heading}>Wishes</h2>
    <p className={styles.wishPrompt}>Sampaikan ucapan selamat dan doa terbaik Anda sebagai pengiring langkah baru kami. Semoga Allah senantiasa melimpahkan keberkahan.</p>
    <p className={styles.commentCount} aria-live="polite">{wishes.length} Comments</p>
    <div className={styles.attendance} role="group" aria-label="Jumlah kehadiran keseluruhan belum tersedia">
      <div><b><span aria-hidden="true">—</span><span className={styles.srOnly}>Belum tersedia</span></b><span>Hadir</span></div><div><b><span aria-hidden="true">—</span><span className={styles.srOnly}>Belum tersedia</span></b><span>Tidak Hadir</span></div>
    </div>
    <form className={styles.wishForm} onSubmit={submit} aria-label="Ucapan dan konfirmasi kehadiran" aria-busy={busy}>
      <fieldset disabled={!hydrated || busy || preview}>
        <legend className={styles.srOnly}>Ucapan dan konfirmasi kehadiran</legend>
        <label className={styles.srOnly} htmlFor="blush-wish-name">Nama</label>
        <input id="blush-wish-name" name="name" autoComplete="name" placeholder="Nama" value={name} onChange={e => setName(e.target.value)} readOnly={!!identity.current} required maxLength={80}/>
        {name.trim().length > 80 && <><label htmlFor="blush-public-name">Nama pada ucapan (maks. 80 karakter)</label><input id="blush-public-name" value={wishName} onChange={e => setWishName(e.target.value)} maxLength={80} required={!!message.trim()}/></>}
        <label className={styles.srOnly} htmlFor="blush-wish-message">Ucapan dan doa (opsional)</label>
        <textarea id="blush-wish-message" name="message" placeholder="Ucapan dan doa" value={message} onChange={e => setMessage(e.target.value)} maxLength={600} rows={4}/>
        <label className={styles.srOnly} htmlFor="blush-wish-attendance">Konfirmasi kehadiran</label>
        <select id="blush-wish-attendance" name="attendance" value={attendance} onChange={e => setAttendance(e.target.value as Attendance | '')} required>
          <option value="" disabled>Konfirmasi Kehadiran</option><option value="ATTENDING">Hadir</option><option value="DECLINED">Tidak Hadir</option>
        </select>
        <details className={styles.guestOptions}><summary>Detail tamu (opsional)</summary><div>
          <label htmlFor="blush-wish-phone">WhatsApp</label><input id="blush-wish-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder="08…" value={phone} onChange={e => setPhone(e.target.value)}/>
          <label htmlFor="blush-wish-pax">Jumlah orang</label><input id="blush-wish-pax" name="pax" type="number" min={1} max={20} value={pax} onChange={e => setPax(Number(e.target.value) || 1)}/>
        </div></details>
        <button type="submit" className={styles.button}><Send size={14}/>{busy ? 'Mengirim…' : 'Kirim'}</button>
      </fieldset>
      {preview && <p className={styles.formNotice}>Pratinjau: formulir tidak mengirim data tamu.</p>}
      {error && <p role="alert" className={styles.formError}>{error}</p>}
      {notice && <p role="status" className={styles.formNotice}><CheckCircle2 size={16}/>{notice}</p>}
    </form>
    {qr && <div className={styles.qrResult}><p>Kehadiran terkonfirmasi. Simpan QR untuk registrasi.</p><img src={qr} alt="QR check-in" width={208} height={208}/><a className={styles.button} href={qr} download={`qr-${event.slug}.png`}><Download size={14}/>Simpan QR</a></div>}
    <div className={styles.wishList} role="region" aria-label="Ucapan tamu">
      {visible.map(wish => <article key={wish.id}><h3>{wish.name}</h3><time dateTime={wish.createdAt}>{new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(wish.createdAt))}</time><p>{wish.message}</p></article>)}
      {wishes.length > 6 && <button type="button" className={styles.button} onClick={() => setShowAll(value => !value)}>{showAll ? 'Tampilkan lebih sedikit' : `Lihat ${wishes.length - 6} ucapan lainnya`}</button>}
    </div>
  </div>;
}
