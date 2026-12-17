<script lang="ts">
  const uid = $props.id();
</script>

<!-- Pin empat warna bergaya Google Maps. -->
<svg viewBox="0 0 40 56" aria-hidden="true">
  <defs><clipPath id={uid}><path d="M20 0A20 20 0 0 0 0 20C0 27 3 32 7 37C12 43 15.5 48 17.5 53.5C18.5 56.5 21.5 56.5 22.5 53.5C24.5 48 28 43 33 37C37 32 40 27 40 20A20 20 0 0 0 20 0Z" /></clipPath></defs>
  <g clip-path="url(#{uid})">
    <rect width="40" height="56" fill="#34a853" />
    <path d="M20 20L-6 51V14L4 6Z" fill="#fbbc04" />
    <path d="M20 20L-4 48V20L4.6 7.2Z" fill="#fbbc04" />
    <path d="M20 20L4.6 7.2L-6 20V-4H14Z" fill="#ea4335" />
    <path d="M20 20L4.6 7.2L12 -4H27Z" fill="#1a73e8" />
    <path d="M20 20L27 -4H46V8L35.4 7.2Z" fill="#4285f4" />
  </g>
  <circle cx="20" cy="20" r="7.6" fill="#fff" />
</svg>
