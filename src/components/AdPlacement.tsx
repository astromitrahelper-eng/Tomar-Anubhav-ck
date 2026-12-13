import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

interface AdPlacementProps {
  slotId?: string;
  className?: string;
}

/**
 * AdSense-ready responsive ad slot.
 * Strictly renders ONLY when a valid Google AdSense publisher ID is configured in Admin SEO settings.
 * Never displays fake advertisements or placeholder ads.
 */
export function AdPlacement({ slotId = 'auto', className = '' }: AdPlacementProps) {
  const { settings } = useApp();
  const clientId = settings.seo.adsenseClientId?.trim();
  const isConfigured = Boolean(clientId && /^ca-pub-\d+$/i.test(clientId));

  useEffect(() => {
    if (!isConfigured) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // AdSense script not ready yet
    }
  }, [isConfigured, slotId]);

  if (!isConfigured) {
    return null;
  }

  return (
    <div className={`my-6 overflow-hidden ${className}`} aria-label="Advertisement">
      <ins
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
