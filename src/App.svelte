<script lang="ts">
  import { points, deposits, pickups, addDeposit, addPickup, updatePickup, resetDemo } from './store.svelte';
  import type { CollectionPoint } from './types';

  let active = $state('Ringkasan');
  let showDeposit = $state(false);
  let showPoint = $state(false);
  let toast = $state('');
  let contributor = $state('');
  let liters = $state(1);
  let category = $state<'Rumah tangga' | 'UMKM'>('Rumah tangga');
  let selectedPoint = $state(1);
  let search = $state('');

  const nav = ['Ringkasan', 'Setoran', 'Titik Pengumpulan', 'Penjemputan', 'Laporan'];
  const totalLiters = $derived(points.reduce((sum, p) => sum + p.stock, 0));
  const totalDeposits = $derived(deposits.reduce((sum, d) => sum + d.liters, 0));
  const activePoints = $derived(points.length);
  const pendingPickups = $derived(pickups.filter(p => p.status !== 'Selesai').length);
  const filteredPoints = $derived(points.filter(p => `${p.name} ${p.area}`.toLowerCase().includes(search.toLowerCase())));

  function notify(message: string) {
    toast = message;
    setTimeout(() => toast = '', 2600);
  }

  function saveDeposit() {
    if (!contributor.trim() || liters <= 0) { notify('Lengkapi nama penyetor dan jumlah liter.'); return; }
    addDeposit({ pointId: selectedPoint, contributor: contributor.trim(), liters: Number(liters), category });
    contributor = ''; liters = 1; showDeposit = false;
    notify('Setoran berhasil dicatat.');
  }

  function requestPickup(point: CollectionPoint) {
    if (point.stock <= 0) { notify('Stok titik ini masih kosong.'); return; }
    if (pickups.some(p => p.pointId === point.id && p.status !== 'Selesai')) {
      notify('Masih ada permintaan penjemputan aktif untuk titik ini.'); return;
    }
    addPickup(point.id);
    notify('Permintaan penjemputan dibuat.');
  }

  function completePickup(id: number) {
    updatePickup(id, 'Selesai');
    notify('Penjemputan ditandai selesai. Stok titik diperbarui.');
  }

  const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);
</script>

<svelte:head>
  <title>Titik Jelantah | Dashboard</title>
  <meta name="theme-color" content="#176b4d" />
</svelte:head>

