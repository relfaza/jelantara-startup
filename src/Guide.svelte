<script lang="ts">
  import { grades } from './quality';
  import Jar from './Jar.svelte';
</script>

<p class="lead">Tuang sedikit ke gelas bening, lihat di tempat terang, lalu cocokkan dengan gambar ini.</p>
<div class="guide">
  {#each grades as g}
    <article>
      <div class="guide-art"><Jar grade={g.id} /></div>
      <h2>Kelas {g.id}, {g.name.toLowerCase()}</h2>
      <p>{g.look}</p>
      <p><b>{g.id === 'C' ? 'Hasilnya' : 'Disalurkan ke'}:</b> {g.goes.toLowerCase()}.</p>
      <p><b>Sebaiknya:</b> {g.advice}</p>
    </article>
  {/each}
</div>
<div class="dos">
  <section><h2>Saring, simpan, setorkan</h2><ul><li>Tunggu minyak dingin, lalu saring remahnya dengan saringan atau kain.</li><li>Simpan di wadah kering yang tertutup, jauh dari kompor.</li><li>Setorkan ke mitra terdekat sebelum baunya tengik.</li></ul></section>
  <section class="dont"><h2>Jangan dicampur</h2><ul><li>Air atau sisa kuah.</li><li>Sabun cuci piring.</li><li>Oli atau cairan kimia lain.</li></ul></section>
</div>
<p class="hint-left">Ini penyaringan awal dari tampilan luar, bukan uji laboratorium. Kadar asam tidak bisa diukur di warung, jadi kurir memeriksa ulang saat menjemput.</p>
