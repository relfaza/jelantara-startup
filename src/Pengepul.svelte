<script lang="ts">
  import { db, stockOf, isReady, readyMitras, activeRoute, startRoute, skipStop, finishRoute, readReport, shipBatch, estimate } from './store.svelte';
  import { depot, directionsUrl, distance, mitraOf, mitras, orderStops, routeLength, routeUrl } from './geo';
  import { fmt, fmtDate, kg, rupiah } from './format';
  import { AUTO_PICKUP, TRANSPORT, price } from './pricing';
  import { gradeOf } from './quality';
  import { notify } from './ui.svelte';
  import type { Batch, Liters, Report } from './types';
  import Icon from './Icon.svelte';
  import Jerrycan from './Jerrycan.svelte';
  import MapPin from './MapPin.svelte';
  import MapView, { type Marker } from './MapView.svelte';
  import Shell, { type NavItem } from './Shell.svelte';
  import WeighDialog from './WeighDialog.svelte';

  let active = $state('Ringkasan');
  let search = $state('');
  let selected = $state<number>();
  let weighing = $state<number>();
  // Pilihan rute: bawaannya semua titik yang siap, lalu bisa ditambah atau dikurangi.
  let added = $state<number[]>([]);
  let removed = $state<number[]>([]);

  // Peta ringkasan dibuka di sekitar kota supaya pin tidak bertumpuk.
  const core = mitras.filter(m => distance(depot, m) < 15);
  const both = (l: Liters) => l.A + l.B;
  const stocks = $derived(mitras.map(m => ({ ...m, stock: stockOf(m.id), ready: isReady(m.id) })));
  const held = $derived(stocks.reduce((sum, m) => sum + both(m.stock), 0));
  const ready = $derived(readyMitras());
  const route = $derived(activeRoute());
  const picked = $derived(stocks.filter(m => both(m.stock) > 0 && (m.ready ? !removed.includes(m.id) : added.includes(m.id))));
  const plan = $derived(orderStops(picked.map(m => m.id)));
  const planLiters = $derived(picked.reduce((sum, m) => sum + both(m.stock), 0));
  const planPay = $derived(picked.reduce((sum, m) => sum + estimate(m.id).total, 0));
  const stops = $derived(route?.stops.map(s => ({ ...s, mitra: mitraOf(s.mitraId) })) ?? []);
  const next = $derived(stops.find(s => s.status === 'Menunggu'));
  const inStore = $derived(db.batches.filter(b => b.status === 'Di gudang'));
  const found = $derived(stocks.filter(m => `${m.name} ${m.area} ${m.kind}`.toLowerCase().includes(search.trim().toLowerCase())));

  const unread = $derived(db.reports.filter(r => !r.read));

  const visits = $derived(db.routes.flatMap(r => r.stops.filter(s => s.status === 'Selesai')));
  const collected = $derived(visits.reduce((sum, s) => ({ A: sum.A + s.liters!.A, B: sum.B + s.liters!.B }), { A: 0, B: 0 }));
  const paid = $derived(visits.reduce((sum, s) => sum + s.payment!.total, 0));
  const sales = $derived(collected.A * price.A.sell + collected.B * price.B.sell);
  const transport = $derived(both(collected) * TRANSPORT);
  const perMitra = $derived(stocks.map(m => {
    const own = visits.filter(s => s.mitraId === m.id);
    return { ...m, liters: own.reduce((sum, s) => sum + both(s.liters!), 0), paid: own.reduce((sum, s) => sum + s.payment!.total, 0) };
  }));

  const overview = $derived<Marker[]>(stocks.map(m => ({ id: m.id, lat: m.lat, lng: m.lng, title: `${m.name}, ${fmt(both(m.stock))} liter`, text: String(Math.round(both(m.stock))), tone: m.ready ? 'ready' : undefined })));
  const planMarkers = $derived<Marker[]>(stocks.map(m => {
    const order = plan.findIndex(p => p.id === m.id);
    return { id: m.id, lat: m.lat, lng: m.lng, title: m.name, text: order < 0 ? '' : String(order + 1), tone: order < 0 ? undefined : 'ready' };
  }));
  const routeMarkers = $derived<Marker[]>(stops.map((s, i) => ({ id: s.mitraId, lat: s.mitra.lat, lng: s.mitra.lng, title: s.mitra.name, text: String(i + 1), tone: s.status === 'Menunggu' ? 'ready' : 'done' })));

  const nav = $derived<NavItem[]>([
    { page: 'Ringkasan', icon: 'home', intro: 'Minyak yang sedang tersimpan di semua mitra Yogyakarta.', badge: unread.length },
    { page: 'Rute jemput', short: 'Rute', icon: 'truck', intro: 'Gabungkan titik yang berdekatan dalam sekali jalan.', badge: route ? 0 : ready.length },
    { page: 'Batch', icon: 'box', intro: 'Minyak di gudang, bersih dan kotor terpisah, tercatat asalnya.', badge: inStore.length },
    { page: 'Mitra', icon: 'store', intro: 'Isi jeriken di setiap titik titip.' },
    { page: 'Laporan', icon: 'chart', intro: 'Volume, pembayaran, dan perkiraan margin.' }
  ]);

  function toggle(id: number) {
    const flip = (list: number[]) => list.includes(id) ? list.filter(x => x !== id) : [...list, id];
    if (isReady(id)) removed = flip(removed);
    else if (both(stockOf(id)) > 0) added = flip(added);
  }

  function start() {
    startRoute(picked.map(m => m.id));
    added = []; removed = [];
    notify('Rute dimulai. Mitra melihat kurir sedang di jalan.');
  }

  function finish() {
    const made = finishRoute();
    notify(made.length ? `Batch ${made.map(b => b.code).join(' dan ')} terbentuk.` : 'Rute ditutup tanpa minyak.');
    if (made.length) active = 'Batch';
  }

  function ship(batch: Batch) {
    shipBatch(batch.id);
    notify(`Batch ${batch.code} ditandai terkirim.`);
  }
