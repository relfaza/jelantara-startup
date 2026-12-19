<script lang="ts">
  import { db, cancelDeposit, logout } from './store.svelte';
  import { nearest } from './finder.svelte';
  import { mitraOf } from './geo';
  import { fmt, fmtDate, rupiah } from './format';
  import { grades } from './quality';
  import { notify } from './ui.svelte';
  import type { Deposit, User } from './types';
  import DepositCard from './DepositCard.svelte';
  import Guide from './Guide.svelte';
  import Icon, { type IconName } from './Icon.svelte';
  import Jar from './Jar.svelte';
  import Logo from './Logo.svelte';
  import MitraFinder from './MitraFinder.svelte';
  import Pour from './Pour.svelte';
  import SetorForm from './SetorForm.svelte';
  import VoucherTicket from './VoucherTicket.svelte';

  let { user }: { user: Extract<User, { role: 'warga' }> } = $props();

  type Page = 'Beranda' | 'Mitra' | 'Titip' | 'Riwayat' | 'Kualitas';
  const nav: { page: Page; icon: IconName; title: string }[] = [
    { page: 'Beranda', icon: 'home', title: 'Beranda' },
    { page: 'Mitra', icon: 'pin', title: 'Cari mitra terdekat' },
    { page: 'Titip', icon: 'plus', title: 'Titip minyak jelantah' },
    { page: 'Riwayat', icon: 'clock', title: 'Riwayat dan laporan' },
    { page: 'Kualitas', icon: 'book', title: 'Kenali kelas minyakmu' }
  ];
  let active = $state<Page>('Beranda');
  // Mitra terdekat jadi pilihan awal sampai warga memilih sendiri.
  let picked = $state<number>();
  const mitraId = $derived(picked ?? nearest()[0].id);
  const title = $derived(nav.find(n => n.page === active)!.title);

  const sum = (list: Deposit[]) => list.reduce((total, d) => total + d.liters, 0);
  const mine = $derived(db.deposits.filter(d => d.category === user.category && d.contributor.toLowerCase() === user.name.toLowerCase()));
  const waiting = $derived(mine.filter(d => d.status === 'Menunggu'));
  const accepted = $derived(mine.filter(d => d.status === 'Diterima'));
  const vouchers = $derived(accepted.filter(d => d.voucher && !d.voucher.used));
  const voucherTotal = $derived(vouchers.reduce((total, d) => total + d.voucher!.amount, 0));
  const closest = $derived(nearest().slice(0, 3));

  function go(page: Page) {
    active = page;
    window.scrollTo(0, 0);
  }

  function choose(id: number) {
    picked = id;
    go('Titip');
  }

  function cancel(id: number) {
    if (confirm('Batalkan titipan ini?')) {
      cancelDeposit(id);
      notify('Titipan dibatalkan.');
    }
  }
</script>

<svelte:head><title>{title} | Jelantara</title></svelte:head>

