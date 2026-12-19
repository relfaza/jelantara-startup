<script lang="ts">
  import { receive } from './store.svelte';
  import { fmt, rupiah } from './format';
  import { voucherFor } from './pricing';
  import { gradeOf, rejectReasons } from './quality';
  import type { Grade, Item, Scan, Source, Visit } from './types';
  import GradePick from './GradePick.svelte';
  import Icon from './Icon.svelte';
  import ScanDialog from './ScanDialog.svelte';
  import Stepper from './Stepper.svelte';

  let { mitraId, mitraName, ondone }: { mitraId: number; mitraName: string; ondone: (visit: Visit) => void } = $props();

  let source = $state<Source>('Rumah tangga');
  let contributor = $state('');
  let items = $state.raw<Item[]>([]);

  // Wadah yang sedang diperiksa
  let liters = $state<number | null>(1);
  let grade = $state<Grade>();
  let reason = $state(rejectReasons[0]);
  let photo = $state<string>();
  let scan = $state.raw<Scan>();

  let scanning = $state(false);
  let error = $state('');
  const own = $derived(source === 'Dapur mitra');

  /** Memasukkan wadah yang sedang diperiksa ke daftar. */
  function addItem() {
    if (!liters || liters <= 0) { error = 'Takaran harus lebih dari 0 liter.'; return false; }
    if (!grade) { error = 'Tentukan dulu: minyak bersih, kotor, atau ditolak.'; return false; }
    items = [...items, { grade, liters, photo, scan, reason: grade === 'C' ? reason : undefined }];
    liters = 1; grade = undefined; photo = undefined; scan = undefined; error = '';
    return true;
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!own && !contributor.trim()) { error = 'Isi nama pembawa minyak dulu.'; return; }
    // Wadah terakhir ikut tersimpan; kalau belum disentuh dan daftar sudah terisi, lewati.
    if ((!items.length || grade || photo) && !addItem()) return;
    const visit = receive(mitraId, own ? `Dapur ${mitraName}` : contributor.trim(), source, items);
    if (!visit) { error = 'Penyimpanan browser penuh. Unduh data scan, lalu reset data demo.'; return; }
    items = []; contributor = ''; error = '';
    ondone(visit);
  }
</script>

<form class="setor" novalidate onsubmit={submit} onchange={() => error = ''}>
  <div class="setor-col">
    <section class="block">
      <fieldset class="choice three">
        <legend>Minyak dari</legend>
        <label><input type="radio" value="Rumah tangga" bind:group={source} /><span>Warga</span></label>
        <label><input type="radio" value="UMKM" bind:group={source} /><span>UMKM</span></label>
        <label><input type="radio" value="Dapur mitra" bind:group={source} /><span>Dapur sendiri</span></label>
      </fieldset>
      {#if !own}<label class="field">{source === 'UMKM' ? 'Nama usaha' : 'Nama warga'}<input bind:value={contributor} autocomplete="off" placeholder={source === 'UMKM' ? 'Contoh: Katering Ayu' : 'Contoh: Ibu Rina'} /></label>{/if}
    </section>

    <section class="block scan-block">
      <h2>Wadah {items.length + 1}</h2>
      {#if photo}
        <div class="scanned">
          <img src={photo} alt="Hasil scan wadah ini" />
          <div><b>{scan?.guess ? `Mirip ${gradeOf(scan.guess).name.toLowerCase()}` : 'Warna tidak dikenali'}</b><button type="button" class="link" onclick={() => scanning = true}>Scan ulang</button></div>
        </div>
      {:else}
        <p>Scan dulu, lalu cocokkan dengan mata.</p>
        <button type="button" class="btn dark big" onclick={() => scanning = true}><Icon name="scan" />Scan minyak</button>
      {/if}
      <div class="field"><label for="liters">Takaran (liter)</label><div><Stepper id="liters" bind:value={liters} /></div></div>
    </section>
  </div>

  <div class="setor-col">
    <section class="block">
      <fieldset class="plain">
        <legend>Keputusan petugas</legend>
        <GradePick bind:value={grade} guess={scan?.guess} />
      </fieldset>
      {#if grade === 'C'}
        <label class="field">Alasan ditolak<select bind:value={reason}>{#each rejectReasons as r}<option>{r}</option>{/each}</select></label>
      {/if}
      <button type="button" class="btn line" onclick={addItem}><Icon name="plus" />Simpan, periksa wadah lain</button>
    </section>

    {#if items.length}
      <section class="block">
        <h2>Sudah dipilah</h2>
        <ul class="sorted">
          {#each items as item, i}
            <li><span class="grade-chip grade-{item.grade}">{item.grade}</span><b>{gradeOf(item.grade).name}</b><span>{fmt(item.liters)} L</span><button type="button" class="close" aria-label="Hapus wadah {i + 1}" onclick={() => items = items.filter((_, n) => n !== i)}><Icon name="close" /></button></li>
          {/each}
        </ul>
        {#if !own}<p>Voucher sejauh ini {rupiah(voucherFor(items))}</p>{/if}
      </section>
    {/if}

    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <button class="btn big">{own ? 'Selesai dan catat' : 'Selesai, buat laporan warga'}</button>
  </div>
</form>

{#if scanning}
  <ScanDialog
    onclose={() => scanning = false}
    onresult={(image, result) => { photo = image; scan = result; scanning = false; error = ''; }}
  />
{/if}
