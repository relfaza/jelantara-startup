<script lang="ts">
  import { points, deposits, pickups, offers, addDeposit, addPickup, updatePickup, scheduleOffer, completeOffer, resetDemo, logout, PICKUP_THRESHOLD } from './store.svelte';
  import { fmt, fmtDate } from './format';
  import { modal, notify } from './ui.svelte';
  import type { CollectionPoint, Pickup } from './types';
  import Icon, { type IconName } from './Icon.svelte';
  import Jerrycan from './Jerrycan.svelte';
  import Logo from './Logo.svelte';
  import MapPin from './MapPin.svelte';
  import OfferCard from './OfferCard.svelte';
  import Steps from './Steps.svelte';

  type Page = 'Ringkasan' | 'Setoran' | 'Titik Pengumpulan' | 'Penjemputan' | 'Laporan';

  const nav: { page: Page; short: string; icon: IconName; intro: string }[] = [
    { page: 'Ringkasan', short: 'Ringkasan', icon: 'home', intro: 'Kondisi minyak jelantah di semua titik komunitas.' },
    { page: 'Setoran', short: 'Setoran', icon: 'drop', intro: 'Catatan setoran dari rumah tangga dan UMKM.' },
    { page: 'Titik Pengumpulan', short: 'Titik', icon: 'pin', intro: 'Tempat warga dan UMKM menyetor minyak jelantah.' },
    { page: 'Penjemputan', short: 'Jemput', icon: 'truck', intro: 'Permintaan pengambilan stok dari titik pengumpulan.' },
    { page: 'Laporan', short: 'Laporan', icon: 'chart', intro: 'Rekap volume setiap titik, siap dicetak.' }
  ];

  let active = $state<Page>('Ringkasan');
  let showDeposit = $state(false);
  let formError = $state('');
  let contributor = $state('');
  let liters = $state<number | null>(1);
  let category = $state<'Rumah tangga' | 'UMKM'>('Rumah tangga');
  let selectedPoint = $state(1);
  let search = $state('');
  let targets = $state<Record<number, number>>({});

  const current = $derived(nav.find(n => n.page === active)!);
  const totalLiters = $derived(points.reduce((sum, p) => sum + p.stock, 0));
  const totalDeposits = $derived(deposits.reduce((sum, d) => sum + d.liters, 0));
  const openOffers = $derived(offers.filter(o => o.status !== 'Selesai'));
  const newOffers = $derived(offers.filter(o => o.status === 'Menunggu').length);
  const openPickups = $derived(pickups.filter(p => p.status !== 'Selesai'));
  const donePickups = $derived(pickups.filter(p => p.status === 'Selesai').length);
  const fullPoints = $derived(points.filter(p => p.stock >= PICKUP_THRESHOLD).length);
  const filteredPoints = $derived(points.filter(p => `${p.name} ${p.area}`.toLowerCase().includes(search.trim().toLowerCase())));
  const report = $derived(points.map(p => ({
    ...p,
    total: deposits.filter(d => d.pointId === p.id).reduce((sum, d) => sum + d.liters, 0)
  })));

  // Dihitung dari stok juga, agar data lama di browser tetap tampil konsisten.
  const needsPickup = (p: CollectionPoint) => p.stock >= PICKUP_THRESHOLD || p.status === 'Perlu dijemput';
  const hasOpenPickup = (p: CollectionPoint) => openPickups.some(x => x.pointId === p.id);

  function go(page: Page) {
    active = page;
    window.scrollTo(0, 0);
  }

  function openDeposit(pointId?: number) {
    if (pointId) selectedPoint = pointId;
    formError = '';
    showDeposit = true;
  }

  function saveDeposit(event: SubmitEvent) {
    event.preventDefault();
    if (!contributor.trim()) { formError = 'Isi nama penyetor dulu.'; return; }
    if (!liters || liters <= 0) { formError = 'Jumlah liter harus lebih dari 0.'; return; }
    addDeposit({ pointId: selectedPoint, contributor: contributor.trim(), liters: Number(liters), category });
    contributor = ''; liters = 1; showDeposit = false;
    notify('Setoran berhasil dicatat.');
  }

  function requestPickup(point: CollectionPoint) {
    if (point.stock <= 0) { notify('Stok titik ini masih kosong.'); return; }
    if (hasOpenPickup(point)) { notify('Masih ada permintaan penjemputan aktif untuk titik ini.'); return; }
    addPickup(point.id);
    notify('Permintaan penjemputan dibuat.');
  }

  function advancePickup(pickup: Pickup) {
    if (pickup.status === 'Menunggu') {
      updatePickup(pickup.id, 'Dijadwalkan');
      notify('Penjemputan dijadwalkan.');
    } else {
      updatePickup(pickup.id, 'Selesai');
      notify('Penjemputan selesai. Stok titik diperbarui.');
    }
  }

  function reset() {
    if (confirm('Kembalikan seluruh data demo ke kondisi awal?')) {
      resetDemo();
      notify('Data demo direset.');
    }
  }

  // Sementara: tautan Google Maps dipasang setelah lokasi tiap titik tersedia.
  function openMap(name: string) {
    notify(`Lokasi ${name} di Google Maps segera hadir.`);
  }

  function accept(id: number) {
    scheduleOffer(id);
    notify('Setoran diterima dan dijadwalkan.');
  }

  function finish(id: number, pointId: number) {
    completeOffer(id, pointId);
    notify('Minyak diterima. Stok titik bertambah.');
  }
