<script lang="ts">
  import { db, stockOf, isReady, onRoute, estimate, requestPickup, redeemVoucher } from './store.svelte';
  import { mitraOf } from './geo';
  import { fmt, fmtDate, kg, rupiah } from './format';
  import { AUTO_PICKUP, JERRYCAN } from './pricing';
  import { gradeOf } from './quality';
  import { notify } from './ui.svelte';
  import type { Deposit, Payment } from './types';
  import CheckDialog from './CheckDialog.svelte';
  import DepositCard from './DepositCard.svelte';
  import Guide from './Guide.svelte';
  import Icon from './Icon.svelte';
  import Jerrycan from './Jerrycan.svelte';
  import Shell, { type NavItem } from './Shell.svelte';

  let { mitraId }: { mitraId: number } = $props();

  let active = $state('Beranda');
  let dialog = $state.raw<{ deposit?: Deposit }>();
  let code = $state('');
  let voucherError = $state('');

  const mitra = $derived(mitraOf(mitraId));
  const here = $derived(db.deposits.filter(d => d.mitraId === mitraId));
  const waiting = $derived(here.filter(d => d.status === 'Menunggu'));
  const checked = $derived(here.filter(d => d.status !== 'Menunggu'));
  const stock = $derived(stockOf(mitraId));
  const total = $derived(stock.A + stock.B);
  const ready = $derived(isReady(mitraId));
  const coming = $derived(onRoute(mitraId));
  const bill = $derived(estimate(mitraId));
  const visits = $derived(db.routes.flatMap(route => route.stops.filter(s => s.mitraId === mitraId && s.status === 'Selesai').map(stop => ({ route, stop }))));
  const earned = $derived(visits.reduce((sum, v) => sum + v.stop.payment!.total, 0));
  const vouchers = $derived(here.filter(d => d.voucher));
  const unused = $derived(vouchers.filter(d => !d.voucher!.used));

  const nav = $derived<NavItem[]>([
    { page: 'Beranda', icon: 'home', intro: `${mitra.kind} di ${mitra.area}. Buka ${mitra.hours}.` },
    { page: 'Titipan', icon: 'drop', intro: 'Ukur, tentukan kelas, lalu voucher warga langsung terbit.', badge: waiting.length },
    { page: 'Voucher', icon: 'ticket', intro: 'Tukar voucher warga saat belanja di tempatmu.' },
    { page: 'Penjemputan', short: 'Jemput', icon: 'truck', intro: 'Jadwal kurir dan pembayaran yang kamu terima.' },
    { page: 'Kualitas', icon: 'book', intro: 'Patokan menentukan kelas A, B, atau C.' }
  ]);

  function ask() {
    requestPickup(mitraId);
    notify('Permintaan jemput terkirim ke pengepul.');
  }

  function redeem(event: SubmitEvent) {
    event.preventDefault();
    const result = redeemVoucher(mitraId, code);
    if (typeof result === 'string') { voucherError = result; return; }
    voucherError = ''; code = '';
    notify(`Voucher ${rupiah(result.voucher!.amount)} dari ${result.contributor} sudah dipakai.`);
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
  {#if coming}
    <p><b>Kurir sedang di jalan.</b> Siapkan jeriken untuk ditimbang.</p>
  {:else if ready}
    <p><b>Masuk daftar jemput.</b> Pengepul sudah melihat titikmu di petanya.</p>
  {:else}
    <p>Otomatis masuk daftar jemput saat salah satu jeriken mencapai {AUTO_PICKUP} liter.</p>
    <button class="btn dark" disabled={!total} onclick={ask}>Minta dijemput sekarang</button>
  {/if}
{/snippet}

<Shell {nav} bind:active who={mitra.name} tone="mitra">
  {#snippet action()}<button class="btn" onclick={() => dialog = {}}><Icon name="plus" />Catat titipan</button>{/snippet}

  {#if active === 'Beranda'}
    {#if waiting.length}
      <div class="incoming"><p><b>{waiting.length} titipan</b> sedang diantar warga ke tempatmu.</p><button class="btn" onclick={() => active = 'Titipan'}>Periksa titipan</button></div>
    {/if}
    <section class="hero">
      <div class="hero-text">
        <h2>Isi jeriken</h2>
        <p class="hero-number">{fmt(total)} <span>liter</span></p>
        {@render pickupState()}
      </div>
      <div class="hero-cans">
        <ul>
          {#each ['A', 'B'] as const as g}
            <li><Jerrycan grade={g} stock={stock[g]} label="Jeriken kelas {g}: {fmt(stock[g])} liter" /><strong>{fmt(stock[g])} L</strong><span>Kelas {g}, {gradeOf(g).name.toLowerCase()}</span></li>
          {/each}
        </ul>
        <p class="hint">Satu jeriken {JERRYCAN} liter. Garis putus-putus menandai batas jemput.</p>
      </div>
    </section>
    <div class="two-col">
      <section class="panel">
        <h2>Yang akan kamu terima</h2>
        {#if total}{@render payment(bill)}<p class="hint-left">Dibayar kurir setelah menimbang. Harga masih contoh.</p>{:else}<p class="empty">Jeriken masih kosong.</p>{/if}
      </section>
      <section class="panel">
        <div class="panel-head"><h2>Titipan terbaru</h2><button class="link" onclick={() => active = 'Titipan'}>Lihat semua</button></div>
        {#if checked.length}
          <ul class="rows">
            {#each checked.slice(0, 5) as d (d.id)}
              <li><span class="grade-chip grade-{d.grade}">{d.grade}</span><div class="row-main"><b>{d.contributor}</b><small>{fmtDate(d.date)}</small></div><strong class="volume">{fmt(d.liters)} L</strong></li>
            {/each}
          </ul>
        {:else}<p class="empty">Belum ada titipan.</p>{/if}
      </section>
    </div>

  {:else if active === 'Titipan'}
    <section>
      <h2 class="section-title">Menunggu diperiksa</h2>
      {#if waiting.length}
        <div class="offers">
          {#each waiting as deposit (deposit.id)}
            <DepositCard {deposit} showOwner>{#snippet actions()}<button class="btn" onclick={() => dialog = { deposit }}>Ukur dan tentukan kelas</button>{/snippet}</DepositCard>
          {/each}
        </div>
      {:else}<p class="empty">Tidak ada titipan yang menunggu. Warga yang datang langsung bisa dicatat lewat tombol di atas.</p>{/if}
    </section>
    <section class="panel">
      <h2 class="section-title">Catatan titipan</h2>
      <table>
        <thead><tr><th>Penitip</th><th>Tanggal</th><th>Jenis</th><th>Kelas</th><th>Posisi</th><th class="num">Volume</th></tr></thead>
        <tbody>
          {#each checked as d (d.id)}
            <tr>
              <td><b>{d.contributor}</b></td><td data-label="Tanggal">{fmtDate(d.date)}</td><td data-label="Jenis">{d.category}</td>
              <td data-label="Kelas"><span class="grade-chip grade-{d.grade}">{d.grade}</span></td>
              <td data-label="Posisi">{d.status === 'Ditolak' ? 'Ditolak' : d.routeId ? 'Sudah dijemput' : 'Di jeriken'}</td>
              <td class="num" data-label="Volume"><b>{fmt(d.liters)} L</b></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </section>

  {:else if active === 'Voucher'}
    <form class="redeem" novalidate onsubmit={redeem}>
      <label>Kode voucher warga<input bind:value={code} autocomplete="off" autocapitalize="characters" placeholder="Contoh: JL-4211" /></label>
      <button class="btn">Pakai voucher</button>
      {#if voucherError}<p class="form-error" role="alert">{voucherError}</p>{/if}
    </form>
    <section class="panel">
      <div class="panel-head"><h2>Voucher dari tempatmu</h2><b>{unused.length} belum dipakai</b></div>
      {#if vouchers.length}
        <table>
          <thead><tr><th>Kode</th><th>Penitip</th><th>Tanggal</th><th>Status</th><th class="num">Nilai</th></tr></thead>
          <tbody>
            {#each vouchers as d (d.id)}
              <tr><td><b>{d.voucher!.used ? d.voucher!.code : 'JL-••••'}</b></td><td data-label="Penitip">{d.contributor}</td><td data-label="Tanggal">{fmtDate(d.date)}</td><td data-label="Status"><span class="tag" class:warn={!d.voucher!.used}>{d.voucher!.used ? 'Sudah dipakai' : 'Belum dipakai'}</span></td><td class="num" data-label="Nilai"><b>{rupiah(d.voucher!.amount)}</b></td></tr>
            {/each}
          </tbody>
        </table>
      {:else}<p class="empty">Belum ada voucher yang terbit.</p>{/if}
    </section>
    <p class="hint-left">Nilai voucher diganti pengepul saat menjemput, baik sudah dipakai maupun belum. Kode lengkap hanya dipegang warga sampai voucher dipakai.</p>

  {:else if active === 'Penjemputan'}
    <section class="pickup-now">
      <div><h2>{fmt(total)} liter di jeriken</h2><p>Kelas A {fmt(stock.A)} L, kelas B {fmt(stock.B)} L, sekitar {kg(total)} kg.</p></div>
      <div>{@render pickupState()}</div>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Pembayaran diterima</h2><b>{rupiah(earned)}</b></div>
      {#each visits as { route, stop } (route.id)}
        <article class="visit">
          <div><b>Rute {route.code}</b><small>{fmtDate(route.date)}</small><small>A {fmt(stop.liters!.A)} L, B {fmt(stop.liters!.B)} L</small></div>
          {@render payment(stop.payment!)}
        </article>
      {:else}<p class="empty">Belum ada penjemputan yang selesai.</p>{/each}
    </section>

  {:else}
    <Guide />
  {/if}
</Shell>

{#if dialog}
  <CheckDialog {mitraId} mitraName={mitra.name} deposit={dialog.deposit} onclose={() => dialog = undefined} />
{/if}
