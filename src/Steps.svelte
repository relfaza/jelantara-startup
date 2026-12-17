<script lang="ts">
  import type { Status } from './types';

  let { status }: { status: Status } = $props();
  const steps: Status[] = ['Menunggu', 'Dijadwalkan', 'Selesai'];
</script>

<ol class="steps" aria-label="Status: {status}">
  {#each steps as step, i}
    <li class:on={i <= steps.indexOf(status)} aria-current={step === status ? 'step' : undefined}>{step}</li>
  {/each}
</ol>
