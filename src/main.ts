import { mount } from 'svelte';
import App from './App.svelte';
import 'leaflet/dist/leaflet.css';
import './app.css';
import './warga.css';
import './alur.css';

const app = mount(App, { target: document.getElementById('app')! });
export default app;