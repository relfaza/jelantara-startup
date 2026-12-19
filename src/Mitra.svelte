<script lang="ts">
  import { db, stockOf, rejectedAt, heldBy, isReady, onRoute, estimate, redeemVoucher, sendReport } from './store.svelte';
  import { mitraOf } from './geo';
  import { fmt, fmtDate, rupiah } from './format';
  import { AUTO_PICKUP, JERRYCAN, litersOf } from './pricing';
  import { gradeOf } from './quality';
  import { notify } from './ui.svelte';
  import type { Payment, Visit } from './types';
  import DataScan from './DataScan.svelte';
  import Icon from './Icon.svelte';
  import Jerrycan from './Jerrycan.svelte';
  import Shell, { type NavItem } from './Shell.svelte';
  import Terima from './Terima.svelte';
  import WargaReport from './WargaReport.svelte';

  let { mitraId }: { mitraId: number } = $props();

  let active = $state('Beranda');
  let shown = $state.raw<Visit>();
  let code = $state('');
  let voucherError = $state('');
  let note = $state('');
  let pickup = $state(true);

  const mitra = $derived(mitraOf(mitraId));
  const here = $derived(db.visits.filter(v => v.mitraId === mitraId));
  const stock = $derived(stockOf(mitraId));
  const total = $derived(stock.A + stock.B);
  const rejected = $derived(rejectedAt(mitraId));
  const ready = $derived(isReady(mitraId));
  const coming = $derived(onRoute(mitraId));
  const bill = $derived(estimate(mitraId));
  const reports = $derived(db.reports.filter(r => r.mitraId === mitraId));
  const visits = $derived(db.routes.flatMap(route => route.stops.filter(s => s.mitraId === mitraId && s.status === 'Selesai').map(stop => ({ route, stop }))));

  const nav = $derived<NavItem[]>([
    { page: 'Beranda', icon: 'home', intro: `${mitra.kind} di ${mitra.area}. Buka ${mitra.hours}.` },
    { page: 'Terima minyak', short: 'Terima', icon: 'scan', intro: 'Scan, pilah bersih dan kotor, lalu buat laporan untuk warga.' },
    { page: 'Laporan warga', short: 'Warga', icon: 'user', intro: 'Hasil pemilahan minyak yang dibawa warga dan UMKM.' },
    { page: 'Laporan ke pengumpul', short: 'Pengumpul', icon: 'send', intro: 'Laporkan minyak yang terkumpul dan minta dijemput.' },
    { page: 'Data scan', short: 'Scan', icon: 'image', intro: 'Foto minyak untuk melatih pengenalan otomatis nanti.' }
  ]);

  function go(page: string) {
    active = page;
    window.scrollTo(0, 0);
  }

  function redeem(event: SubmitEvent) {
    event.preventDefault();
    const result = redeemVoucher(mitraId, code);
    if (typeof result === 'string') { voucherError = result; return; }
    voucherError = ''; code = '';
    notify(`Voucher ${rupiah(result.voucher!.amount)} dari ${result.contributor} sudah dipakai.`);
  }

  function send(event: SubmitEvent) {
    event.preventDefault();
    sendReport(mitraId, note.trim(), pickup && !ready);
    note = '';
    notify('Laporan terkirim ke pengumpul.');
  }
</script>

