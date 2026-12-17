<script lang="ts">
  import { points, addOffer } from './store.svelte';
  import { mapsUrl } from './format';
  import { notify } from './ui.svelte';
  import { qualities } from './quality';
  import type { Offer, Quality, User } from './types';
  import Icon from './Icon.svelte';
  import Jar from './Jar.svelte';
  import Jerrycan from './Jerrycan.svelte';
  import MapPin from './MapPin.svelte';

  let { user, onsaved }: { user: Extract<User, { role: 'warga' }>; onsaved: () => void } = $props();

  let photo = $state<string>();
  let photoError = $state('');
  let liters = $state<number | null>(2);
  let quality = $state<Quality>();
  let method = $state<Offer['method']>('Dijemput');
  let pointId = $state(points[0]?.id);
  let location = $state<Offer['location']>();
  let locating = $state(false);
  let locationError = $state('');
  let address = $state('');
  let note = $state('');
  let error = $state('');

  // Foto dikecilkan dulu agar muat di penyimpanan browser.
  async function pickPhoto(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    photoError = '';
    try {
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 900 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
      photo = canvas.toDataURL('image/jpeg', 0.72);
    } catch {
      photoError = 'Foto tidak bisa dibuka. Coba foto lain berformat JPG atau PNG.';
    }
    input.value = '';
  }

  function shareLocation() {
    locationError = '';
    if (!navigator.geolocation) { locationError = 'Browser ini tidak mendukung lokasi. Tulis alamatnya saja.'; return; }
    locating = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        location = { lat: coords.latitude, lng: coords.longitude, accuracy: Math.round(coords.accuracy) };
        locating = false;
      },
      (problem) => {
        locating = false;
        locationError = problem.code === problem.PERMISSION_DENIED
          ? 'Izin lokasi ditolak. Izinkan lokasi di pengaturan browser, atau tulis alamatnya saja.'
          : 'Lokasi belum ditemukan. Nyalakan GPS lalu coba lagi, atau tulis alamatnya saja.';
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  function step(amount: number) {
    liters = Math.max(0.5, Math.round(((liters ?? 0) + amount) * 10) / 10);
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const pickup = method === 'Dijemput';
    if (!liters || liters <= 0) { error = 'Jumlah liter harus lebih dari 0.'; return; }
    if (!quality) { error = 'Pilih dulu kualitas minyak yang paling mirip.'; return; }
    if (pickup && !location && !address.trim()) { error = 'Bagikan lokasi atau tulis alamat penjemputan.'; return; }
    const saved = addOffer({
      contributor: user.name, category: user.category, liters, quality, method, photo,
      pointId: pickup ? undefined : pointId,
      location: pickup ? location : undefined,
      address: pickup ? address.trim() : '',
      note: note.trim()
    });
    if (!saved) { error = 'Penyimpanan browser penuh. Coba kirim tanpa foto.'; return; }
    notify('Setoran terkirim ke pengepul.');
    onsaved();
  }
</script>

<form class="setor" novalidate onsubmit={submit}>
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
      <Jerrycan stock={liters ?? 0} full={20} limitLine={false} label="Jerigen berisi {liters ?? 0} liter" />
      <div>
        <h2><label for="liters">Berapa liter?</label></h2>
        <div class="stepper">
          <button type="button" aria-label="Kurangi setengah liter" onclick={() => step(-0.5)}>−</button>
          <input id="liters" type="number" inputmode="decimal" min="0.1" step="0.1" bind:value={liters} />
          <button type="button" aria-label="Tambah setengah liter" onclick={() => step(0.5)}>+</button>
        </div>
        <div class="chips">
          {#each [1, 2, 5, 10] as amount}<button type="button" aria-pressed={liters === amount} onclick={() => liters = amount}>{amount} L</button>{/each}
        </div>
        <small>Satu botol air besar kira-kira 1,5 liter.</small>
      </div>
    </section>
  </div>

  <div class="setor-col">
    <fieldset class="block">
      <legend>Minyaknya mirip yang mana?</legend>
      <div class="quality-pick">
        {#each qualities as q}
          <label><input type="radio" name="quality" value={q.id} bind:group={quality} /><span><Jar quality={q.id} /><span><b>{q.id}</b><small>{q.look}</small></span></span></label>
        {/each}
      </div>
    </fieldset>

    <section class="block">
      <fieldset class="choice">
        <legend>Cara setor</legend>
        <label><input type="radio" name="method" value="Dijemput" bind:group={method} /><span>Minta dijemput</span></label>
        <label><input type="radio" name="method" value="Diantar" bind:group={method} /><span>Antar ke titik</span></label>
      </fieldset>
      {#if method === 'Dijemput'}
        <button type="button" class="btn line share" disabled={locating} onclick={shareLocation}>
          <MapPin />{locating ? 'Mencari lokasi...' : location ? 'Perbarui lokasi' : 'Bagikan lokasi saya'}
        </button>
        {#if location}
          <p class="located">Lokasi tersimpan{location.accuracy ? `, akurasi sekitar ${location.accuracy} m` : ''}. <a href={mapsUrl(location)} target="_blank" rel="noopener noreferrer">Cek di Google Maps</a></p>
        {/if}
        {#if locationError}<p class="form-error" role="alert">{locationError}</p>{/if}
        <label class="field">Alamat atau patokan
          <input bind:value={address} autocomplete="off" placeholder="Contoh: sebelah masjid, pagar hijau" />
        </label>
      {:else}
        <label class="field">Titik tujuan
          <select bind:value={pointId}>{#each points as p}<option value={p.id}>{p.name}, {p.area}</option>{/each}</select>
        </label>
      {/if}
      <label class="field">Catatan untuk pengepul (boleh kosong)
        <input bind:value={note} autocomplete="off" placeholder="Contoh: sudah disaring, ada sore hari" />
      </label>
    </section>

    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <button class="btn big">Kirim setoran</button>
  </div>
</form>
