<script lang="ts">
  const uid = $props.id();
</script>

<!-- Logo Jelantara: tetes minyak dengan huruf j, titiknya juga tetes minyak. -->
<svg class="logo" viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <linearGradient id="{uid}-oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a" /><stop offset=".55" stop-color="#ffc73a" /><stop offset="1" stop-color="#ee9a0c" /></linearGradient>
    <clipPath id="{uid}-drop"><path d="M32 3C32 3 53 25.5 53 40.5A21 21 0 0 1 11 40.5C11 25.5 32 3 32 3Z" /></clipPath>
  </defs>
  <path d="M32 3C32 3 53 25.5 53 40.5A21 21 0 0 1 11 40.5C11 25.5 32 3 32 3Z" fill="url(#{uid}-oil)" />
  <path d="M32 3C32 3 53 25.5 53 40.5A21 21 0 0 1 24 60C40 59 46 49 45 38C44 25 32 3 32 3Z" fill="#d97f06" opacity=".38" clip-path="url(#{uid}-drop)" />
  <path d="M36 34.5V43.5A7.5 7.5 0 0 1 21 43.5" fill="none" stroke="#0e3b2c" stroke-width="6.5" stroke-linecap="round" />
  <path d="M36 15.5C36 15.5 40.5 20.5 40.5 23.5A4.5 4.5 0 0 1 31.5 23.5C31.5 20.5 36 15.5 36 15.5Z" fill="#0e3b2c" />
</svg>
