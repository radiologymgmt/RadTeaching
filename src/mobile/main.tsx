import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from '../components/ErrorBoundary';
import '../index.css';
import { MobileApp } from './MobileApp';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <MobileApp />
  </ErrorBoundary>
);
