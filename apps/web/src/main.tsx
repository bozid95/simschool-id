import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import './index.css';
import App from './App.tsx';
import { UnregisteredDomain } from './app/unregistered-domain';
import { api } from './lib/api';
import { isPrimaryHost, SELF_HOSTED, setCustomDomainSlug } from './lib/site-host';
import { createAppRouter } from './router';

type HostMode = 'primary' | 'custom' | 'self-hosted' | 'unregistered';

async function siteSlugForHost(): Promise<string | null> {
  try {
    const { slug } = await api<{ slug: string }>(
      `/public/blog/site-by-host?host=${encodeURIComponent(window.location.hostname)}`,
    );
    return slug;
  } catch {
    return null;
  }
}

async function resolveHostMode(): Promise<HostMode> {
  if (SELF_HOSTED) {
    setCustomDomainSlug(await siteSlugForHost());
    return 'self-hosted';
  }
  if (isPrimaryHost()) return 'primary';
  const slug = await siteSlugForHost();
  if (slug === null) return 'unregistered';
  setCustomDomainSlug(slug);
  return 'custom';
}

void resolveHostMode().then((mode) => {
  document.documentElement.dataset.hostMode = mode;
  if (mode === 'unregistered') {
    document.title = 'Website belum terhubung';
    const robots = document.querySelector('meta[name="robots"]');
    robots?.setAttribute('content', 'noindex, nofollow');
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {mode === 'unregistered' ? (
        <UnregisteredDomain host={window.location.hostname} />
      ) : (
        <App router={createAppRouter(mode)} />
      )}
    </StrictMode>,
  );
});
