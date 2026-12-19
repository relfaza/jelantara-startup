<script lang="ts">
  import { areas, directionsUrl } from './geo';
  import { finder, nearest, setArea } from './finder.svelte';
  import { fmt } from './format';
  import Icon from './Icon.svelte';
  import MapPin from './MapPin.svelte';
  import MapView from './MapView.svelte';

  let { onchoose }: { onchoose: (mitraId: number) => void } = $props();

  const GPS = 'Posisi saya';
  let search = $state('');
  let selected = $state<number>();
  let locating = $state(false);
  let error = $state('');
  let list = $state<HTMLUListElement>();

  const found = $derived(nearest().filter(m => `${m.name} ${m.area} ${m.kind}`.toLowerCase().includes(search.trim().toLowerCase())));

  function pick(id: number) {
    selected = id;
    const row = list?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (list && row) list.scrollTo({ top: row.offsetTop - list.offsetTop, behavior: 'smooth' });
  }

  function locate() {
    error = '';
    if (!navigator.geolocation) { error = 'Browser ini tidak mendukung lokasi. Pilih daerahmu saja.'; return; }
    locating = true;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        locating = false;
        selected = undefined;
        finder.name = GPS;
        finder.point = { lat: coords.latitude, lng: coords.longitude };
      },
      () => {
        locating = false;
        error = 'Posisi tidak ditemukan atau izinnya ditolak. Pilih daerahmu saja.';
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }
</script>

<div class="finder">
  <div class="finder-side">
    <div class="finder-tools">
      <label class="field">Daerahmu
        <select value={finder.name} onchange={(e) => { selected = undefined; setArea(e.currentTarget.value); }}>
          {#if finder.name === GPS}<option>{GPS}</option>{/if}
          {#each areas as a}<option>{a.name}</option>{/each}
        </select>
      </label>
      <button class="btn line" disabled={locating} onclick={locate}><Icon name="target" />{locating ? 'Mencari...' : 'Pakai posisiku'}</button>
      <label class="search"><Icon name="search" /><input type="search" aria-label="Cari mitra" placeholder="Cari nama atau daerah" bind:value={search} /></label>
    </div>
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <ul class="finder-list" bind:this={list}>
      {#each found as m, i (m.id)}
        <li data-id={m.id} class:selected={m.id === selected}>
          <button class="finder-row" aria-pressed={m.id === selected} onclick={() => pick(m.id)}>
            <span><b>{m.name}</b><small>{m.kind}, {m.area}</small><small>Buka {m.hours}</small></span>
            <span class="km">{fmt(m.km)} km{#if i === 0 && !search}<i>Terdekat</i>{/if}</span>
          </button>
          {#if m.id === selected || (i === 0 && !selected)}
            <div class="finder-actions">
              <button class="btn" onclick={() => onchoose(m.id)}>Titip di sini</button>
              <a class="btn line" href={directionsUrl(m)} target="_blank" rel="noopener noreferrer"><MapPin />Rute</a>
            </div>
          {/if}
        </li>
      {:else}
        <li class="empty">Tidak ada mitra yang cocok dengan “{search}”.</li>
      {/each}
    </ul>
  </div>
  <MapView
    label="Peta mitra Jelantara di Yogyakarta"
    markers={found.map(m => ({ id: m.id, lat: m.lat, lng: m.lng, title: `${m.name}, ${m.area}` }))}
    me={{ ...finder.point, title: finder.name }}
    {selected} onselect={pick}
  />
</div>
<p class="hint-left">Jarak dihitung garis lurus. Posisimu hanya dipakai di HP ini, tidak dikirim ke siapa pun. Lokasi mitra masih contoh untuk demo.</p>
