<script lang="ts">
  import { completeStop, estimate, stockOf } from './store.svelte';
  import { mitraOf } from './geo';
  import { fmt, kg, rupiah } from './format';
  import { gradeOf } from './quality';
  import { modal, notify } from './ui.svelte';
  import Icon from './Icon.svelte';

  let { mitraId, onclose }: { mitraId: number; onclose: () => void } = $props();

  const recorded = $derived(stockOf(mitraId));
  // svelte-ignore state_referenced_locally
  let actual = $state<{ A: number | null; B: number | null }>(stockOf(mitraId));
  let error = $state('');
  const liters = $derived({ A: actual.A ?? 0, B: actual.B ?? 0 });
  const bill = $derived(estimate(mitraId, liters));

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (liters.A < 0 || liters.B < 0) { error = 'Takaran tidak boleh kurang dari 0.'; return; }
    const { total } = bill;
    completeStop(mitraId, liters);
    notify(`${rupiah(total)} dicatat dibayar ke ${mitraOf(mitraId).name}.`);
    onclose();
  }
</script>

<dialog use:modal aria-labelledby="weigh-title" {onclose}>
  <form novalidate onsubmit={submit}>
    <div class="panel-head">
      <h2 id="weigh-title">{mitraOf(mitraId).name}</h2>
      <button type="button" class="close" aria-label="Tutup" onclick={onclose}><Icon name="close" /></button>
    </div>
    <p>Periksa ulang kelasnya, lalu isi hasil ukur kurir.</p>
    <div class="weigh">
      {#each ['A', 'B'] as const as g}
        <label class="field">Kelas {g}, {gradeOf(g).name.toLowerCase()}
          <input type="number" inputmode="decimal" min="0" step="0.1" bind:value={actual[g]} />
          <small>Catatan mitra {fmt(recorded[g])} L. Berat sekitar {kg(liters[g])} kg.</small>
        </label>
      {/each}
    </div>
    <dl class="bill">
      <div><dt>Ganti voucher warga</dt><dd>{rupiah(bill.vouchers)}</dd></div>
      <div><dt>Komisi titip</dt><dd>{rupiah(bill.commission)}</dd></div>
      <div><dt>Minyak dapur mitra</dt><dd>{rupiah(bill.kitchen)}</dd></div>
      {#if bill.adjustment}<div><dt>Selisih takaran</dt><dd>{rupiah(bill.adjustment)}</dd></div>{/if}
      <div class="sum"><dt>Dibayar ke mitra</dt><dd>{rupiah(bill.total)}</dd></div>
    </dl>
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <button class="btn big">Tandai sudah dibayar</button>
  </form>
</dialog>
