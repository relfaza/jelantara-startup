<script lang="ts">
  import { grades } from './quality';
  import type { Grade } from './types';
  import Jar from './Jar.svelte';

  let { value = $bindable() }: { value: Grade | undefined } = $props();
  const uid = $props.id();
</script>

<div class="quality-pick">
  {#each grades as g}
    <label><input type="radio" name="{uid}-grade" value={g.id} bind:group={value} /><span><Jar grade={g.id} /><span><b>Kelas {g.id}, {g.name.toLowerCase()}</b><small>{g.look}</small></span></span></label>
  {/each}
</div>
