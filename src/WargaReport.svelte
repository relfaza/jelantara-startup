<script lang="ts">
  import { mitraOf } from './geo';
  import { fmt, fmtDate, rupiah } from './format';
  import { litersOf } from './pricing';
  import { grades } from './quality';
  import { modal, notify } from './ui.svelte';
  import type { Visit } from './types';
  import Icon from './Icon.svelte';
  import Jar from './Jar.svelte';
  import VoucherTicket from './VoucherTicket.svelte';

  let { visit, onclose }: { visit: Visit; onclose: () => void } = $props();

  const own = $derived(visit.source === 'Dapur mitra');
  const parts = $derived(grades
    .map(g => ({ ...g, liters: litersOf(visit.items, g.id), reasons: [...new Set(visit.items.filter(i => i.grade === g.id && i.reason).map(i => i.reason!.toLowerCase()))] }))
    .filter(p => p.liters > 0));
  const photos = $derived(visit.items.filter(i => i.photo));

  const text = $derived([
    `*Laporan minyak jelantah*`,
    `${mitraOf(visit.mitraId).name}, ${fmtDate(visit.date)}, ${visit.code}`,
    `Untuk: ${visit.contributor}`,
    '',
    ...parts.map(p => `${p.name}: ${fmt(p.liters)} L (${p.reasons.length ? p.reasons.join(', ') : p.goes.toLowerCase()})`),
    ...(visit.voucher ? ['', `Voucher belanja ${rupiah(visit.voucher.amount)}, kode ${visit.voucher.code}`] : []),
    '',
    ...parts.map(p => p.tip),
    'Terima kasih, Jelantara'
  ].join('\n'));

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      notify('Laporan disalin.');
    } catch {
      notify('Browser menolak menyalin. Pakai tombol WhatsApp.');
    }
  }
</script>

<dialog use:modal aria-labelledby="report-title" {onclose}>
  <div class="done">
    <div class="panel-head">
      <h2 id="report-title">{own ? 'Minyak dapur tercatat' : `Laporan untuk ${visit.contributor}`}</h2>
      <button type="button" class="close" aria-label="Tutup" onclick={onclose}><Icon name="close" /></button>
    </div>
    <p>{visit.code}, {fmtDate(visit.date)}, {mitraOf(visit.mitraId).name}</p>
    <ul class="parts">
      {#each parts as p (p.id)}
        <li>
          <Jar grade={p.id} />
          <div><b>{p.name}</b><small>{p.reasons.length ? p.reasons.join(', ') : p.goes}</small></div>
          <strong>{fmt(p.liters)} L</strong>
          {#if !own}<p>{p.tip}</p>{/if}
        </li>
      {/each}
    </ul>
    {#if photos.length}<div class="thumbs">{#each photos as i}<img src={i.photo} alt="Foto minyak {i.liters} liter" />{/each}</div>{/if}
    <VoucherTicket {visit} />
    {#if own}
      <button class="btn big" onclick={onclose}>Selesai</button>
    {:else}
      <a class="btn big" href="https://wa.me/?text={encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer"><Icon name="send" />Kirim lewat WhatsApp</a>
      <button class="btn line" onclick={copy}>Salin teks laporan</button>
    {/if}
  </div>
</dialog>
