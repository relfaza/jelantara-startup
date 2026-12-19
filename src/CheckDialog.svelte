<script lang="ts">
  import { addDeposit, checkDeposit } from './store.svelte';
  import { fmt, rupiah } from './format';
  import { voucherFor } from './pricing';
  import { gradeOf } from './quality';
  import { modal } from './ui.svelte';
  import type { Deposit, Grade } from './types';
  import GradePick from './GradePick.svelte';
  import Icon from './Icon.svelte';
  import Stepper from './Stepper.svelte';
  import VoucherTicket from './VoucherTicket.svelte';

  // Tanpa "deposit": warga datang langsung, atau minyak dapur mitra sendiri.
  let { mitraId, mitraName, deposit, onclose }: { mitraId: number; mitraName: string; deposit?: Deposit; onclose: () => void } = $props();

  const reasons = ['Ada air', 'Tercampur oli', 'Ada sampah'];
  // svelte-ignore state_referenced_locally
  let liters = $state<number | null>(deposit?.liters ?? 1);
  // svelte-ignore state_referenced_locally
  let grade = $state<Grade | undefined>(deposit?.grade);
  let category = $state<Deposit['category']>('Rumah tangga');
  let contributor = $state('');
  let reason = $state(reasons[0]);
  let error = $state('');
  let result = $state<Deposit>();

  const own = $derived(!deposit && category === 'Dapur mitra');

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!deposit && !own && !contributor.trim()) { error = 'Isi nama penitip dulu.'; return; }
    if (!liters || liters <= 0) { error = 'Jumlah liter harus lebih dari 0.'; return; }
    if (!grade) { error = 'Pilih kelas minyaknya dulu.'; return; }
    const target = deposit ?? addDeposit({ mitraId, contributor: own ? `Dapur ${mitraName}` : contributor.trim(), category, liters, grade });
    if (!target) { error = 'Penyimpanan browser penuh.'; return; }
    result = checkDeposit(target.id, liters, grade, `${reason}.`);
    if (!result) error = 'Titipan ini sudah dibatalkan atau sudah diperiksa.';
  }
</script>

<dialog use:modal aria-labelledby="check-title" {onclose}>
  {#if result}
    <div class="done">
      {#if result.status === 'Ditolak'}
        <h2 id="check-title">Minyak ditolak</h2>
        <p>{result.note} Jangan dicampur ke jeriken. Sampaikan cara menyimpan yang benar ke {result.contributor}:</p>
        <ul class="tips"><li>Tunggu minyak dingin, lalu saring.</li><li>Simpan di wadah kering yang tertutup.</li><li>Jangan campur air, sabun, atau oli.</li></ul>
      {:else}
        <h2 id="check-title">{fmt(result.liters)} liter diterima</h2>
        <p>Tuang ke jeriken <b>kelas {result.grade}</b>, untuk {gradeOf(result.grade).goes.toLowerCase()}.</p>
        {#if result.voucher}<p>Voucher untuk {result.contributor}:</p><VoucherTicket deposit={result} />{/if}
      {/if}
      <button class="btn big" onclick={onclose}>Selesai</button>
    </div>
  {:else}
    <form novalidate onsubmit={submit} onchange={() => error = ''}>
      <div class="panel-head">
        <h2 id="check-title">{deposit ? `Periksa ${deposit.code}` : 'Catat titipan'}</h2>
        <button type="button" class="close" aria-label="Tutup" onclick={onclose}><Icon name="close" /></button>
      </div>
      {#if deposit}
        <p>Dari <b>{deposit.contributor}</b>. Ukur ulang dan cocokkan kelasnya.</p>
        {#if deposit.photo}<img class="photo-preview" src={deposit.photo} alt="Foto minyak dari {deposit.contributor}" />{/if}
      {:else}
        <fieldset class="choice three">
          <legend>Minyak dari</legend>
          <label><input type="radio" value="Rumah tangga" bind:group={category} /><span>Warga</span></label>
          <label><input type="radio" value="UMKM" bind:group={category} /><span>UMKM</span></label>
          <label><input type="radio" value="Dapur mitra" bind:group={category} /><span>Dapur sendiri</span></label>
        </fieldset>
        {#if !own}<label>Nama penitip<input bind:value={contributor} autocomplete="off" placeholder="Contoh: Ibu Rina" /></label>{/if}
      {/if}
      <div class="field"><label for="check-liters">Takaran (liter)</label><div><Stepper id="check-liters" bind:value={liters} /></div></div>
      <fieldset class="plain"><legend>Kelas minyak</legend><GradePick bind:value={grade} /></fieldset>
      {#if grade === 'C'}
        <label>Alasan ditolak<select bind:value={reason}>{#each reasons as r}<option>{r}</option>{/each}</select></label>
      {:else if grade && liters && !own}
        <p class="estimate"><span>Voucher yang terbit</span><strong>{rupiah(voucherFor(liters, grade))}</strong></p>
      {/if}
      {#if error}<p class="form-error" role="alert">{error}</p>{/if}
      <button class="btn big" class:reject={grade === 'C'}>{grade === 'C' ? 'Tolak minyak' : 'Terima minyak'}</button>
    </form>
  {/if}
</dialog>
