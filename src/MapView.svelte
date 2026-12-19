<script lang="ts" module>
  import type { LatLng } from './types';
  export type Marker = LatLng & { id: number; title: string; tone?: 'ready' | 'done'; text?: string };
</script>

<script lang="ts">
  import L from 'leaflet';
  import { onMount } from 'svelte';

  let { markers, selected, me, line, fit, label, onselect }: {
    markers: Marker[];
    selected?: number;
    /** Titik acuan pencarian atau gudang. */
    me?: LatLng & { title: string };
    /** Garis urutan rute. */
    line?: LatLng[];
    /** Titik yang harus masuk tampilan awal; bawaannya semua pin. */
    fit?: LatLng[];
    label: string;
    onselect?: (id: number) => void;
  } = $props();

  let box: HTMLDivElement;
  let map = $state.raw<L.Map>();
  let layer: L.LayerGroup;

  onMount(() => {
    const view = L.map(box, { scrollWheelZoom: false, zoomSnap: 0.5 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; kontributor <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(view);
    view.attributionControl.setPrefix('Leaflet');
    layer = L.layerGroup().addTo(view);
    view.setView([-7.79, 110.38], 11);
    map = view;
    const resize = new ResizeObserver(() => view.invalidateSize());
    resize.observe(box);
    return () => { resize.disconnect(); view.remove(); };
  });

  const pin = (text: string, kind: string) => {
    const node = document.createElement('span');
    node.textContent = text;
    return L.divIcon({ html: node, className: `pin ${kind}`, iconSize: [38, 46], iconAnchor: [19, 45] });
  };

  $effect(() => {
    if (!map) return;
    layer.clearLayers();
    if (line?.length) L.polyline(line.map(p => [p.lat, p.lng] as [number, number]), { color: '#0e3b2c', weight: 5, opacity: 0.85 }).addTo(layer);
    if (me) L.marker([me.lat, me.lng], { title: me.title, alt: me.title, keyboard: false, icon: L.divIcon({ className: 'me', iconSize: [22, 22] }) }).addTo(layer);
    for (const m of markers) {
      const marker = L.marker([m.lat, m.lng], {
        title: m.title, alt: m.title, riseOnHover: true, zIndexOffset: m.id === selected ? 1000 : 0,
        icon: pin(m.text ?? '', `${m.tone ?? ''} ${m.id === selected ? 'selected' : ''}`)
      }).addTo(layer);
      if (onselect) marker.on('click', () => onselect(m.id));
    }
  });

  // Tampilan menyesuaikan hanya saat titik acuan, pilihan, atau rute berganti.
  const focus = $derived(JSON.stringify([me?.lat, me?.lng, me && selected, line?.length]));
  $effect(() => {
    focus;
    if (!map) return;
    const chosen = markers.find(m => m.id === selected);
    let around: LatLng[] = line?.length ? line : fit ?? markers;
    if (!line?.length && me) {
      const near = [...markers].sort((a, b) => (a.lat - me.lat) ** 2 + (a.lng - me.lng) ** 2 - (b.lat - me.lat) ** 2 - (b.lng - me.lng) ** 2);
      around = [me, ...(chosen ? [chosen] : near.slice(0, 4))];
    }
    if (around.length) map.fitBounds(around.map(p => [p.lat, p.lng] as [number, number]), { padding: [46, 52], maxZoom: 14, animate: false });
  });
</script>

<div class="map" bind:this={box} role="region" aria-label={label}></div>