<div class="app-shell">
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-mark">TJ</div>
      <div><strong>Titik Jelantah</strong><small>Community Collection</small></div>
    </div>
    <div class="workspace-label">MENU UTAMA</div>
    <nav>
      {#each nav as item}
        <button class:active={active === item} class="nav-item" onclick={() => active = item}>
          <span class="nav-icon">
            {#if item === 'Ringkasan'}⌂{:else if item === 'Setoran'}＋{:else if item === 'Titik Pengumpulan'}⌖{:else if item === 'Penjemputan'}⇄{:else}▤{/if}
          </span>{item}
        </button>
      {/each}
    </nav>
    <div class="sidebar-bottom">
      <div class="demo-note"><span class="dot"></span><div><b>Mode demonstrasi</b><small>Data tersimpan di browser ini</small></div></div>
      <button class="reset-btn" onclick={() => { if (confirm('Kembalikan seluruh data demo ke kondisi awal?')) { resetDemo(); notify('Data demo direset.'); } }}>Reset data demo</button>
    </div>
  </aside>

  <main class="main">
    <header class="topbar">
      <div class="mobile-brand"><div class="brand-mark">TJ</div><strong>Titik Jelantah</strong></div>
      <div class="breadcrumb">Workspace <span>/</span> {active}</div>
      <div class="top-actions"><span class="demo-pill">● DEMO</span><div class="avatar">TJ</div></div>
    </header>

    <div class="content">
      <div class="page-heading">
        <div><p class="eyebrow">TITIK JELANTAH / WORKSPACE</p><h1>{active}</h1><p class="subheading">Kelola pengumpulan minyak jelantah berbasis komunitas.</p></div>
        <button class="primary-btn" onclick={() => showDeposit = true}><span>＋</span> Catat Setoran</button>
      </div>

      {#if active === 'Ringkasan'}
        <section class="welcome">
          <div><span class="welcome-tag">PANEL OPERASIONAL</span><h2>Halo, Tim Titik Jelantah 👋</h2><p>Pantau setoran, stok titik komunitas, dan permintaan penjemputan dalam satu tempat.</p></div>
          <div class="welcome-art">♻</div>
        </section>
        <section class="stats-grid">
          <article class="stat-card"><div class="stat-top"><span>Total stok terkumpul</span><span class="stat-icon green">♧</span></div><strong>{fmt(totalLiters)} <small>Liter</small></strong><p>Stok di seluruh titik pengumpulan</p></article>
          <article class="stat-card"><div class="stat-top"><span>Total setoran tercatat</span><span class="stat-icon blue">＋</span></div><strong>{fmt(totalDeposits)} <small>Liter</small></strong><p>Akumulasi pencatatan setoran</p></article>
          <article class="stat-card"><div class="stat-top"><span>Titik pengumpulan</span><span class="stat-icon purple">⌖</span></div><strong>{activePoints} <small>Titik</small></strong><p>Titik demo yang terdaftar</p></article>
          <article class="stat-card"><div class="stat-top"><span>Penjemputan aktif</span><span class="stat-icon orange">⇄</span></div><strong>{pendingPickups} <small>Permintaan</small></strong><p>Menunggu atau dijadwalkan</p></article>
        </section>
        <section class="two-col">
          <article class="panel">
            <div class="panel-heading"><div><h3>Stok per titik</h3><p>Pantau volume minyak di setiap titik komunitas.</p></div><button class="text-btn" onclick={() => active = 'Titik Pengumpulan'}>Lihat semua →</button></div>
            {#each points as point}
              <div class="stock-row"><div class="point-symbol">⌖</div><div class="stock-info"><b>{point.name}</b><small>{point.area} · {point.partner}</small><div class="progress"><span style={`width:${Math.min(point.stock / 60 * 100, 100)}%`}></span></div></div><div class="stock-value"><b>{point.stock} L</b><small class:warning={point.status === 'Perlu dijemput'}>{point.status}</small></div></div>
            {/each}
          </article>
          <article class="panel">
            <div class="panel-heading"><div><h3>Aktivitas terbaru</h3><p>Setoran yang baru dicatat.</p></div><button class="text-btn" onclick={() => active = 'Setoran'}>Lihat semua →</button></div>
            {#each deposits.slice(0, 5) as deposit}
              <div class="activity-row"><div class="activity-icon">＋</div><div class="activity-info"><b>{deposit.contributor}</b><small>{deposit.pointName} · {deposit.category}</small></div><strong>+{deposit.liters} L</strong></div>
            {/each}
            {#if deposits.length === 0}<p class="empty">Belum ada setoran.</p>{/if}
          </article>
        </section>
        <div class="disclaimer">ⓘ Data pada prototipe ini adalah data demonstrasi dan tersimpan secara lokal di browser. Belum terhubung ke mitra pengumpul atau transaksi nyata.</div>
      {:else if active === 'Setoran'}
        <section class="panel">
          <div class="panel-heading"><div><h3>Riwayat setoran</h3><p>Catatan setoran minyak jelantah dari rumah tangga dan UMKM.</p></div><button class="primary-btn small" onclick={() => showDeposit = true}>＋ Tambah setoran</button></div>
          <div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Penyetor</th><th>Titik pengumpulan</th><th>Kategori</th><th>Volume</th></tr></thead><tbody>
            {#each deposits as d}<tr><td>{d.date}</td><td><b>{d.contributor}</b></td><td>{d.pointName}</td><td><span class="soft-tag">{d.category}</span></td><td><b>{d.liters} L</b></td></tr>{/each}
          </tbody></table></div>
          {#if deposits.length === 0}<p class="empty">Belum ada data setoran.</p>{/if}
        </section>
      {:else if active === 'Titik Pengumpulan'}
        <section class="panel">
          <div class="panel-heading"><div><h3>Daftar titik komunitas</h3><p>Lokasi dipilih berdasarkan kesiapan mitra dan kelayakan pengumpulan.</p></div><span class="soft-tag">{points.length} titik terdaftar</span></div>
          <input class="search-input" placeholder="Cari nama titik atau wilayah..." bind:value={search} />
          <div class="point-grid">
            {#each filteredPoints as point}
              <article class="point-card"><div class="point-card-top"><div class="point-symbol large">⌖</div><span class:warning-tag={point.status === 'Perlu dijemput'} class="status-tag">{point.status}</span></div><h3>{point.name}</h3><p>{point.area} · {point.partner}</p><div class="point-stock"><span>Stok saat ini</span><b>{point.stock} Liter</b></div><button class="outline-btn" onclick={() => requestPickup(point)}>Ajukan penjemputan</button></article>
            {/each}
          </div>
        </section>
      {:else if active === 'Penjemputan'}
        <section class="panel">
          <div class="panel-heading"><div><h3>Permintaan penjemputan</h3><p>Kelola konsolidasi stok dari titik pengumpulan.</p></div></div>
          <div class="table-wrap"><table><thead><tr><th>Titik</th><th>Volume diajukan</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
            {#each pickups as p}<tr><td><b>{p.pointName}</b></td><td>{p.liters} L</td><td>{p.date}</td><td><span class:done={p.status === 'Selesai'} class:scheduled={p.status === 'Dijadwalkan'} class="status-tag">{p.status}</span></td><td>{#if p.status === 'Menunggu'}<button class="mini-btn" onclick={() => updatePickup(p.id, 'Dijadwalkan')}>Jadwalkan</button>{:else if p.status === 'Dijadwalkan'}<button class="mini-btn" onclick={() => completePickup(p.id)}>Tandai selesai</button>{:else}<span class="muted">Selesai</span>{/if}</td></tr>{/each}
          </tbody></table></div>
          {#if pickups.length === 0}<p class="empty">Belum ada permintaan penjemputan.</p>{/if}
        </section>
      {:else if active === 'Laporan'}
        <section class="stats-grid report-stats">
          <article class="stat-card"><div class="stat-top"><span>Total volume tercatat</span><span class="stat-icon green">♧</span></div><strong>{fmt(totalDeposits)} <small>Liter</small></strong><p>Jumlah seluruh setoran masuk</p></article>
          <article class="stat-card"><div class="stat-top"><span>Stok tersedia</span><span class="stat-icon blue">▣</span></div><strong>{fmt(totalLiters)} <small>Liter</small></strong><p>Volume yang masih berada di titik</p></article>
          <article class="stat-card"><div class="stat-top"><span>Penjemputan selesai</span><span class="stat-icon purple">✓</span></div><strong>{pickups.filter(p => p.status === 'Selesai').length} <small>Kali</small></strong><p>Permintaan yang ditandai selesai</p></article>
        </section>
        <section class="panel"><div class="panel-heading"><div><h3>Ringkasan konsolidasi</h3><p>Rekap volume per titik pengumpulan.</p></div><button class="outline-btn" onclick={() => window.print()}>Cetak laporan</button></div>
          <div class="table-wrap"><table><thead><tr><th>Nama titik</th><th>Wilayah</th><th>Total setoran</th><th>Stok saat ini</th></tr></thead><tbody>
            {#each points as p}<tr><td><b>{p.name}</b></td><td>{p.area}</td><td>{fmt(deposits.filter(d => d.pointId === p.id).reduce((s,d) => s+d.liters,0))} L</td><td><b>{p.stock} L</b></td></tr>{/each}
          </tbody></table></div>
        </section>
      {/if}
    </div>
    <footer>© 2026 Titik Jelantah <span>Prototipe hackathon · Versi demonstrasi</span></footer>
  </main>
</div>

{#if showDeposit}
  <div class="modal-backdrop" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) showDeposit = false; }}>
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="deposit-title">
      <div class="modal-heading">
        <div>
          <p class="eyebrow">FORMULIR PENCATATAN</p>
          <h2 id="deposit-title">Catat setoran baru</h2>
        </div>
        <button class="close-btn" onclick={() => showDeposit = false}>×</button>
      </div>

      <label>
        Nama penyetor
        <input bind:value={contributor} placeholder="Contoh: Ibu Rina / Warung Berkah" />
      </label>

      <label>
        Titik pengumpulan
        <select bind:value={selectedPoint}>
          {#each points as p}
            <option value={p.id}>{p.name} — {p.area}</option>
          {/each}
        </select>
      </label>

      <div class="form-row">
        <label>
          Volume (liter)
          <input type="number" min="0.1" step="0.1" bind:value={liters} />
        </label>
        <label>
          Kategori
          <select bind:value={category}>
            <option>Rumah tangga</option>
            <option>UMKM</option>
          </select>
        </label>
      </div>

      <div class="modal-actions">
        <button class="outline-btn" onclick={() => showDeposit = false}>Batal</button>
        <button class="primary-btn" onclick={saveDeposit}>Simpan setoran</button>
      </div>
    </div>
  </div>
{/if}