</script>

<svelte:head><title>{active} | Jelantara</title></svelte:head>

{#snippet brand()}
  <div class="brand"><Logo /><strong>Jelantara</strong></div>
{/snippet}

{#snippet demoNote()}
  <div class="demo-note">
    <p><b>Mode demo.</b> Data hanya tersimpan di browser ini dan belum terhubung ke mitra pengumpul.</p>
    <button onclick={reset}>Reset data demo</button><br />
    <button onclick={logout}>Ganti pengguna</button>
  </div>
{/snippet}

{#snippet mapButton(name: string)}
  <button class="map-btn" title="Lihat lokasi" aria-label="Lihat lokasi {name} di Google Maps" onclick={() => openMap(name)}><MapPin /></button>
{/snippet}

{#snippet pickupRow(p: Pickup)}
  <li class="pickup">
    {@render mapButton(p.pointName)}
    <div class="row-main"><b>{p.pointName}</b><small>Diajukan {fmtDate(p.date)}</small></div>
    <strong class="volume">{fmt(p.liters)} L</strong>
    <Steps status={p.status} />
    {#if p.status !== 'Selesai'}
      <button class="btn line" onclick={() => advancePickup(p)}>{p.status === 'Menunggu' ? 'Jadwalkan' : 'Tandai selesai'}</button>
    {/if}
  </li>
{/snippet}

<aside class="sidebar">
  {@render brand()}
  <nav aria-label="Menu utama">
    {#each nav as item}
      <button aria-current={active === item.page ? 'page' : undefined} onclick={() => go(item.page)}><Icon name={item.icon} />{item.page}{#if item.page === 'Setoran' && newOffers}<span class="badge" aria-label="{newOffers} setoran baru">{newOffers}</span>{/if}</button>
    {/each}
  </nav>
  {@render demoNote()}
</aside>

<div class="mobile-top">{@render brand()}<span class="tag warn">Demo</span></div>

<main>
  <header class="page-head">
    <div><h1>{active}</h1><p>{current.intro}</p></div>
    <button class="btn" onclick={() => openDeposit()}><Icon name="plus" />Catat setoran</button>
  </header>

  {#if active === 'Ringkasan'}
    {#if newOffers}
      <div class="incoming"><p><b>{newOffers} setoran baru</b> dari warga dan UMKM menunggu diterima.</p><button class="btn" onclick={() => go('Setoran')}>Lihat setoran</button></div>
    {/if}
    <section class="hero">
      <div class="hero-text">
        <h2>Stok terkumpul</h2>
        <p class="hero-number">{fmt(totalLiters)} <span>liter</span></p>
        <p>
          {#if fullPoints}
            {fullPoints} dari {points.length} titik sudah mencapai batas jemput {PICKUP_THRESHOLD} liter.
          {:else}
            Belum ada titik yang mencapai batas jemput {PICKUP_THRESHOLD} liter.
          {/if}
        </p>
        <button class="btn dark" onclick={() => go('Titik Pengumpulan')}>Lihat semua titik</button>
      </div>
      <div class="hero-cans">
        <ul>
          {#each points as point}
            <li>
              <Jerrycan stock={point.stock} label="Stok {point.name}: {fmt(point.stock)} liter" />
              <strong>{fmt(point.stock)} L</strong><span>{point.name}</span>
            </li>
          {/each}
        </ul>
        <p class="hint">Garis putus-putus menandai batas jemput {PICKUP_THRESHOLD} liter.</p>
      </div>
    </section>

    <dl class="figures">
      <div><dt>Setoran tercatat</dt><dd>{fmt(totalDeposits)} <span>liter</span></dd></div>
      <div><dt>Titik pengumpulan</dt><dd>{points.length} <span>titik</span></dd></div>
      <div><dt>Penjemputan aktif</dt><dd>{openPickups.length} <span>permintaan</span></dd></div>
    </dl>

    <div class="two-col">
      <section class="panel">
        <div class="panel-head"><h2>Penjemputan aktif</h2><button class="link" onclick={() => go('Penjemputan')}>Lihat semua</button></div>
        {#if openPickups.length}
          <ul class="rows">{#each openPickups.slice(0, 3) as p (p.id)}{@render pickupRow(p)}{/each}</ul>
        {:else}
          <p class="empty">Tidak ada penjemputan yang berjalan. Ajukan dari halaman Titik Pengumpulan.</p>
        {/if}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Setoran terbaru</h2><button class="link" onclick={() => go('Setoran')}>Lihat semua</button></div>
        {#if deposits.length}
          <ul class="rows">
            {#each deposits.slice(0, 5) as d (d.id)}
              <li>
                <span class="row-icon"><Icon name="drop" /></span>
                <div class="row-main"><b>{d.contributor}</b><small>{d.pointName}, {d.category}</small></div>
                <strong class="volume">+{fmt(d.liters)} L</strong>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="empty">Belum ada setoran. Catat setoran pertama lewat tombol di atas.</p>
        {/if}
      </section>
    </div>

  {:else if active === 'Setoran'}
    <section>
      <div class="panel-head"><h2>Masuk dari warga dan UMKM</h2></div>
      {#if openOffers.length}
        <div class="offers">
          {#each openOffers as offer (offer.id)}
            <OfferCard {offer} showOwner>
              {#snippet actions()}
                {#if offer.status === 'Menunggu'}
                  <button class="btn" onclick={() => accept(offer.id)}>Terima dan jadwalkan</button>
                {:else}
                  {#if offer.method === 'Dijemput'}
                    <label>Simpan ke titik
                      <select value={targets[offer.id] ?? points[0].id} onchange={(e) => targets[offer.id] = Number(e.currentTarget.value)}>
                        {#each points as p}<option value={p.id}>{p.name}</option>{/each}
                      </select>
                    </label>
                  {/if}
                  <button class="btn" onclick={() => finish(offer.id, offer.pointId ?? targets[offer.id] ?? points[0].id)}>Minyak diterima</button>
                {/if}
              {/snippet}
            </OfferCard>
          {/each}
        </div>
      {:else}
        <p class="empty">Tidak ada setoran yang menunggu.</p>
      {/if}
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Riwayat setoran</h2></div>
      {#if deposits.length}
        <table>
          <thead><tr><th>Penyetor</th><th>Tanggal</th><th>Titik pengumpulan</th><th>Kategori</th><th class="num">Volume</th></tr></thead>
          <tbody>
            {#each deposits as d (d.id)}
              <tr>
                <td><b>{d.contributor}</b></td>
                <td data-label="Tanggal">{fmtDate(d.date)}</td>
                <td data-label="Titik">{d.pointName}</td>
                <td data-label="Kategori"><span class="tag" class:warn={d.category === 'UMKM'}>{d.category}</span></td>
                <td class="num" data-label="Volume"><b>{fmt(d.liters)} L</b></td>
              </tr>
            {/each}
          </tbody>
        </table>
      {:else}
        <p class="empty">Belum ada data setoran.</p>
      {/if}
    </section>

  {:else if active === 'Titik Pengumpulan'}
    <label class="search"><Icon name="search" /><input type="search" aria-label="Cari titik" placeholder="Cari nama titik atau wilayah" bind:value={search} /></label>
    <div class="point-grid">
      {#each filteredPoints as point (point.id)}
        <article class="point">
          <div class="point-art"><Jerrycan stock={point.stock} label="Jerigen berisi {fmt(point.stock)} liter" /></div>
          <div class="point-body">
            <span class="tag" class:warn={needsPickup(point)}>{needsPickup(point) ? 'Perlu dijemput' : 'Aktif'}</span>
            <div class="point-title">
              <div><h2>{point.name}</h2><p>{point.area}, {point.partner}</p></div>
              {@render mapButton(point.name)}
            </div>
            <p class="point-stock">{fmt(point.stock)} <span>liter</span></p>
            {#if hasOpenPickup(point)}
              <button class="btn line" onclick={() => go('Penjemputan')}>Lihat penjemputan</button>
            {:else}
              <button class="btn" onclick={() => requestPickup(point)}>Ajukan penjemputan</button>
            {/if}
            <button class="btn line" onclick={() => openDeposit(point.id)}>Catat setoran di sini</button>
          </div>
        </article>
      {/each}
    </div>
    {#if filteredPoints.length === 0}<p class="empty">Tidak ada titik yang cocok dengan “{search}”.</p>{/if}

  {:else if active === 'Penjemputan'}
    <section class="panel">
      {#if pickups.length}
        <ul class="rows wide">{#each pickups as p (p.id)}{@render pickupRow(p)}{/each}</ul>
      {:else}
        <p class="empty">Belum ada permintaan penjemputan.</p>
      {/if}
    </section>

  {:else}
    <dl class="figures filled">
      <div><dt>Setoran tercatat</dt><dd>{fmt(totalDeposits)} <span>liter</span></dd></div>
      <div><dt>Stok di titik</dt><dd>{fmt(totalLiters)} <span>liter</span></dd></div>
      <div><dt>Penjemputan selesai</dt><dd>{donePickups} <span>kali</span></dd></div>
    </dl>
    <section class="panel">
      <div class="panel-head"><h2>Rekap per titik</h2><button class="btn line" onclick={() => window.print()}><Icon name="print" />Cetak laporan</button></div>
      <table>
        <thead><tr><th>Nama titik</th><th>Wilayah</th><th class="num">Total setoran</th><th class="num">Stok saat ini</th></tr></thead>
        <tbody>
          {#each report as p (p.id)}
            <tr>
              <td><b>{p.name}</b></td>
              <td data-label="Wilayah">{p.area}</td>
              <td class="num" data-label="Total setoran">{fmt(p.total)} L</td>
              <td class="num" data-label="Stok saat ini"><b>{fmt(p.stock)} L</b></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </section>
  {/if}

  <footer>{@render demoNote()}<p>© 2026 Jelantara. Prototipe hackathon.</p></footer>
</main>

<nav class="bottom-nav" aria-label="Menu utama">
  {#each nav as item}
    <button aria-current={active === item.page ? 'page' : undefined} onclick={() => go(item.page)}><Icon name={item.icon} />{item.short}{#if item.page === 'Setoran' && newOffers}<span class="badge" aria-label="{newOffers} setoran baru">{newOffers}</span>{/if}</button>
  {/each}
</nav>

{#if showDeposit}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <dialog use:modal aria-labelledby="deposit-title" onclose={() => showDeposit = false} onclick={(e) => { if (e.target === e.currentTarget) showDeposit = false; }}>
    <form novalidate onsubmit={saveDeposit}>
      <div class="panel-head">
        <h2 id="deposit-title">Catat setoran</h2>
        <button type="button" class="close" aria-label="Tutup" onclick={() => showDeposit = false}><Icon name="close" /></button>
      </div>
      <fieldset class="choice">
        <legend>Setoran dari</legend>
        <label><input type="radio" value="Rumah tangga" bind:group={category} /><span>Rumah tangga</span></label>
        <label><input type="radio" value="UMKM" bind:group={category} /><span>UMKM</span></label>
      </fieldset>
      <label>Nama penyetor
        <input bind:value={contributor} autocomplete="off" placeholder={category === 'UMKM' ? 'Contoh: Warung Berkah' : 'Contoh: Ibu Rina'} />
      </label>
      <label>Titik pengumpulan
        <select bind:value={selectedPoint}>
          {#each points as p}<option value={p.id}>{p.name}, {p.area}</option>{/each}
        </select>
      </label>
      <label>Volume (liter)
        <input type="number" inputmode="decimal" min="0.1" step="0.1" bind:value={liters} />
      </label>
      {#if formError}<p class="form-error" role="alert">{formError}</p>{/if}
      <div class="form-actions">
        <button type="button" class="btn line" onclick={() => showDeposit = false}>Batal</button>
        <button class="btn">Simpan setoran</button>
      </div>
    </form>
  </dialog>
{/if}

