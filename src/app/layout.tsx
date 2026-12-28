import './style.css';
export default function Layout({
  children
}: {
  children: React.ReactNode;
}) {
  return <html lang="en"><head><title>Nocturnal</title>
    <meta name="description" content="Discover films, series, anime, books, comics and games picked for your taste. Explore adaptations, compare your favourites and save tonight’s pick." />
    <meta name="theme-color" content="#100d10" />
    <meta name="color-scheme" content="dark" />
    <meta property="og:title" content="Nocturnal" />
    <meta property="og:description" content="Your personal late-night guide to what to watch, read and play." />
    <meta property="og:type" content="website" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" /><link rel="apple-touch-icon" href="/apple.png" /><link rel="manifest" href="/manifest.webmanifest" /></head><body suppressHydrationWarning>{children}</body></html>;
}
