<script lang="ts">
  import { offers, cancelOffer, logout, points } from './store.svelte';
  import { fmt, fmtDate } from './format';
  import { notify } from './ui.svelte';
  import { qualities } from './quality';
  import type { Offer, User } from './types';
  import Icon, { type IconName } from './Icon.svelte';
  import Jar from './Jar.svelte';
  import Logo from './Logo.svelte';
  import OfferCard from './OfferCard.svelte';
  import Pour from './Pour.svelte';
  import SetorForm from './SetorForm.svelte';

  let { user }: { user: Extract<User, { role: 'warga' }> } = $props();

  type Page = 'Beranda' | 'Riwayat' | 'Setor' | 'Kualitas' | 'Laporan';
  const nav: { page: Page; icon: IconName }[] = [
    { page: 'Beranda', icon: 'home' },
    { page: 'Riwayat', icon: 'clock' },
    { page: 'Setor', icon: 'plus' },
    { page: 'Kualitas', icon: 'book' },
    { page: 'Laporan', icon: 'chart' }
  ];
  const titles: Record<Page, string> = {
    Beranda: 'Beranda',
    Riwayat: 'Riwayat setoran',
    Setor: 'Setor minyak jelantah',
    Kualitas: 'Kenali kualitas minyakmu',
    Laporan: 'Laporan setoranku'
  };
  let active = $state<Page>('Beranda');

  const sum = (list: Offer[]) => list.reduce((total, o) => total + o.liters, 0);
  const mine = $derived(offers.filter(o => o.category === user.category && o.contributor.toLowerCase() === user.name.toLowerCase()));
  const open = $derived(mine.filter(o => o.status !== 'Selesai'));
  const done = $derived(mine.filter(o => o.status === 'Selesai'));
  const place = (o: Offer) => o.method === 'Dijemput' ? 'Dijemput' : points.find(p => p.id === o.pointId)?.name ?? 'Diantar';

  function go(page: Page) {
    active = page;
    window.scrollTo(0, 0);
  }

  function cancel(id: number) {
    if (confirm('Batalkan setoran ini?')) {
      cancelOffer(id);
      notify('Setoran dibatalkan.');
    }
  }
</script>

<svelte:head><title>{titles[active]} | Jelantara</title></svelte:head>

{#snippet list(items: Offer[])}
  <div class="offers">
    {#each items as offer (offer.id)}
      {#if offer.status === 'Menunggu'}
        <OfferCard {offer}>{#snippet actions()}<button class="link danger" onclick={() => cancel(offer.id)}>Batalkan setoran</button>{/snippet}</OfferCard>
      {:else}
        <OfferCard {offer} />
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
        <p>{user.category === 'UMKM' ? 'Ada minyak jelantah sisa usaha minggu ini?' : 'Ada minyak sisa menggoreng di dapur?'} Foto, isi jumlahnya, lalu pengepul yang urus.</p>
        <button class="btn sun big" onclick={() => go('Setor')}><Icon name="camera" />Setor minyak</button>
        <dl>
          <div><dt>Sudah disetor</dt><dd>{fmt(sum(done))} L</dd></div>
          <div><dt>Sedang diproses</dt><dd>{fmt(sum(open))} L</dd></div>
        </dl>
      </div>
      <Pour />
    </section>
  {/if}

  <main class="warga-main">
    {#if active === 'Beranda'}
      <section>
        <div class="panel-head"><h2>Sedang diproses</h2><button class="link" onclick={() => go('Riwayat')}>Lihat riwayat</button></div>
        {#if open.length}{@render list(open)}{:else}<p class="empty">Belum ada setoran yang berjalan. Tekan “Setor minyak” untuk mulai.</p>{/if}
      </section>
      <section>
        <div class="panel-head"><h2>Minyakmu termasuk yang mana?</h2><button class="link" onclick={() => go('Kualitas')}>Lihat panduan</button></div>
        <div class="jar-row">{#each qualities as q}<div><Jar quality={q.id} /><b>{q.id}</b></div>{/each}</div>
      </section>
    {:else}
      <h1>{titles[active]}</h1>
    {/if}

    {#if active === 'Setor'}
      <SetorForm {user} onsaved={() => go('Riwayat')} />
    {:else if active === 'Riwayat'}
      {#if mine.length}{@render list(mine)}{:else}<p class="empty">Belum ada setoran atas nama {user.name}.</p>{/if}
    {:else if active === 'Kualitas'}
      <p class="lead">Tuang sedikit ke gelas bening, lihat di tempat terang, lalu cocokkan dengan gambar ini.</p>
      <div class="guide">
        {#each qualities as q}
          <article><div class="guide-art"><Jar quality={q.id} /></div><h2>{q.id}</h2><p>{q.look}</p><p><b>Sebaiknya:</b> {q.advice}</p></article>
        {/each}
      </div>
      <div class="dos">
        <section><h2>Supaya kualitasnya terjaga</h2><ul><li>Tunggu minyak dingin sebelum dituang.</li><li>Saring remah dengan saringan atau kain.</li><li>Simpan di wadah kering, tertutup, jauh dari kompor.</li></ul></section>
        <section class="dont"><h2>Jangan dicampur</h2><ul><li>Air atau sisa kuah.</li><li>Sabun cuci piring.</li><li>Oli atau cairan kimia lain.</li></ul></section>
      </div>
      <p class="hint-left">Ini perkiraan dari tampilan luar. Penilaian akhir dilakukan pengepul saat minyak diterima.</p>
      <button class="btn big" onclick={() => go('Setor')}>Setor minyak sekarang</button>
    {:else if active === 'Laporan'}
      <dl class="figures filled">
        <div><dt>Sudah disetor</dt><dd>{fmt(sum(done))} <span>liter</span></dd></div>
        <div><dt>Sedang diproses</dt><dd>{fmt(sum(open))} <span>liter</span></dd></div>
        <div><dt>Jumlah setoran</dt><dd>{mine.length} <span>kali</span></dd></div>
      </dl>
      <section class="panel">
        <div class="panel-head"><h2>Rincian {user.name}</h2><button class="btn line" onclick={() => window.print()}><Icon name="print" />Cetak</button></div>
        {#if mine.length}
          <table>
            <thead><tr><th>Tanggal</th><th>Kualitas</th><th>Penyerahan</th><th>Status</th><th class="num">Volume</th></tr></thead>
            <tbody>
              {#each mine as o (o.id)}
                <tr>
                  <td><b>{fmtDate(o.date)}</b></td><td data-label="Kualitas">{o.quality}</td><td data-label="Penyerahan">{place(o)}</td>
                  <td data-label="Status"><span class="tag" class:warn={o.status !== 'Selesai'}>{o.status}</span></td><td class="num" data-label="Volume"><b>{fmt(o.liters)} L</b></td>
                </tr>
              {/each}
            </tbody>
          </table>
        {:else}<p class="empty">Laporan akan terisi setelah setoran pertama.</p>{/if}
      </section>
    {/if}
  </main>

  <nav class="bottom-nav warga-nav" aria-label="Menu utama">
    {#each nav as item}<button class:main-action={item.page === 'Setor'} aria-current={active === item.page ? 'page' : undefined} onclick={() => go(item.page)}><Icon name={item.icon} />{item.page}</button>{/each}
  </nav>
</div>