{#snippet payment(p: Payment)}
  <dl class="bill">
    {#if p.vouchers}<div><dt>Ganti voucher warga</dt><dd>{rupiah(p.vouchers)}</dd></div>{/if}
    {#if p.commission}<div><dt>Komisi titip</dt><dd>{rupiah(p.commission)}</dd></div>{/if}
    {#if p.kitchen}<div><dt>Minyak dapur sendiri</dt><dd>{rupiah(p.kitchen)}</dd></div>{/if}
    {#if p.adjustment}<div><dt>Selisih takaran kurir</dt><dd>{rupiah(p.adjustment)}</dd></div>{/if}
    <div class="sum"><dt>Total</dt><dd>{rupiah(p.total)}</dd></div>
  </dl>
{/snippet}

{#snippet pickupState()}
  {#if coming}<b>Kurir sedang di jalan.</b> Siapkan jeriken untuk ditimbang.
  {:else if ready}<b>Sudah masuk daftar jemput.</b> Tunggu kurir datang.
  {:else}Otomatis masuk daftar jemput saat salah satu jeriken mencapai {AUTO_PICKUP} liter.{/if}
{/snippet}

<Shell {nav} bind:active who={mitra.name} tone="mitra">
  {#snippet action()}{#if active !== 'Terima minyak'}<button class="btn" onclick={() => go('Terima minyak')}><Icon name="scan" />Terima minyak</button>{/if}{/snippet}

  {#if active === 'Beranda'}
    <section class="hero">
      <div class="hero-text">
        <h2>Minyak terkumpul</h2>
        <p class="hero-number">{fmt(total)} <span>liter</span></p>
        <p>{@render pickupState()}</p>
        <button class="btn dark" onclick={() => go('Laporan ke pengumpul')}>Lapor ke pengumpul</button>
      </div>
      <div class="hero-cans">
        <ul>
          {#each ['A', 'B'] as const as g}
            <li><Jerrycan grade={g} stock={stock[g]} label="{gradeOf(g).name}: {fmt(stock[g])} liter" /><strong>{fmt(stock[g])} L</strong><span>{gradeOf(g).name}</span></li>
          {/each}
        </ul>
        <p class="hint">Satu jeriken {JERRYCAN} liter. Garis putus-putus menandai batas jemput.</p>
      </div>
    </section>
    <div class="two-col">
      <section class="panel">
        <div class="panel-head"><h2>Minyak yang baru masuk</h2><button class="link" onclick={() => go('Laporan warga')}>Lihat semua</button></div>
        {#if here.length}
          <ul class="rows">
            {#each here.slice(0, 5) as v (v.id)}
              <li><div class="row-main"><b>{v.contributor}</b><small>{fmtDate(v.date)}</small></div><span class="mix">{#each v.items as i}<span class="grade-chip grade-{i.grade}" title={gradeOf(i.grade).name}>{fmt(i.liters)}</span>{/each}</span></li>
            {/each}
          </ul>
          <p class="hint-left">Angka dalam liter: kuning bersih, cokelat kotor, merah ditolak.</p>
        {:else}<p class="empty">Belum ada minyak yang masuk.</p>{/if}
      </section>
      <section class="panel">
        <h2>Yang akan kamu terima</h2>
        {#if total}{@render payment(bill)}<p class="hint-left">Dibayar kurir setelah menimbang. Harga masih contoh.</p>{:else}<p class="empty">Jeriken masih kosong.</p>{/if}
      </section>
    </div>

  {:else if active === 'Terima minyak'}
    <Terima {mitraId} mitraName={mitra.name} ondone={(visit) => { shown = visit; go('Laporan warga'); }} />

  {:else if active === 'Laporan warga'}
    <form class="redeem" novalidate onsubmit={redeem}>
      <label>Warga mau pakai voucher?<input bind:value={code} autocomplete="off" autocapitalize="characters" placeholder="Kode, contoh: JL-4211" /></label>
      <button class="btn">Pakai voucher</button>
      {#if voucherError}<p class="form-error" role="alert">{voucherError}</p>{/if}
    </form>
    <section class="panel">
      {#if here.length}
        <table>
          <thead><tr><th>Dari</th><th>Tanggal</th><th class="num">Bersih</th><th class="num">Kotor</th><th class="num">Ditolak</th><th>Voucher</th><th class="num">Laporan</th></tr></thead>
          <tbody>
            {#each here as v (v.id)}
              <tr>
                <td><b>{v.contributor}</b></td>
                <td data-label="Tanggal">{fmtDate(v.date)}</td>
                {#each ['A', 'B', 'C'] as const as g}{@const l = litersOf(v.items, g)}<td class="num" data-label={gradeOf(g).name}>{l ? `${fmt(l)} L` : '-'}</td>{/each}
                <td data-label="Voucher">{#if v.voucher}<span class="tag" class:warn={!v.voucher.used}>{rupiah(v.voucher.amount)}{v.voucher.used ? ', dipakai' : ''}</span>{:else}-{/if}</td>
                <td class="num" data-label="Laporan"><button class="link" onclick={() => shown = v}>Buka</button></td>
              </tr>
            {/each}
          </tbody>
        </table>
      {:else}<p class="empty">Belum ada minyak yang masuk.</p>{/if}
    </section>

  {:else if active === 'Laporan ke pengumpul'}
    <form class="lapor" novalidate onsubmit={send}>
      <div class="lapor-liters">
        {#each ['A', 'B'] as const as g}
          <div class="pour-{g}"><span>{gradeOf(g).name} terkumpul</span><strong>{fmt(stock[g])} <small>L</small></strong></div>
        {/each}
      </div>
      <div class="lapor-form">
        <p>Dari {heldBy(mitraId).length} kedatangan sejak penjemputan terakhir.{#if rejected}{' '}Ditolak {fmt(rejected)} L.{/if}</p>
        <label class="field">Catatan (boleh kosong)<input bind:value={note} autocomplete="off" placeholder="Contoh: jeriken bersih tinggal satu" /></label>
        {#if ready || coming}<p>{@render pickupState()}</p>{:else}<label class="check"><input type="checkbox" bind:checked={pickup} />Sekalian minta dijemput</label>{/if}
        <button class="btn big" disabled={!total}><Icon name="send" />Kirim laporan</button>
      </div>
    </form>
    <div class="two-col">
      <section class="panel">
        <h2>Laporan terkirim</h2>
        {#if reports.length}
          <ul class="rows">
            {#each reports as r (r.id)}
              <li><div class="row-main"><b>Bersih {fmt(r.liters.A)} L, kotor {fmt(r.liters.B)} L</b><small>{fmtDate(r.date)} {r.time}{r.note ? `. ${r.note}` : ''}</small></div><span class="tag" class:warn={!r.read}>{r.read ? 'Dibaca' : 'Terkirim'}</span></li>
            {/each}
          </ul>
        {:else}<p class="empty">Belum ada laporan yang dikirim.</p>{/if}
      </section>
      <section class="panel">
        <h2>Pembayaran diterima</h2>
        {#each visits as { route, stop } (route.id)}
          <div class="paid"><b>Rute {route.code}</b><small>{fmtDate(route.date)}, bersih {fmt(stop.liters!.A)} L, kotor {fmt(stop.liters!.B)} L</small>{@render payment(stop.payment!)}</div>
        {:else}<p class="empty">Belum ada penjemputan yang selesai.</p>{/each}
      </section>
    </div>

  {:else}
    <DataScan {mitraId} />
  {/if}
</Shell>

{#if shown}<WargaReport visit={shown} onclose={() => shown = undefined} />{/if}
