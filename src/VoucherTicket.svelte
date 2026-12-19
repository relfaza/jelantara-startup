<script lang="ts">
  import { mitraOf } from './geo';
  import { rupiah } from './format';
  import type { Deposit } from './types';

  let { deposit }: { deposit: Deposit } = $props();
</script>

{#if deposit.voucher}
  <div class="ticket" class:used={deposit.voucher.used}>
    <div><small>Voucher belanja</small><strong>{rupiah(deposit.voucher.amount)}</strong><small>{deposit.voucher.used ? 'Sudah dipakai' : 'Tukar'} di {mitraOf(deposit.mitraId).name}</small></div>
    <div class="ticket-code"><small>Kode</small><b>{deposit.voucher.code}</b></div>
  </div>
{/if}
