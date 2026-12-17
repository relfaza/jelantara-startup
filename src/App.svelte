<script lang="ts">
  import { session } from './store.svelte';
  import { toast } from './ui.svelte';
  import Login from './Login.svelte';
  import Pengepul from './Pengepul.svelte';
  import Warga from './Warga.svelte';
</script>

{#if !session.user}
  <Login />
{:else if session.user.role === 'pengepul'}
  <Pengepul />
{:else}
  <Warga user={session.user} />
{/if}

<div class="toast" role="status" class:show={toast.message}>{toast.message}</div>