{#snippet list(items: Deposit[])}
  <div class="offers">
    {#each items as deposit (deposit.id)}
      {#if deposit.status === 'Menunggu'}
        <DepositCard {deposit}>{#snippet actions()}<button class="link danger" onclick={() => cancel(deposit.id)}>Batalkan titipan</button>{/snippet}</DepositCard>
      {:else}
        <DepositCard {deposit} />
      {/if}
    {/each}
  </div>
{/snippet}

<div class="warga">
  <header class="warga-top">
    <div class="brand"><Logo /><strong>Jelantara</strong></div>
    <nav aria-label="Menu utama">
      {#each nav as item}<button aria-current={active === item.page ? 'page' : undefined} onclick={() => go(item.page)}>{item.page}</button>{/each}
    </nav>
    <button class="who" onclick={logout}><Icon name="user" /><span>{user.name}<small>Ganti pengguna</small></span></button>
  </header>

  {#if active === 'Beranda'}
    <section class="warga-hero">
      <div>
        <h1>Halo, {user.name}</h1>
        <p>{user.category === 'UMKM' ? 'Ada minyak jelantah sisa usaha minggu ini?' : 'Ada minyak sisa menggoreng di dapur?'} Bawa ke mitra terdekat dan tukar jadi voucher belanja.</p>
        <button class="btn sun big" onclick={() => go('Titip')}><Icon name="drop" />Titip minyak</button>
        <dl>
          <div><dt>Sudah dititipkan</dt><dd>{fmt(sum(accepted))} L</dd></div>
          <div><dt>Voucher belum dipakai</dt><dd>{rupiah(voucherTotal)}</dd></div>
        </dl>
      </div>
      <Pour />
    </section>
  {/if}

  <main class="warga-main">
    {#if active === 'Beranda'}
      {#if waiting.length}
        <section>
          <div class="panel-head"><h2>Siap diantar</h2><button class="link" onclick={() => go('Riwayat')}>Lihat riwayat</button></div>
          {@render list(waiting)}
        </section>
      {/if}
      <section>
        <div class="panel-head"><h2>Mitra terdekat</h2><button class="link" onclick={() => go('Mitra')}>Lihat peta</button></div>
        <ul class="near">
          {#each closest as m (m.id)}
            <li><span class="km">{fmt(m.km)} km</span><b>{m.name}</b><small>{m.area}</small><small>Buka {m.hours}</small><button class="btn line" onclick={() => choose(m.id)}>Titip di sini</button></li>
          {/each}
        </ul>
      </section>
      <section>
        <h2 class="section-title">Voucher belanja</h2>
        {#if vouchers.length}
          <div class="tickets">{#each vouchers as deposit (deposit.id)}<VoucherTicket {deposit} />{/each}</div>
        {:else}
          <p class="empty">Belum ada voucher. Voucher terbit begitu mitra menerima minyakmu.</p>
        {/if}
      </section>
      <section>
        <div class="panel-head"><h2>Minyakmu termasuk kelas apa?</h2><button class="link" onclick={() => go('Kualitas')}>Lihat panduan</button></div>
        <div class="jar-row">{#each grades as g}<div><Jar grade={g.id} /><b>{g.id}, {g.name.toLowerCase()}</b></div>{/each}</div>
      </section>
    {:else}
      <h1>{title}</h1>
    {/if}

    {#if active === 'Mitra'}
      <MitraFinder onchoose={choose} />
    {:else if active === 'Titip'}
      <SetorForm {user} {mitraId} onpick={(id) => picked = id} onfind={() => go('Mitra')} onsaved={() => { picked = undefined; go('Riwayat'); }} />
    {:else if active === 'Riwayat'}
      <dl class="figures filled">
        <div><dt>Sudah dititipkan</dt><dd>{fmt(sum(accepted))} <span>liter</span></dd></div>
        <div><dt>Menunggu diantar</dt><dd>{fmt(sum(waiting))} <span>liter</span></dd></div>
        <div><dt>Jumlah titipan</dt><dd>{mine.length} <span>kali</span></dd></div>
      </dl>
      {#if mine.length}
        {@render list(mine)}
        <section class="panel">
          <div class="panel-head"><h2>Laporan {user.name}</h2><button class="btn line" onclick={() => window.print()}><Icon name="print" />Cetak</button></div>
          <table>
            <thead><tr><th>Tanggal</th><th>Mitra</th><th>Kelas</th><th>Status</th><th class="num">Voucher</th><th class="num">Volume</th></tr></thead>
            <tbody>
              {#each mine as d (d.id)}
                <tr>
                  <td><b>{fmtDate(d.date)}</b></td><td data-label="Mitra">{mitraOf(d.mitraId).name}</td><td data-label="Kelas">{d.grade}</td>
                  <td data-label="Status"><span class="tag" class:warn={d.status === 'Menunggu'} class:bad={d.status === 'Ditolak'}>{d.status}</span></td>
                  <td class="num" data-label="Voucher">{d.voucher ? rupiah(d.voucher.amount) : '-'}</td><td class="num" data-label="Volume"><b>{fmt(d.liters)} L</b></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </section>
      {:else}
        <p class="empty">Belum ada titipan atas nama {user.name}.</p>
      {/if}
    {:else if active === 'Kualitas'}
      <Guide />
      <button class="btn big" onclick={() => go('Titip')}>Titip minyak sekarang</button>
    {/if}
  </main>

  <nav class="bottom-nav warga-nav" aria-label="Menu utama">
    {#each nav as item}<button class:main-action={item.page === 'Titip'} aria-current={active === item.page ? 'page' : undefined} onclick={() => go(item.page)}><Icon name={item.icon} />{item.page}</button>{/each}
  </nav>
</div>
