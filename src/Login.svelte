<script lang="ts">
  import { login } from './store.svelte';
  import Icon, { type IconName } from './Icon.svelte';
  import Logo from './Logo.svelte';
  import Pour from './Pour.svelte';

  type Choice = 'Rumah tangga' | 'UMKM' | 'Pengepul';
  const choices: { id: Choice; icon: IconName; text: string }[] = [
    { id: 'Rumah tangga', icon: 'home', text: 'Punya minyak sisa masak di rumah' },
    { id: 'UMKM', icon: 'drop', text: 'Warung, katering, atau usaha kuliner' },
    { id: 'Pengepul', icon: 'truck', text: 'Menerima dan menjemput setoran' }
  ];
  // Nama contoh supaya demo bisa langsung dimulai dengan data terisi.
  const names = $state({ 'Rumah tangga': 'Ibu Rina', UMKM: 'Warung Berkah' });

  let choice = $state<Choice>('Rumah tangga');
  let error = $state('');

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (choice === 'Pengepul') { login({ role: 'pengepul' }); return; }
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
    <p>Kumpulkan minyak jelantah dari dapur, setor lewat HP, dijemput pengepul.</p>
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
    {#if choice !== 'Pengepul'}
      <label>{choice === 'UMKM' ? 'Nama usaha' : 'Nama kamu'}
        <input bind:value={names[choice]} autocomplete="off" />
      </label>
    {/if}
    {#if error}<p class="form-error" role="alert">{error}</p>{/if}
    <button class="btn">Masuk</button>
    <p class="login-note">Versi demo, belum memakai kata sandi. Data hanya tersimpan di browser ini.</p>
  </form>
</div>
