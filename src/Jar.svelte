<script lang="ts">
  import { qualityOf } from './quality';
  import type { Quality } from './types';

  let { quality }: { quality: Quality } = $props();
  const uid = $props.id();
  const info = $derived(qualityOf(quality));
  const jar = 'M14 26Q10 30 10 37V82Q10 90 18 90H54Q62 90 62 82V37Q62 30 58 26Z';
</script>

<!-- Stoples berisi minyak sesuai tingkat kualitas. -->
<svg class="jar" viewBox="0 0 72 96" aria-hidden="true">
  <defs><clipPath id={uid}><path d={jar} /></clipPath></defs>
  <path d={jar} fill="#fffdf6" />
  <g clip-path="url(#{uid})">
    <rect y="38" width="72" height="60" fill={info.color} />
    <rect y="38" width="72" height="4" fill="#fff" opacity=".35" />
    {#if info.sediment}
      <rect y={90 - info.sediment} width="72" height="12" fill="#1f1208" opacity=".6" />
      {#each Array(info.sediment) as _, i}
        <circle cx={15 + (i * 17) % 44} cy={84 - (i * 13) % 34} r={1.3 + i % 2} fill="#1f1208" opacity=".55" />
      {/each}
    {/if}
    <rect x="50" y="20" width="14" height="74" fill="#0e3b2c" opacity=".14" />
    <rect x="16" y="36" width="4" height="46" rx="2" fill="#fff" opacity=".5" />
  </g>
  <path d={jar} fill="none" stroke="#0e3b2c" stroke-width="2.5" />
  <rect x="11" y="12" width="50" height="14" rx="4" fill="#176b4d" stroke="#0e3b2c" stroke-width="2.5" />
</svg>
