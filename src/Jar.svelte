<script lang="ts">
  import { gradeOf } from './quality';
  import type { Grade } from './types';

  let { grade }: { grade: Grade } = $props();
  const uid = $props.id();
  const jar = 'M14 26Q10 30 10 37V82Q10 90 18 90H54Q62 90 62 82V37Q62 30 58 26Z';
  const crumbs = [[18, 80], [27, 72], [39, 81], [49, 74], [33, 62], [22, 58], [46, 60], [55, 82]];
</script>

<!-- Stoples berisi minyak sesuai kelas: A jernih, B keruh berendapan, C bercampur air. -->
<svg class="jar" viewBox="0 0 72 96" aria-hidden="true">
  <defs><clipPath id={uid}><path d={jar} /></clipPath></defs>
  <path d={jar} fill="#fffdf6" />
  <g clip-path="url(#{uid})">
    <rect y="38" width="72" height="60" fill={gradeOf(grade).color} />
    <rect y="38" width="72" height="4" fill="#fff" opacity=".35" />
    {#if grade === 'B'}
      <rect y="81" width="72" height="12" fill="#1f1208" opacity=".7" />
      {#each crumbs as [x, y]}<circle cx={x} cy={y} r="2" fill="#1f1208" opacity=".7" />{/each}
    {:else if grade === 'C'}
      <path d="M0 68Q18 62 36 68T72 68V96H0Z" fill="#8fc3dc" />
      <circle cx="24" cy="57" r="4" fill="#8fc3dc" /><circle cx="43" cy="53" r="3" fill="#8fc3dc" /><circle cx="37" cy="61" r="2" fill="#8fc3dc" />
      <path d="M22 80l9-4 2 5-9 4Z" fill="#3b3b3b" /><path d="M42 78l7 6" stroke="#3b3b3b" stroke-width="3" />
    {/if}
    <rect x="50" y="20" width="14" height="74" fill="#0e3b2c" opacity=".14" />
    <rect x="16" y="36" width="4" height="46" rx="2" fill="#fff" opacity=".5" />
  </g>
  <path d={jar} fill="none" stroke="#0e3b2c" stroke-width="2.5" />
  <rect x="11" y="12" width="50" height="14" rx="4" fill="#176b4d" stroke="#0e3b2c" stroke-width="2.5" />
</svg>
