import { RadAppearanceWidget } from './components/RadAppearanceWidget';
import './rad-appearance.css';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { MobileApp } from './mobile/MobileApp.tsx';
import { DeleteAccountPage } from './pages/DeleteAccountPage.tsx';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage.tsx';
import './index.css';

const pathname =
  typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/';

function RootRouter() {
  if (pathname === '/privacy') {
    return <PrivacyPolicyPage />;
  }
  if (pathname === '/delete-account') {
    return <DeleteAccountPage />;
  }
  if (pathname === '/mobile') {
    return <MobileApp />;
  }
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <RootRouter />
    <RadAppearanceWidget />
  </ErrorBoundary>
);

