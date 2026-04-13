import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';

const NavigationLoader = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let timer;
    const handleStart = (url) => {
      if (url !== router.asPath) {
        console.debug('[NavLoader] routeChangeStart -> show loader', url);
        setLoading(true);
      }
    };

    const handleComplete = () => {
      // Minimum 2 seconds loading
      timer = setTimeout(() => {
        setLoading(false);
      }, 2000);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    // Tab / client-side UI switching: show loader when user clicks a tab-like control
    // Targets common tab patterns: role="tab", data-bs-toggle="tab", data-toggle="tab"
    const tabClickHandler = (e) => {
      try {
        const el = e.target.closest('[role="tab"], [data-bs-toggle="tab"], [data-toggle="tab"]');
        if (el) {
          console.debug('[NavLoader] tab click -> show loader', el);
          setLoading(true);
          // hide after a short delay to avoid being stuck (tabs are usually instant)
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => setLoading(false), 600);
        }
      } catch (_) {}
    };

    document.addEventListener('click', tabClickHandler, true);

    // Expose debug helpers on window for manual testing
    try {
      if (typeof window !== 'undefined') {
        window.__navLoader = {
          show: () => { console.debug('[NavLoader] window.show()'); setLoading(true); },
          hide: () => { console.debug('[NavLoader] window.hide()'); setLoading(false); }
        };
      }
    } catch (_) {}

    return () => {
      if (timer) clearTimeout(timer);
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
      document.removeEventListener('click', tabClickHandler, true);
      try { if (typeof window !== 'undefined' && window.__navLoader) delete window.__navLoader; } catch(_){}
    };
  }, [router]);

  if (!loading) return null;
  console.debug('[NavLoader] rendering loader visible');

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[rgba(247,243,233,0.85)]" style={{ zIndex: 2147483647, pointerEvents: 'auto' }}>
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          {/* Spinning border (subtle) */}
          <div className="w-28 h-28 rounded-full border-4 border-[rgba(0,0,0,0.06)] border-t-[rgba(34,197,94,0.9)] animate-spin"></div>

          {/* Provided image in center */}
          <div className="absolute inset-0 flex items-center justify-center">
            <img
              src="/images/1765304142711.jpg"
              alt="Loading..."
              className="w-16 h-16 object-cover rounded-full"
            />
          </div>
        </div>

        <p className="text-black font-medium text-sm">Loading...</p>
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default NavigationLoader;
