const cliente = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/**
 * Código do Google AdSense. É uma tag comum, e não next/script, porque o React leva esta
 * para o <head>, onde o Google a procura para aprovar o site.
 */
export function AdSense() {
  if (!cliente) return null;
  return (
    // eslint-disable-next-line @next/next/no-sync-scripts
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cliente}`}
      crossOrigin="anonymous"
    />
  );
}
