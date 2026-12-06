import React from 'react';
import { createRoot } from 'react-dom/client';
import Landing from './Landing.jsx';
import './landing.css';
import { initAnalytics } from '../lib/analytics.js';

initAnalytics();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Landing />
  </React.StrictMode>
);