</script>

{#snippet reportRow(r: Report)}
  <li class="report">
    <div class="row-main"><b>{mitraOf(r.mitraId).name}</b><small>{fmtDate(r.date)} {r.time}, {r.visits} kedatangan{r.rejected ? `, ditolak ${fmt(r.rejected)} L` : ''}</small>{#if r.note}<small>“{r.note}”</small>{/if}</div>
    <dl><div><dt>Bersih</dt><dd>{fmt(r.liters.A)} L</dd></div><div><dt>Kotor</dt><dd>{fmt(r.liters.B)} L</dd></div></dl>
    {#if r.pickup}<span class="tag warn">Minta dijemput</span>{/if}
    {#if !r.read}<button class="btn line" onclick={() => readReport(r.id)}>Tandai dibaca</button>{/if}
  </li>
{/snippet}

<Shell {nav} bind:active who="Pengumpul" tone="pengepul">
  {#if active === 'Ringkasan'}
    {#if unread.length}
      <section class="panel inbox">
        <h2>Laporan baru dari mitra</h2>
        <ul class="rows">{#each unread as r (r.id)}{@render reportRow(r)}{/each}</ul>
      </section>
    {/if}
    <section class="hero map-hero">
      <div class="hero-text">
        <h2>Stok di mitra</h2>
        <p class="hero-number">{fmt(held)} <span>liter</span></p>
        {#if route}
          <p>Rute {route.code} sedang berjalan, {stops.filter(s => s.status !== 'Menunggu').length} dari {stops.length} titik selesai.</p>
          <button class="btn dark" onclick={() => active = 'Rute jemput'}>Lanjutkan rute</button>
        {:else}
          <p>{ready.length ? `${ready.length} dari ${mitras.length} mitra siap dijemput.` : 'Belum ada mitra yang siap dijemput.'}</p>
          <button class="btn dark" onclick={() => active = 'Rute jemput'}>Susun rute jemput</button>
        {/if}
      </div>
      <div>
        <MapView label="Peta stok mitra di Yogyakarta" markers={overview} fit={core} {selected} onselect={(id) => selected = id} />
        <p class="hint">{#if selected}<b>{mitraOf(selected).name}</b>: bersih {fmt(stockOf(selected).A)} L, kotor {fmt(stockOf(selected).B)} L.{:else}Angka di pin adalah liter, kuning berarti siap dijemput. Perkecil peta untuk melihat Kulon Progo dan Gunungkidul.{/if}</p>
      </div>
    </section>
    <dl class="figures">
      <div><dt>Mitra aktif</dt><dd>{mitras.length} <span>titik</span></dd></div>
      <div><dt>Sudah dijemput</dt><dd>{fmt(both(collected))} <span>liter</span></dd></div>
      <div><dt>Batch di gudang</dt><dd>{inStore.length} <span>batch</span></dd></div>
    </dl>
    <section class="panel">
      <div class="panel-head"><h2>Siap dijemput</h2><button class="link" onclick={() => active = 'Rute jemput'}>Susun rute</button></div>
      {#if ready.length}
        <ul class="rows">
          {#each ready as m (m.id)}
            <li><span class="row-icon"><Icon name="store" /></span><div class="row-main"><b>{m.name}</b><small>{m.area}</small></div><strong class="volume">{fmt(both(stockOf(m.id)))} L</strong></li>
          {/each}
        </ul>
      {:else}<p class="empty">Mitra muncul di sini saat jerikennya mencapai {AUTO_PICKUP} liter atau saat mereka meminta dijemput.</p>{/if}
    </section>

  {:else if active === 'Rute jemput'}
    {#if route}
      <div class="route">
        <section class="panel">
          <div class="panel-head"><h2>Rute {route.code}</h2><b>sekitar {fmt(routeLength(stops.map(s => s.mitra)))} km</b></div>
          <ol class="stops">
            {#each stops as s, i (s.mitraId)}
              <li class:finished={s.status !== 'Menunggu'}>
                <span class="stop-no">{i + 1}</span>
                <div class="row-main"><b>{s.mitra.name}</b><small>{s.mitra.area}</small>
                  <small>{#if s.status === 'Selesai'}{fmt(both(s.liters!))} L, dibayar {rupiah(s.payment!.total)}{:else if s.status === 'Dilewati'}Dilewati{:else}Tercatat {fmt(both(stockOf(s.mitraId)))} L{/if}</small>
                </div>
                {#if s.mitraId === next?.mitraId}
                  <div class="stop-actions">
                    <button class="btn" onclick={() => weighing = s.mitraId}>Timbang dan bayar</button>
                    <a class="btn line" href={directionsUrl(s.mitra)} target="_blank" rel="noopener noreferrer"><MapPin />Arah</a>
                    <button class="link danger" onclick={() => skipStop(s.mitraId)}>Lewati titik</button>
                  </div>
                {/if}
              </li>
            {/each}
          </ol>
          {#if next}
            <a class="btn line wide-btn" href={routeUrl(stops.map(s => s.mitra))} target="_blank" rel="noopener noreferrer"><MapPin />Buka rute di Google Maps</a>
          {:else}
            <button class="btn big wide-btn" onclick={finish}>Tutup rute dan buat batch</button>
          {/if}
        </section>
        <MapView label="Peta rute {route.code}" markers={routeMarkers} me={{ ...depot, title: 'Gudang pengumpul' }} line={[depot, ...stops.map(s => s.mitra), depot]} />
      </div>
    {:else}
      <div class="route">
        <section class="panel">
          <h2 class="section-title">Pilih titik yang dijemput</h2>
          <ul class="pick-list">
            {#each [...stocks].sort((a, b) => Number(b.ready) - Number(a.ready) || both(b.stock) - both(a.stock)) as m (m.id)}
              <li><label><input type="checkbox" disabled={!both(m.stock)} checked={picked.some(p => p.id === m.id)} onchange={() => toggle(m.id)} /><span class="row-main"><b>{m.name}</b><small>{m.area}</small></span><span class="pick-end"><b>{fmt(both(m.stock))} L</b>{#if m.ready}<span class="tag warn">Siap jemput</span>{/if}</span></label></li>
            {/each}
          </ul>
        </section>
        <div class="route-side">
          <MapView label="Peta rencana rute" markers={planMarkers} me={{ ...depot, title: 'Gudang pengumpul' }} line={plan.length ? [depot, ...plan, depot] : undefined} onselect={toggle} />
          <section class="plan">
            {#if plan.length}
              <dl>
                <div><dt>Titik</dt><dd>{plan.length}</dd></div>
                <div><dt>Volume</dt><dd>{fmt(planLiters)} L</dd></div>
                <div><dt>Jarak</dt><dd>{fmt(routeLength(plan))} km</dd></div>
                <div><dt>Uang dibawa</dt><dd>{rupiah(planPay)}</dd></div>
              </dl>
              <button class="btn dark big" onclick={start}>Mulai rute</button>
            {:else}<p>Pilih minimal satu titik dari daftar atau peta.</p>{/if}
          </section>
          <p class="hint-left">Garis dan jarak dihitung lurus antar titik, jadi jarak di jalan lebih jauh. Bulatan abu-abu adalah gudang contoh.</p>
        </div>
      </div>
    {/if}

  {:else if active === 'Batch'}
    <div class="batches">
      {#each db.batches as b (b.id)}
        <article class="batch">
          <header><span class="grade-chip grade-{b.grade}">{b.grade}</span><div><h2>{b.code}</h2><small>{fmtDate(b.date)}, rute {db.routes.find(r => r.id === b.routeId)?.code}</small></div><span class="tag" class:warn={b.status === 'Di gudang'}>{b.status}</span></header>
          <p class="batch-volume">{fmt(b.liters)} <span>liter, sekitar {kg(b.liters)} kg</span></p>
          <p>{gradeOf(b.grade).name} untuk <b>{gradeOf(b.grade).goes.toLowerCase()}</b></p>
          <ul class="origins">
            {#each b.origins as o}<li><span>{mitraOf(o.mitraId).name}</span><i style:width="{(o.liters / b.liters) * 100}%"></i><b>{fmt(o.liters)} L</b></li>{/each}
          </ul>
          {#if b.status === 'Di gudang'}<button class="btn" onclick={() => ship(b)}>Tandai terkirim</button>{/if}
        </article>
      {:else}<p class="empty">Belum ada batch. Batch terbentuk saat rute ditutup.</p>{/each}
    </div>

  {:else if active === 'Mitra'}
    <label class="search"><Icon name="search" /><input type="search" aria-label="Cari mitra" placeholder="Cari nama atau daerah" bind:value={search} /></label>
    <div class="point-grid">
      {#each found as m (m.id)}
        <article class="point">
          <div class="point-art duo">{#each ['A', 'B'] as const as g}<div><Jerrycan grade={g} stock={m.stock[g]} label="{gradeOf(g).name}: {fmt(m.stock[g])} liter" /><b>{fmt(m.stock[g])} L</b><small>{g === 'A' ? 'Bersih' : 'Kotor'}</small></div>{/each}</div>
          <div class="point-body">
            <span class="tag" class:warn={m.ready}>{m.ready ? 'Siap dijemput' : 'Mengumpulkan'}</span>
            <div class="point-title">
              <div><h2>{m.name}</h2><p>{m.kind}, {m.area}</p><p>Buka {m.hours}</p></div>
              <a class="map-btn" href={directionsUrl(m)} target="_blank" rel="noopener noreferrer" aria-label="Arah ke {m.name} di Google Maps"><MapPin /></a>
            </div>
          </div>
        </article>
      {/each}
    </div>
    {#if !found.length}<p class="empty">Tidak ada mitra yang cocok dengan “{search}”.</p>{/if}

  {:else}
    <dl class="figures filled">
      <div><dt>Minyak bersih</dt><dd>{fmt(collected.A)} <span>liter</span></dd></div>
      <div><dt>Minyak kotor</dt><dd>{fmt(collected.B)} <span>liter</span></dd></div>
      <div><dt>Penjemputan</dt><dd>{visits.length} <span>kunjungan</span></dd></div>
    </dl>
    <div class="two-col">
      <section class="panel">
        <h2>Perkiraan margin</h2>
        <dl class="bill">
          <div><dt>Jual bersih ({rupiah(price.A.sell)}/L)</dt><dd>{rupiah(collected.A * price.A.sell)}</dd></div>
          <div><dt>Jual kotor ({rupiah(price.B.sell)}/L)</dt><dd>{rupiah(collected.B * price.B.sell)}</dd></div>
          <div><dt>Dibayar ke mitra</dt><dd>{rupiah(-paid)}</dd></div>
          <div><dt>Angkut ({rupiah(TRANSPORT)}/L)</dt><dd>{rupiah(-transport)}</dd></div>
          <div class="sum"><dt>Margin</dt><dd>{rupiah(sales - paid - transport)}</dd></div>
        </dl>
        <p class="hint-left">Harga minyak bersih memakai patokan Pertamina ke koperasi, harga minyak kotor masih contoh. Gaji kurir belum dihitung.</p>
      </section>
      <section class="panel">
        <h2>Riwayat rute</h2>
        <ul class="rows">
          {#each db.routes as r (r.id)}
            <li><span class="row-icon"><Icon name="truck" /></span><div class="row-main"><b>{r.code}</b><small>{fmtDate(r.date)}, {r.stops.length} titik</small></div><strong class="volume">{fmt(r.stops.reduce((sum, s) => sum + (s.liters ? both(s.liters) : 0), 0))} L</strong></li>
          {/each}
        </ul>
      </section>
    </div>
    <section class="panel">
      <h2>Laporan dari mitra</h2>
      {#if db.reports.length}<ul class="rows">{#each db.reports as r (r.id)}{@render reportRow(r)}{/each}</ul>{:else}<p class="empty">Belum ada laporan.</p>{/if}
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Rekap per mitra</h2><button class="btn line" onclick={() => window.print()}><Icon name="print" />Cetak laporan</button></div>
      <table>
        <thead><tr><th>Mitra</th><th>Daerah</th><th class="num">Dijemput</th><th class="num">Dibayar</th><th class="num">Stok sekarang</th></tr></thead>
        <tbody>
          {#each perMitra as m (m.id)}
            <tr><td><b>{m.name}</b></td><td data-label="Daerah">{m.area}</td><td class="num" data-label="Dijemput">{fmt(m.liters)} L</td><td class="num" data-label="Dibayar">{rupiah(m.paid)}</td><td class="num" data-label="Stok sekarang"><b>{fmt(both(m.stock))} L</b></td></tr>
          {/each}
        </tbody>
      </table>
    </section>
  {/if}
</Shell>

{#if weighing}<WeighDialog mitraId={weighing} onclose={() => weighing = undefined} />{/if}
