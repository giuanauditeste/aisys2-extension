import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import AiSysTab from './components/AiSysTab';

const container = document.getElementById('root');
if (container) {
  createRoot(container).render(<AiSysTab />);
}
