import { autoFlexOptions } from '../../components/invitation/auto-flex/catalog';
import { auditEvent } from './invitation';

/** Synthetic local preview, shared by Next and the lightweight preview server. */
export function blushReferenceEvent(params: { stress?: string; photos?: string; music?: string }) {
  const event = auditEvent('BLUSH_BLOSSOM', params.stress === '1');
  if (params.stress !== '1') {
    event.brideName = 'Widya'; event.groomName = 'Habib';
    event.coverNote = null; event.quote = null; event.closingMessage = null;
    event.loveStoryItems = [
      { id: 'meeting', title: 'Awal Bertemu', dateLabel: null, description: 'Tidak ada yang kebetulan di dunia ini. Semua sudah tersusun rapi oleh sang Maha Kuasa. Kita tidak bisa memilih kepada siapa kita akan jatuh cinta. Sebuah pertemuan sederhana menjadi awal perjalanan kami, hingga akhirnya membawa kami pada hari bahagia ini.' },
      { id: 'proposal', title: 'Lamaran', dateLabel: null, description: 'Dengan restu kedua orang tua dan keluarga, kami memantapkan hati untuk melangkah bersama. Perjalanan ini mengajarkan kami arti kesabaran, kepercayaan, dan saling menjaga. Setiap doa menjadi pengiring langkah kami menuju pernikahan.' },
      { id: 'marriage', title: 'Menikah', dateLabel: null, description: 'Kami memilih untuk mengikat janji suci dan memulai babak baru bersama. Semoga Allah senantiasa membimbing setiap langkah kami dalam kebaikan, kasih sayang, dan keberkahan.' },
    ];
  }
  event.eventDate = '2026-12-06T02:00:00.000Z';
  event.design = { ...event.design, autoFlex: { ...autoFlexOptions(), photoMode: params.photos === 'without' ? 'without' : 'with', giftAddress: 'Alamat contoh untuk pengujian clipboard; bukan data penerima asli.', brideInstagram: 'https://example.com/bride', groomInstagram: 'https://example.com/groom' } };
  event.wishes = [];
  if (params.photos !== 'fixture') { event.coverImage = null; event.bridePhoto = null; event.groomPhoto = null; event.galleryImages = []; }
  event.liveStreamUrl = 'https://example.com/stream';
  if (params.music === '1') { event.musicUrl = '/dev/blush-reference-fixture.wav'; event.musicTitle = 'Synthetic QA tone, not reference music'; }
  return event;
}
