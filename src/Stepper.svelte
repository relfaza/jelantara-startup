<script lang="ts">
  let { value = $bindable(), id, chips = [0.5, 1, 2, 5] }: { value: number | null; id: string; chips?: number[] } = $props();
  const step = (amount: number) => value = Math.max(0.5, Math.round(((value ?? 0) + amount) * 10) / 10);
</script>

<div class="stepper">
  <button type="button" aria-label="Kurangi setengah liter" onclick={() => step(-0.5)}>−</button>
  <input {id} type="number" inputmode="decimal" min="0.1" step="0.1" bind:value />
  <button type="button" aria-label="Tambah setengah liter" onclick={() => step(0.5)}>+</button>
</div>
<div class="chips">
  {#each chips as amount}<button type="button" aria-pressed={value === amount} onclick={() => value = amount}>{String(amount).replace('.', ',')} L</button>{/each}
</div>
