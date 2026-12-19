<script lang="ts">
  import type { Grade } from './types';
  import { AUTO_PICKUP, JERRYCAN } from './pricing';

  let { stock, label, full = JERRYCAN, limitLine = true, grade = 'A' }: { stock: number; label: string; full?: number; limitLine?: boolean; grade?: Grade } = $props();

  // full: jumlah liter saat jerigen digambar penuh.
  const TOP = 46;
  const BOTTOM = 152;
  const uid = $props.id();
  const yFor = (liters: number) => BOTTOM - Math.min(liters / full, 1) * (BOTTOM - TOP);
  const level = $derived(yFor(stock));
  const limit = $derived(yFor(AUTO_PICKUP));
  const body = 'M14 58Q14 44 26 41L34 39H98Q112 39 112 54V140Q112 152 100 152H26Q14 152 14 140Z';
</script>

<svg class="jerrycan" viewBox="0 0 126 162" role="img" aria-label={label}>
  <defs>
    <clipPath id="{uid}-clip"><path d={body} /></clipPath>
    <linearGradient id="{uid}-oil" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color={grade === 'B' ? '#7d4a1c' : '#f7b516'} /><stop offset="1" stop-color={grade === 'B' ? '#4a290e' : '#d97f06'} />
    </linearGradient>
  </defs>
  <ellipse cx="66" cy="153" rx="56" ry="6" fill="#0e3b2c" opacity=".16" />
  <path d="M58 41V27Q58 18 67 18H95Q104 18 104 27V41" fill="none" stroke="#176b4d" stroke-width="10" />
  <rect x="25" y="26" width="22" height="16" fill="#e8efe9" />
  <rect x="21" y="12" width="30" height="17" rx="4" fill="#0e3b2c" />
  <path d="M28 15V26M36 15V26M44 15V26" stroke="#fff" stroke-width="1.5" opacity=".3" />
  <path d={body} fill="#fffdf6" />
  <g clip-path="url(#{uid}-clip)">
    <g class="oil" style="transform:translateY({level}px)">
      <rect width="126" height="160" fill="url(#{uid}-oil)" />
      <rect width="126" height="5" fill={grade === 'B' ? '#a36a34' : '#ffdc73'} />
    </g>
    <path d="M30 68L96 134M96 68L30 134" stroke="#0e3b2c" stroke-width="9" opacity=".07" stroke-linecap="round" />
    <rect x="97" y="36" width="18" height="120" fill="#0e3b2c" opacity=".12" />
    <rect x="21" y="56" width="6" height="84" rx="3" fill="#fff" opacity=".55" />
  </g>
  {#if limitLine}<path d="M14 {limit}H112" stroke="#0e3b2c" stroke-width="2" stroke-dasharray="5 4" />{/if}
  <path d={body} fill="none" stroke="#0e3b2c" stroke-width="2.5" />
</svg>
