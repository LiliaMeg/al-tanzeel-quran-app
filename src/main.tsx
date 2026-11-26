import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import { UserSessionProvider } from './contexts/UserSessionContext.tsx';
import { I18nProvider } from './i18n/I18nContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <I18nProvider>
      <UserSessionProvider>
        <App />
      </UserSessionProvider>
    </I18nProvider>
  </ErrorBoundary>
);
