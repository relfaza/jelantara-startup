<script lang="ts">
  import { addDeposit } from './store.svelte';
  import { nearest } from './finder.svelte';
  import { fmt, rupiah } from './format';
  import { shrinkPhoto } from './photo';
  import { voucherFor } from './pricing';
  import { gradeOf } from './quality';
  import { notify } from './ui.svelte';
  import type { Grade, User } from './types';
  import GradePick from './GradePick.svelte';
  import Icon from './Icon.svelte';
  import Jerrycan from './Jerrycan.svelte';
  import Stepper from './Stepper.svelte';

  let { user, mitraId, onpick, onfind, onsaved }: {
    user: Extract<User, { role: 'warga' }>; mitraId: number; onpick: (id: number) => void; onfind: () => void; onsaved: () => void;
  } = $props();

  let photo = $state<string>();
  let photoError = $state('');
  let liters = $state<number | null>(1);
  let grade = $state<Grade>();
  let note = $state('');
  let error = $state('');

  const options = $derived(nearest());
  const chosen = $derived(options.find(m => m.id === mitraId)!);

  async function pickPhoto(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    photoError = '';
    try {
      photo = await shrinkPhoto(file);
    } catch {
      photoError = 'Foto tidak bisa dibuka. Coba foto lain berformat JPG atau PNG.';
    }
    input.value = '';
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!liters || liters <= 0) { error = 'Jumlah liter harus lebih dari 0.'; return; }
    if (!grade) { error = 'Pilih dulu kelas minyak yang paling mirip.'; return; }
    if (grade === 'C') { error = 'Minyak kelas C tidak diterima mitra.'; return; }
    const saved = addDeposit({ mitraId, contributor: user.name, category: user.category, liters, grade, note: note.trim(), photo });
    if (!saved) { error = 'Penyimpanan browser penuh. Coba kirim tanpa foto.'; return; }
    notify(`Titipan ${saved.code} dibuat. Antar ke ${chosen.name}.`);
    onsaved();
  }
</script>

<form class="setor" novalidate onsubmit={submit} onchange={() => error = ''}>
  <div class="setor-col">
    <section class="block">
      <h2>Foto minyaknya</h2>
      {#if photo}
        <img class="photo-preview" src={photo} alt="Pratinjau foto minyak" />
        <button type="button" class="link" onclick={() => photo = undefined}>Hapus foto</button>
      {:else}
        <p>Foto di tempat terang supaya warna dan endapannya kelihatan. Boleh dilewati.</p>
      {/if}
      <div class="photo-actions">
        <label class="btn line"><Icon name="camera" />{photo ? 'Foto ulang' : 'Ambil foto'}<input class="sr" type="file" accept="image/*" capture="environment" onchange={pickPhoto} /></label>
        <label class="btn line"><Icon name="image" />Dari galeri<input class="sr" type="file" accept="image/*" onchange={pickPhoto} /></label>
      </div>
      {#if photoError}<p class="form-error" role="alert">{photoError}</p>{/if}
    </section>

    <section class="block volume-block">
      <Jerrycan grade={grade} stock={liters ?? 0} full={user.category === 'UMKM' ? 20 : 5} limitLine={false} label="Jeriken berisi {fmt(liters ?? 0)} liter" />
      <div>
        <h2><label for="liters">Berapa liter?</label></h2>
        <Stepper id="liters" bind:value={liters} chips={user.category === 'UMKM' ? [2, 5, 10, 15] : [0.5, 1, 2, 5]} />
        <small>Kira-kira saja. Mitra mengukur ulang saat menerima.</small>
      </div>
    </section>

    <section class="block">
      <h2><label for="mitra">Titip di mitra mana?</label></h2>
      <select id="mitra" value={mitraId} onchange={(e) => onpick(Number(e.currentTarget.value))}>
        {#each options as m}<option value={m.id}>{m.name}, {fmt(m.km)} km</option>{/each}
      </select>
      <p>{chosen.kind} di {chosen.area}. Buka {chosen.hours}.</p>
      <button type="button" class="btn line" onclick={onfind}><Icon name="pin" />Cari di peta</button>
    </section>
  </div>

  <div class="setor-col">
    <fieldset class="block">
      <legend>Minyaknya mirip yang mana?</legend>
      <GradePick bind:value={grade} />
      {#if grade === 'C'}
        <p class="rejected"><b>Kelas C tidak diterima.</b> {gradeOf('C').advice}</p>
      {/if}
    </fieldset>

    <section class="block">
      <label class="field">Catatan untuk mitra (boleh kosong)
        <input bind:value={note} autocomplete="off" placeholder="Contoh: sudah disaring, diantar sore" />
      </label>
    </section>

    {#if grade && grade !== 'C' && liters && liters > 0}
      <p class="estimate"><span>Perkiraan voucher</span><strong>{rupiah(voucherFor(liters, grade))}</strong><small>Nilai contoh. Jumlah akhirnya mengikuti takaran dan kelas dari mitra.</small></p>
    {/if}
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <button class="btn big" disabled={grade === 'C'}>Buat titipan</button>
  </div>
</form>
