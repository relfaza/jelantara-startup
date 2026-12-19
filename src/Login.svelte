<script lang="ts">
  import { login } from './store.svelte';
  import { mitras } from './geo';
  import type { User } from './types';
  import Icon, { type IconName } from './Icon.svelte';
  import Logo from './Logo.svelte';
  import Pour from './Pour.svelte';

  let { onback }: { onback: () => void } = $props();

  const choices: { id: User['role']; name: string; icon: IconName; text: string }[] = [
    { id: 'mitra', name: 'Mitra', icon: 'store', text: 'Menerima, memindai, dan memilah minyak warga' },
    { id: 'pengepul', name: 'Pengumpul', icon: 'truck', text: 'Menerima laporan mitra dan menjemput minyaknya' }
  ];
  let choice = $state<User['role']>('mitra');
  let mitraId = $state(2);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    login(choice === 'mitra' ? { role: 'mitra', mitraId } : { role: 'pengepul' });
  }
</script>

<svelte:head><title>Masuk petugas | Jelantara</title></svelte:head>

<div class="login">
  <div class="login-art">
    <div class="brand"><Logo /><strong>Jelantara</strong></div>
    <Pour />
    <p>Petugas memilah minyak bersih dan kotor, warga tinggal datang.</p>
  </div>
  <form class="login-form" novalidate onsubmit={submit}>
    <h1>Masuk petugas</h1>
    <fieldset class="roles">
      <legend class="sr">Peran</legend>
      {#each choices as item}
        <label>
          <input type="radio" name="role" value={item.id} bind:group={choice} />
          <span><Icon name={item.icon} /><span><b>{item.name}</b><small>{item.text}</small></span></span>
        </label>
      {/each}
    </fieldset>
    {#if choice === 'mitra'}
      <label>Tempat bertugas
        <select bind:value={mitraId}>{#each mitras as m}<option value={m.id}>{m.name}, {m.area}</option>{/each}</select>
      </label>
    {/if}
    <button class="btn">Masuk</button>
    <button type="button" class="link" onclick={onback}>Kembali ke peta mitra</button>
    <p class="login-note">Versi demo, belum memakai kata sandi. Semua mitra dan angka di dalamnya hanya contoh.</p>
  </form>
</div>
