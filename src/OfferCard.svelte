<script lang="ts">
  import type { Snippet } from 'svelte';
  import { points } from './store.svelte';
  import { fmt, fmtDate, mapsUrl } from './format';
  import { modal } from './ui.svelte';
  import type { Offer } from './types';
  import Jar from './Jar.svelte';
  import MapPin from './MapPin.svelte';
  import Steps from './Steps.svelte';

  let { offer, showOwner = false, actions }: { offer: Offer; showOwner?: boolean; actions?: Snippet } = $props();
  let zoom = $state(false);
  const point = $derived(points.find(p => p.id === offer.pointId));
  const delivery = $derived(
    offer.method === 'Dijemput'
      ? `Dijemput${offer.address ? `: ${offer.address}` : ''}`
      : `Diantar ke ${point?.name ?? 'titik pengumpulan'}`
  );
</script>

<article class="offer">
  {#if offer.photo}
    <button class="offer-media" aria-label="Perbesar foto minyak" onclick={() => zoom = true}><img src={offer.photo} alt="Foto minyak dari {offer.contributor}" /></button>
  {:else}
    <div class="offer-media"><Jar quality={offer.quality} /></div>
  {/if}
  <div class="offer-body">
    <div class="offer-top">
      <div>
        {#if showOwner}<b>{offer.contributor}</b><small>{offer.category}, {fmtDate(offer.date)}</small>
        {:else}<b>{fmtDate(offer.date)}</b>{/if}
      </div>
      <strong class="volume">{fmt(offer.liters)} L</strong>
    </div>
    <p>Kualitas {offer.quality.toLowerCase()}. {delivery}.</p>
    {#if offer.note}<p class="offer-note">“{offer.note}”</p>{/if}
    {#if offer.location}
      <a class="map-link" href={mapsUrl(offer.location)} target="_blank" rel="noopener noreferrer"><MapPin />Buka lokasi di Google Maps</a>
    {/if}
  </div>
  <Steps status={offer.status} />
  {#if actions}<div class="offer-actions">{@render actions()}</div>{/if}
</article>

{#if zoom}
  <dialog class="photo" use:modal aria-label="Foto minyak" onclose={() => zoom = false}>
    <img src={offer.photo} alt="Foto minyak dari {offer.contributor}" />
    <button class="btn" onclick={() => zoom = false}>Tutup</button>
  </dialog>
{/if}
