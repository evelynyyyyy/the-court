import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const asset = (name) => `${import.meta.env.BASE_URL}assets/${name}`;

const ASSETS = {
  start: asset('start.jpeg'),
  loading: asset('loading.mp4'),
  home: asset('home.jpeg'),
  archive: asset('archive.jpeg'),
  gacha: asset('gacha-animated.webp'),
};

function preloadAssets() {
  [ASSETS.home, ASSETS.archive, ASSETS.gacha].forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  });

  const video = document.createElement('video');
  video.preload = 'auto';
  video.muted = true;
  video.playsInline = true;
  video.src = ASSETS.loading;
  video.load();
}

function ResponsiveArtboard({ src, designWidth, designHeight, alt = '', children }) {
  const hostRef = useRef(null);
  const [layout, setLayout] = useState(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const update = () => {
      const { width, height } = host.getBoundingClientRect();
      const scale = Math.max(width / designWidth, height / designHeight);
      const renderedWidth = designWidth * scale;
      const renderedHeight = designHeight * scale;
      setLayout({
        width: renderedWidth,
        height: renderedHeight,
        left: (width - renderedWidth) / 2,
        top: (height - renderedHeight) / 2,
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(host);
    return () => observer.disconnect();
  }, [designWidth, designHeight]);

  return (
    <div className="screen" ref={hostRef}>
      {layout && (
        <div className="artboard" style={layout}>
          <img className="artwork" src={src} alt={alt} draggable="false" />
          {children}
        </div>
      )}
    </div>
  );
}

function StartScreen({ onStart }) {
  return (
    <button className="full-screen-button" type="button" onClick={onStart} aria-label="Enter THE COURT">
      <ResponsiveArtboard src={ASSETS.start} designWidth={1033} designHeight={2245} alt="THE COURT start screen" />
    </button>
  );
}

function LoadingScreen({ onComplete }) {
  const videoRef = useRef(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    };

    const fallback = window.setTimeout(finish, 3400);
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise?.catch) playPromise.catch(() => {});
    }

    return () => window.clearTimeout(fallback);
  }, [onComplete]);

  return (
    <div className="screen loading-screen">
      <video
        ref={videoRef}
        className="loading-video"
        src={ASSETS.loading}
        autoPlay
        muted
        playsInline
        preload="auto"
        controls={false}
        disablePictureInPicture
        controlsList="nodownload noplaybackrate nofullscreen"
        onEnded={() => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete();
          }
        }}
        onContextMenu={(event) => event.preventDefault()}
      />
    </div>
  );
}

function HomeScreen({ onArchive }) {
  return (
    <ResponsiveArtboard src={ASSETS.home} designWidth={1033} designHeight={2245} alt="THE COURT home screen">
      <button className="hotspot archive-hotspot" type="button" onClick={onArchive} aria-label="Open Archive" />
    </ResponsiveArtboard>
  );
}

function ArchiveScreen() {
  const [animationKey, setAnimationKey] = useState(0);

  return (
    <ResponsiveArtboard src={ASSETS.archive} designWidth={707} designHeight={1536} alt="THE COURT Archive gacha machine">
      {animationKey > 0 && (
        <img
          key={animationKey}
          className="gacha-animation"
          src={`${ASSETS.gacha}?play=${animationKey}`}
          alt=""
          draggable="false"
          aria-hidden="true"
        />
      )}
      <button
        className="hotspot gacha-hotspot"
        type="button"
        onClick={() => setAnimationKey((value) => value + 1)}
        aria-label="Play gacha machine animation"
      />
    </ResponsiveArtboard>
  );
}

function App() {
  const initialScreen = location.hash === '#archive' ? 'archive' : 'start';
  const [screen, setScreen] = useState(initialScreen);

  useEffect(() => {
    preloadAssets();
    if (location.hash !== '#archive') {
      history.replaceState({ screen: 'start' }, '', `${location.pathname}${location.search}`);
    }

    const onPopState = () => {
      if (location.hash === '#archive') setScreen('archive');
      else setScreen('home');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openArchive = () => {
    history.pushState({ screen: 'archive' }, '', `${location.pathname}${location.search}#archive`);
    setScreen('archive');
  };

  return (
    <main className="page-shell">
      <div className="phone-stage">
        {screen === 'start' && <StartScreen onStart={() => setScreen('loading')} />}
        {screen === 'loading' && <LoadingScreen onComplete={() => setScreen('home')} />}
        {screen === 'home' && <HomeScreen onArchive={openArchive} />}
        {screen === 'archive' && <ArchiveScreen />}
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
