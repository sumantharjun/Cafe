import React, { useEffect } from 'react';

const TawkToWidget = () => {
  useEffect(() => {
    const tawkToScript = document.createElement('script');
    tawkToScript.defer = true;
    tawkToScript.async = true;
    tawkToScript.src = 'https://embed.tawk.to/_s/v4/app/6579dd43930/languages/en.js';
    tawkToScript.charset = 'UTF-8';
    document.head.appendChild(tawkToScript);

    return () => {
      document.head.removeChild(tawkToScript);
    };
  }, []);

  return null;
};

export default TawkToWidget;
