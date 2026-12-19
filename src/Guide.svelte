<script lang="ts">
  import { grades } from './quality';
  import Jar from './Jar.svelte';
</script>

<div class="guide">
  {#each grades as g}
    <article>
      <div class="guide-art"><Jar grade={g.id} /></div>
      <h3>{g.name}</h3>
      <p>{g.look}</p>
      <p><b>{g.id === 'C' ? 'Hasilnya' : 'Disalurkan ke'}:</b> {g.goes.toLowerCase()}.</p>
    </article>
  {/each}
</div>
