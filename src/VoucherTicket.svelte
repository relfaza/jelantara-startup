<script lang="ts">
  import { mitraOf } from './geo';
  import { rupiah } from './format';
  import type { Visit } from './types';

  let { visit }: { visit: Visit } = $props();
</script>

{#if visit.voucher}
  <div class="ticket" class:used={visit.voucher.used}>
    <div><small>Voucher belanja</small><strong>{rupiah(visit.voucher.amount)}</strong><small>{visit.voucher.used ? 'Sudah dipakai' : 'Tukar'} di {mitraOf(visit.mitraId).name}</small></div>
    <div class="ticket-code"><small>Kode</small><b>{visit.voucher.code}</b></div>
  </div>
{/if}
