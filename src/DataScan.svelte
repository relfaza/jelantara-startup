<script lang="ts">
  import { db } from './store.svelte';
  import { fmtDate } from './format';
  import { grades } from './quality';
  import { notify } from './ui.svelte';
  import Guide from './Guide.svelte';
  import Icon from './Icon.svelte';

  let { mitraId }: { mitraId: number } = $props();

  // Setiap scan yang sudah diputuskan petugas menjadi satu contoh data latih.
  const samples = $derived(db.visits.filter(v => v.mitraId === mitraId)
    .flatMap(v => v.items.filter(i => i.photo).map((i, n) => ({ id: `${v.code}-${n + 1}`, date: v.date, photo: i.photo!, label: i.grade, guess: i.scan?.guess, light: i.scan?.light }))));
  const guessed = $derived(samples.filter(s => s.guess));
  const matched = $derived(guessed.filter(s => s.guess === s.label).length);

  function download() {
    // Nama warga sengaja tidak ikut: model hanya butuh foto dan label.
    const url = URL.createObjectURL(new Blob([JSON.stringify(samples, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `jelantara-data-scan-${mitraId}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Data scan diunduh.');
  }
</script>

<dl class="figures filled">
  <div><dt>Foto terkumpul</dt><dd>{samples.length} <span>foto</span></dd></div>
  <div><dt>Bersih, kotor, ditolak</dt><dd>{grades.map(g => samples.filter(s => s.label === g.id).length).join(' / ')}</dd></div>
  <div><dt>Scan cocok dengan petugas</dt><dd>{guessed.length ? `${matched}/${guessed.length}` : '-'}</dd></div>
</dl>

<section class="panel">
  <div class="panel-head"><h2>Data latih</h2>{#if samples.length}<button class="btn line" onclick={download}><Icon name="box" />Unduh</button>{/if}</div>
  <p>Setiap scan disimpan bersama keputusan petugas. Kalau fotonya sudah cukup banyak, data ini dipakai melatih model supaya scan bisa mengenali minyak sendiri. Sekarang scan baru membaca warna.</p>
  {#if samples.length}
    <ul class="samples">
      {#each samples as s (s.id)}
        <li><img src={s.photo} alt="Contoh {s.id}" /><span class="grade-chip grade-{s.label}">{s.label}</span><small>{fmtDate(s.date)}</small>{#if s.guess && s.guess !== s.label}<small>Scan menebak {s.guess}</small>{/if}</li>
      {/each}
    </ul>
  {:else}
    <p class="empty">Belum ada foto. Scan minyak saat menerima warga, hasilnya masuk ke sini.</p>
  {/if}
</section>

<h2>Patokan petugas</h2>
<Guide />
<p class="hint-left">Ini penyaringan awal dari tampilan luar, bukan uji laboratorium. Kadar asam tidak bisa diukur di mitra.</p>
