<script lang="ts">
  import { login } from './store.svelte';
  import { mitras } from './geo';
  import Icon, { type IconName } from './Icon.svelte';
  import Logo from './Logo.svelte';
  import Pour from './Pour.svelte';

  type Choice = 'Rumah tangga' | 'UMKM' | 'Mitra' | 'Pengepul';
  const choices: { id: Choice; icon: IconName; text: string }[] = [
    { id: 'Rumah tangga', icon: 'home', text: 'Titip minyak sisa masak di rumah' },
    { id: 'UMKM', icon: 'drop', text: 'Titip minyak sisa usaha kuliner' },
    { id: 'Mitra', icon: 'store', text: 'Warung, PKK, atau bank sampah yang menerima titipan' },
    { id: 'Pengepul', icon: 'truck', text: 'Menjemput dari mitra dan menyalurkan' }
  ];
  // Nama contoh supaya demo bisa langsung dimulai dengan data terisi.
  const names = $state({ 'Rumah tangga': 'Ibu Rina', UMKM: 'Katering Ayu' });

  let choice = $state<Choice>('Rumah tangga');
  let mitraId = $state(2);
  let error = $state('');

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (choice === 'Pengepul') return login({ role: 'pengepul' });
    if (choice === 'Mitra') return login({ role: 'mitra', mitraId });
    const name = names[choice].trim();
    if (!name) { error = 'Isi nama dulu.'; return; }
    login({ role: 'warga', name, category: choice });
  }
</script>

<svelte:head><title>Masuk | Jelantara</title></svelte:head>

<div class="login">
  <div class="login-art">
    <div class="brand"><Logo /><strong>Jelantara</strong></div>
    <Pour />
    <p>Titip minyak jelantah di warung terdekat, dapat voucher belanja.</p>
  </div>
  <form class="login-form" novalidate onsubmit={submit}>
    <h1>Masuk sebagai siapa?</h1>
    <fieldset class="roles">
      <legend class="sr">Jenis pengguna</legend>
      {#each choices as item}
        <label>
          <input type="radio" name="role" value={item.id} bind:group={choice} onchange={() => error = ''} />
          <span><Icon name={item.icon} /><span><b>{item.id}</b><small>{item.text}</small></span></span>
        </label>
      {/each}
    </fieldset>
    {#if choice === 'Mitra'}
      <label>Mitra
        <select bind:value={mitraId}>{#each mitras as m}<option value={m.id}>{m.name}, {m.area}</option>{/each}</select>
      </label>
    {:else if choice !== 'Pengepul'}
      <label>{choice === 'UMKM' ? 'Nama usaha' : 'Nama kamu'}
        <input bind:value={names[choice]} autocomplete="off" />
      </label>
    {/if}
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <button class="btn">Masuk</button>
    <p class="login-note">Versi demo, belum memakai kata sandi. Semua mitra dan angka di dalamnya hanya contoh.</p>
  </form>
</div>
