<script lang="ts">
  import { onMount } from 'svelte';
  import { FRAME, LIGHT_LIMIT, analyze, square, toPhoto } from './scan';
  import { gradeOf } from './quality';
  import { modal } from './ui.svelte';
  import type { Scan } from './types';
  import Icon from './Icon.svelte';

  let { onresult, onclose }: { onresult: (photo: string, scan: Scan) => void; onclose: () => void } = $props();

  let video = $state<HTMLVideoElement>();
  let camera = $state<'mencari' | 'siap' | 'tidak ada'>('mencari');
  let shot = $state.raw<{ photo: string; scan: Scan }>();
  let reading = $state(false);
  let error = $state('');
  let stream: MediaStream | undefined;

  onMount(() => {
    let closed = false;
    (async () => {
      try {
        const found = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
        if (closed) { found.getTracks().forEach(t => t.stop()); return; }
        stream = found;
        video!.srcObject = found;
        await video!.play();
        camera = 'siap';
      } catch {
        camera = 'tidak ada';
      }
    })();
    return () => { closed = true; stream?.getTracks().forEach(t => t.stop()); };
  });

  function read(source: CanvasImageSource, width: number, height: number) {
    error = '';
    const canvas = square(source, width, height);
    shot = { photo: toPhoto(canvas), scan: analyze(canvas) };
    // Jeda singkat supaya petugas melihat bagian mana yang dibaca.
    reading = true;
    setTimeout(() => reading = false, 900);
  }

  async function pickFile(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const image = await createImageBitmap(file);
      read(image, image.width, image.height);
    } catch {
      error = 'Foto tidak bisa dibuka. Coba foto lain berformat JPG atau PNG.';
    }
    input.value = '';
  }
</script>

<dialog use:modal class="scan" aria-labelledby="scan-title" {onclose}>
  <div class="scan-body">
    <div class="panel-head">
      <h2 id="scan-title">Scan minyak</h2>
      <button type="button" class="close" aria-label="Tutup" onclick={onclose}><Icon name="close" /></button>
    </div>

    <div class="viewer" class:reading style="--frame:{FRAME * 100}%">
      <!-- svelte-ignore a11y_media_has_caption -->
      <video bind:this={video} playsinline muted hidden={!!shot || camera !== 'siap'}></video>
      {#if shot}<img src={shot.photo} alt="Minyak yang dipindai" />{/if}
      {#if shot || camera === 'siap'}<div class="frame"></div>{:else}<p>{camera === 'mencari' ? 'Menyalakan kamera...' : 'Kamera tidak tersedia atau izinnya ditolak. Pakai foto dari galeri.'}</p>{/if}
    </div>

    {#if shot && !reading}
      <div class="scan-result" role="status">
        {#if shot.scan.guess}
          <span class="grade-chip grade-{shot.scan.guess}">{shot.scan.guess}</span>
          <div><b>Mirip {gradeOf(shot.scan.guess).name.toLowerCase()}</b><small>Tingkat terang {shot.scan.light} dari 100, batas bersih {LIGHT_LIMIT}.</small></div>
        {:else}
          <div><b>Warnanya tidak mirip minyak</b><small>Pastikan minyak memenuhi bingkai, lalu scan ulang. Atau tentukan sendiri kelasnya.</small></div>
        {/if}
      </div>
      <div class="scan-actions">
        <button type="button" class="btn line" onclick={() => shot = undefined}>Scan ulang</button>
        <button type="button" class="btn" onclick={() => onresult(shot!.photo, shot!.scan)}>Pakai hasil ini</button>
      </div>
    {:else if shot}
      <p class="scan-hint" role="status">Membaca warna minyak...</p>
    {:else}
      <p class="scan-hint">Tuang ke gelas bening, lalu penuhi bingkai dengan minyaknya.</p>
      <div class="scan-actions">
        <label class="btn line"><Icon name="image" />Dari galeri<input class="sr" type="file" accept="image/*" onchange={pickFile} /></label>
        <button type="button" class="btn" disabled={camera !== 'siap'} onclick={() => read(video!, video!.videoWidth, video!.videoHeight)}><Icon name="scan" />Scan</button>
      </div>
    {/if}
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <p class="hint-left">Perkiraan dari warna foto. Model AI belum dilatih, jadi keputusan tetap di petugas.</p>
  </div>
</dialog>
