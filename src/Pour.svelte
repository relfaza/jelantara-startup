<script lang="ts">
  const uid = $props.id();
  const can = 'M122 236Q122 218 138 214L150 211H262Q280 211 280 230V344Q280 360 264 360H138Q122 360 122 344Z';
</script>

<!-- Ilustrasi: minyak dari wajan dituang lewat corong ke jerigen. -->
<svg class="pour" viewBox="0 0 400 380" role="img" aria-label="Minyak bekas dari wajan dituang ke jerigen">
  <defs>
    <linearGradient id="{uid}-oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b516" /><stop offset="1" stop-color="#d97f06" /></linearGradient>
    <clipPath id="{uid}-can"><path d={can} /></clipPath>
  </defs>
  <ellipse cx="206" cy="361" rx="104" ry="10" fill="#0a2a1f" opacity=".22" />

  <!-- jerigen -->
  <path d="M196 214V196Q196 182 210 182H250Q264 182 264 196V214" fill="none" stroke="#2b8a66" stroke-width="15" />
  <rect x="140" y="188" width="36" height="28" fill="#dfe8e1" />
  <path d={can} fill="#fffdf6" />
  <g clip-path="url(#{uid}-can)">
    <rect x="120" y="282" width="164" height="80" fill="url(#{uid}-oil)" />
    <rect x="120" y="282" width="164" height="7" fill="#ffdc73" />
    <rect x="155" y="205" width="7" height="80" fill="#f0a51a" />
    <path d="M152 250L250 336M250 250L152 336" stroke="#0e3b2c" stroke-width="13" opacity=".07" stroke-linecap="round" />
    <rect x="256" y="205" width="28" height="160" fill="#0e3b2c" opacity=".13" />
    <rect x="132" y="238" width="8" height="106" rx="4" fill="#fff" opacity=".6" />
  </g>
  <path d={can} fill="none" stroke="#0e3b2c" stroke-width="4" />

  <!-- aliran minyak dan corong -->
  <path d="M146 92C156 104 154 124 154 168H165C165 120 168 100 158 82Z" fill="#f7b516" />
  <path d="M114 150H204L172 188V206H146V188Z" fill="#e4573d" />
  <path d="M178 150H204L172 188V206H162V186Z" fill="#b93d27" />
  <ellipse cx="159" cy="150" rx="45" ry="8" fill="#8f2c1a" />
  <path d="M153 140H166V152Q159 156 153 152Z" fill="#f7b516" />

  <!-- wajan miring -->
  <g transform="rotate(-24 250 70)">
    <path d="M146 60H344C340 112 302 138 245 138S150 112 146 60Z" fill="#33413a" />
    <path d="M300 60H344C340 112 302 138 245 138C286 128 300 100 300 60Z" fill="#1f2a25" />
    <ellipse cx="245" cy="60" rx="99" ry="17" fill="#526259" />
    <ellipse cx="236" cy="62" rx="86" ry="12" fill="url(#{uid}-oil)" />
    <path d="M166 59Q200 51 240 52" fill="none" stroke="#ffe08a" stroke-width="4" stroke-linecap="round" />
    <path d="M343 56Q372 48 372 66T341 78" fill="none" stroke="#1f2a25" stroke-width="10" stroke-linecap="round" />
  </g>
</svg>
