import React from 'react';
import { createRoot } from 'react-dom/client';
import { equipment, type EquipmentId } from './catalog';
import Workbench from './Workbench';

const candidate = new URLSearchParams(location.search).get('case') ?? 'S11-FBC';
const scenario = Object.prototype.hasOwnProperty.call(equipment, candidate) ? candidate as EquipmentId : 'S11-FBC';
const root = document.getElementById('root');
if (!root) throw new Error('Equipment preview root missing');
const allowLoopback = import.meta.env.DEV || import.meta.env.VITE_RND_EQUIPMENT_PREVIEW === 'true';
const allowed = allowLoopback && ['localhost', '127.0.0.1'].includes(location.hostname);
createRoot(root).render(<React.StrictMode>{allowed ? <Workbench initialEquipment={scenario} /> :
  <main><h1>Pratinjau ini tersedia di lingkungan latihan lokal.</h1></main>}</React.StrictMode>);
