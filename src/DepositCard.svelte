<script lang="ts">
  import type { Snippet } from 'svelte';
  import { batchOf } from './store.svelte';
  import { mitraOf } from './geo';
  import { fmt, fmtDate } from './format';
  import { gradeOf } from './quality';
  import { modal } from './ui.svelte';
  import type { Deposit } from './types';
  import Jar from './Jar.svelte';
  import Steps from './Steps.svelte';

  // showOwner: dilihat mitra, jadi yang tampil nama penitip, bukan nama mitra.
  let { deposit, showOwner = false, actions }: { deposit: Deposit; showOwner?: boolean; actions?: Snippet } = $props();
  let zoom = $state(false);
  const batch = $derived(batchOf(deposit));
  const stage = $derived(batch?.status === 'Terkirim' ? 3 : deposit.routeId ? 2 : deposit.status === 'Diterima' ? 1 : 0);
</script>

<article class="offer">
  {#if deposit.photo}
    <button class="offer-media" aria-label="Perbesar foto minyak" onclick={() => zoom = true}><img src={deposit.photo} alt="Foto minyak dari {deposit.contributor}" /></button>
  {:else}
    <div class="offer-media"><Jar grade={deposit.grade} /></div>
  {/if}
  <div class="offer-body">
    <div class="offer-top">
      <div>
        <b>{showOwner ? deposit.contributor : mitraOf(deposit.mitraId).name}</b>
        <small>{showOwner ? deposit.category : mitraOf(deposit.mitraId).area}</small>
        <small>{deposit.code}, {fmtDate(deposit.date)}</small>
      </div>
      <strong class="volume">{fmt(deposit.liters)} L</strong>
    </div>
    <p>{deposit.status === 'Menunggu' ? 'Perkiraan kelas' : 'Kelas'} {deposit.grade}, {gradeOf(deposit.grade).name.toLowerCase()}.</p>
    {#if deposit.note}<p class="offer-note">{deposit.note}</p>{/if}
    {#if batch}<p class="offer-note">Masuk batch <b>{batch.code}</b> untuk {gradeOf(deposit.grade).goes.toLowerCase()}.</p>{/if}
  </div>
  {#if deposit.status === 'Ditolak'}
    <p class="rejected"><b>Ditolak mitra.</b> {gradeOf('C').advice}</p>
  {:else}
    <Steps steps={['Antar ke mitra', 'Diterima', 'Dijemput', 'Disalurkan']} at={stage} />
  {/if}
  {#if actions}<div class="offer-actions">{@render actions()}</div>{/if}
</article>

{#if zoom}
  <dialog class="photo" use:modal aria-label="Foto minyak" onclose={() => zoom = false}>
    <img src={deposit.photo} alt="Foto minyak dari {deposit.contributor}" />
    <button class="btn" onclick={() => zoom = false}>Tutup</button>
  </dialog>
{/if}
