<script lang="ts">
  let { steps, at }: { steps: string[]; at: number } = $props();
</script>

<ol class="steps" aria-label="Status: {steps[at]}">
  {#each steps as step, i}
    <li class:on={i <= at} aria-current={i === at ? 'step' : undefined}>{step}</li>
  {/each}
</ol>
