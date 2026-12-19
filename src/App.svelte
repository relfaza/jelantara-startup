<script lang="ts">
  import { session } from './store.svelte';
  import { toast } from './ui.svelte';
  import Login from './Login.svelte';
  import Mitra from './Mitra.svelte';
  import Pengepul from './Pengepul.svelte';
  import Warga from './Warga.svelte';

  // Warga langsung melihat peta; hanya petugas yang perlu masuk.
  let staff = $state(false);
  $effect(() => { if (session.user) staff = false; });
</script>

{#if session.user?.role === 'pengepul'}
  <Pengepul />
{:else if session.user?.role === 'mitra'}
  <Mitra mitraId={session.user.mitraId} />
{:else if staff}
  <Login onback={() => staff = false} />
{:else}
  <Warga onstaff={() => staff = true} />
{/if}

<div class="toast" role="status" class:show={toast.message}>{toast.message}</div>
