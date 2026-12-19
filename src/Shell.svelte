<script lang="ts" module>
  import type { IconName } from './Icon.svelte';
  export type NavItem = { page: string; short?: string; icon: IconName; intro: string; badge?: number };
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { logout, resetDemo } from './store.svelte';
  import { notify } from './ui.svelte';
  import Icon from './Icon.svelte';
  import Logo from './Logo.svelte';

  // Kerangka dashboard mitra dan pengumpul; "tone" membedakan warnanya.
  let { nav, active = $bindable(), who, tone, action, children }: {
    nav: NavItem[]; active: string; who: string; tone: 'mitra' | 'pengepul'; action?: Snippet; children: Snippet;
  } = $props();
  const current = $derived(nav.find(n => n.page === active)!);

  function go(page: string) {
    active = page;
    window.scrollTo(0, 0);
  }

  function reset() {
    if (confirm('Kembalikan seluruh data demo ke kondisi awal?')) {
      resetDemo();
      notify('Data demo direset.');
    }
  }
</script>

<svelte:head><title>{active} | Jelantara</title></svelte:head>

{#snippet brand()}<div class="brand"><Logo /><strong>Jelantara</strong></div>{/snippet}
{#snippet badge(item: NavItem)}{#if item.badge}<span class="badge" aria-label="{item.badge} perlu ditangani">{item.badge}</span>{/if}{/snippet}
{#snippet demoNote()}
  <div class="demo-note">
    <p><b>{who}</b><br />Mode demo, data hanya tersimpan di browser ini.</p>
    <button onclick={logout}>Ganti pengguna</button>
    <button onclick={reset}>Reset data demo</button>
  </div>
{/snippet}

<div class="shell {tone}">
  <aside class="sidebar">
    {@render brand()}
    <nav aria-label="Menu utama">
      {#each nav as item}
        <button aria-current={active === item.page ? 'page' : undefined} onclick={() => go(item.page)}><Icon name={item.icon} />{item.page}{@render badge(item)}</button>
      {/each}
    </nav>
    {@render demoNote()}
  </aside>
  <div class="mobile-top">{@render brand()}<span class="mobile-who">{who}</span></div>
  <main>
    <header class="page-head">
      <div><h1>{active}</h1><p>{current.intro}</p></div>
      {@render action?.()}
    </header>
    {@render children()}
    <footer>{@render demoNote()}<p>© 2026 Jelantara. Prototipe hackathon.</p></footer>
  </main>
  <nav class="bottom-nav" aria-label="Menu utama">
    {#each nav as item}
      <button aria-current={active === item.page ? 'page' : undefined} onclick={() => go(item.page)}><Icon name={item.icon} />{item.short ?? item.page}{@render badge(item)}</button>
    {/each}
  </nav>
</div>
