import { Suspense, useEffect, useState } from 'react';
import {
  APP_NAVIGATE_EVENT,
  navigateTo,
  parseCurrentLocation,
  resolveRoute,
} from './routes';

function RouteFallback() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        background: '#0d0b14',
        color: '#f5e6d3',
        fontSize: '14px',
        letterSpacing: '0.08em',
      }}
    >
      <div
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          border: '2px solid rgba(246, 211, 139, 0.25)',
          borderTopColor: '#f6d38b',
          animation: 'routerSpin 0.8s linear infinite',
        }}
      />
      <span>正在点亮页面...</span>
      <style>{`@keyframes routerSpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function NotFoundView({ currentPath }: { currentPath: string }) {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'radial-gradient(circle at top, #1f162b 0%, #0d0b14 70%)',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          padding: '28px 24px',
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.06)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          textAlign: 'center',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div style={{ fontSize: '32px', marginBottom: '10px' }}>✨</div>
        <h2 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 600 }}>
          还没有这个页面哦
        </h2>
        <p style={{ margin: '0 0 22px', fontSize: '13px', color: 'rgba(248, 250, 252, 0.68)' }}>
          当前路径：{currentPath}
        </p>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => navigateTo('/')}
            style={{
              padding: '9px 15px',
              borderRadius: '999px',
              border: 'none',
              background: 'linear-gradient(135deg, #f6d38b, #e8a87c)',
              color: '#1e131d',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            导航首页
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/christmas')}
            style={{
              padding: '9px 14px',
              borderRadius: '999px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#f8fafc',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Christmas
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/welcome')}
            style={{
              padding: '9px 14px',
              borderRadius: '999px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#f8fafc',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Welcome
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/eat')}
            style={{
              padding: '9px 14px',
              borderRadius: '999px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#f8fafc',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Eat
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppRouter() {
  const [location, setLocation] = useState(() => parseCurrentLocation());

  useEffect(() => {
    const sync = () => {
      setLocation(parseCurrentLocation());
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    window.addEventListener(APP_NAVIGATE_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
      window.removeEventListener(APP_NAVIGATE_EVENT, sync);
    };
  }, []);

  const matched = resolveRoute(location.path);

  useEffect(() => {
    const body = document.body;
    const classesToRemove: string[] = [];
    body.classList.forEach((cls) => {
      if (cls.startsWith('route-')) {
        classesToRemove.push(cls);
      }
    });
    classesToRemove.forEach((cls) => body.classList.remove(cls));

    if (matched) {
      document.title = matched.title;
      body.classList.add(`route-${matched.key}`);
    } else {
      document.title = '页面未找到 · Starlight Moments';
      body.classList.add('route-not-found');
    }
  }, [matched]);

  if (!matched) {
    return <NotFoundView currentPath={location.path} />;
  }

  const ActivePage = matched.component;

  return (
    <Suspense fallback={<RouteFallback />}>
      <ActivePage />
    </Suspense>
  );
}
