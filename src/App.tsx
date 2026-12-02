import React from 'react';
import { IdmrWorkspace } from './components/IdmrWorkspace';
import { ShowcaseSite } from './components/ShowcaseSite';

export default function App() {
  if (window.idmr?.isDesktop) {
    return <IdmrWorkspace />;
  }
  return <ShowcaseSite />;
}
