<script lang="ts">
  import { areas, depot, directionsUrl, distance, isOpen, mitras } from './geo';
  import { fmt } from './format';
  import type { LatLng } from './types';
  import Icon from './Icon.svelte';
  import Logo from './Logo.svelte';
  import MapView from './MapView.svelte';

  let { onstaff }: { onstaff: () => void } = $props();

  const GPS = 'Posisi saya';
  // Peta awal dibuka di sekitar kota supaya pin tidak bertumpuk.
  const core = mitras.filter(m => distance(depot, m) < 15);

  // Posisi hanya dipakai menghitung jarak di perangkat ini, tidak disimpan atau dikirim.
  let origin = $state.raw<LatLng & { name: string }>();
  let selected = $state<number>();
  let locating = $state(false);
  let error = $state('');
  let sheet: HTMLElement;

  const list = $derived(origin
    ? mitras.map(m => ({ ...m, km: distance(origin!, m) })).sort((a, b) => a.km - b.km)
    : mitras.map(m => ({ ...m, km: undefined })));
  const chosen = $derived(list.find(m => m.id === selected));
  const others = $derived(list.filter(m => m.id !== selected));

  function setOrigin(point: LatLng & { name: string }) {
    error = '';
    origin = point;
    selected = list[0].id;
    sheet.scrollTo(0, 0);
  }

  function pick(id: number) {
    selected = id;
    sheet.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function chooseArea(name: string) {
    const area = areas.find(a => a.name === name);
    if (area) setOrigin(area);
  }

  function locate() {
    error = '';
    if (!navigator.geolocation) { error = 'Browser ini tidak mendukung lokasi. Pilih daerahmu saja.'; return; }
    locating = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        locating = false;
        setOrigin({ name: GPS, lat: coords.latitude, lng: coords.longitude });
      },
      () => {
        locating = false;
        error = 'Posisi tidak ditemukan atau izinnya ditolak. Pilih daerahmu saja.';
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }
</script>

<svelte:head><title>Mitra terdekat | Jelantara</title></svelte:head>

{#snippet open(hours: string)}
  {#if isOpen(hours)}<span class="tag">Buka sampai {hours.split('-')[1]}</span>{:else}<span class="tag bad">Tutup, buka {hours}</span>{/if}
{/snippet}

<div class="cari">
  <header class="cari-top">
    <div class="brand"><Logo /><strong>Jelantara</strong></div>
    <button aria-label="Masuk petugas" title="Masuk" onclick={onstaff}><Icon name="user" /></button>
  </header>

  <MapView
    label="Peta mitra Jelantara di Yogyakarta"
    markers={mitras.map(m => ({ id: m.id, lat: m.lat, lng: m.lng, title: `${m.name}, ${m.area}` }))}
    me={origin && { ...origin, title: origin.name }}
    fit={core} {selected} onselect={pick}
  />

  <main class="sheet" bind:this={sheet}>
    {#if chosen}
      <section class="best">
        <div class="best-head">
          <div><h1>{chosen.name}</h1><p>{chosen.kind} di {chosen.area}</p></div>
          {#if chosen.km !== undefined}<strong>{fmt(chosen.km)} <span>km</span></strong>{/if}
        </div>
        {@render open(chosen.hours)}
        <a class="btn dark big" href={directionsUrl(chosen)} target="_blank" rel="noopener noreferrer">Rute ke sini</a>
        <p>Bawa saja minyaknya. Petugas yang memeriksa dan memilah.</p>
      </section>
    {:else}
      <h1>Titip minyak jelantah di mitra terdekat</h1>
    {/if}

    <div class="where">
      <button class="btn" class:big={!chosen} class:line={!!chosen} disabled={locating} onclick={locate}><Icon name="target" />{locating ? 'Mencari posisimu...' : origin?.name === GPS ? 'Perbarui posisi' : 'Pakai posisiku'}</button>
      <select aria-label="Pilih daerahmu" value={origin?.name ?? ''} onchange={(e) => chooseArea(e.currentTarget.value)}>
        <option value="" disabled>Atau pilih daerahmu</option>
        {#if origin?.name === GPS}<option>{GPS}</option>{/if}
        {#each areas as a}<option>{a.name}</option>{/each}
      </select>
    </div>
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}

    <section>
      <h2>{chosen ? 'Mitra lain' : 'Semua mitra'}</h2>
      <ul class="mitra-list">
        {#each others as m (m.id)}
          <li><button onclick={() => pick(m.id)}><span><b>{m.name}</b><small>{m.area}</small></span><span class="end">{#if m.km !== undefined}<b>{fmt(m.km)} km</b>{/if}{#if !isOpen(m.hours)}<small>Tutup</small>{/if}</span></button></li>
        {/each}
      </ul>
    </section>
    <p class="hint-left">Jarak dihitung garis lurus. Posisimu tidak disimpan atau dikirim. Lokasi mitra masih contoh.</p>
  </main>
</div>
