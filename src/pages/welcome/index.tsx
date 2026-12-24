import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Music, VolumeX } from 'lucide-react';
import { navigateTo } from '../../router/routes';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CountdownHero } from './components/CountdownHero';
import { LoveLetterCard } from './components/LoveLetterCard';
import { PolaroidGallery } from './components/PolaroidGallery';
import { WELCOME_CONFIG, WELCOME_MEMORIES } from './data';
import { APP_NAVIGATE_EVENT } from '../../router/routes';
import {
  getArrivalSnapshot,
  readStageOverrideFromUrl,
  type ArrivalStage,
} from './utils/countdown';
import { warmSynth } from './utils/warmSynth';
import './welcome.css';

export function WelcomePage() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [stageOverride, setStageOverride] = useState<ArrivalStage | undefined>(() =>
    readStageOverrideFromUrl()
  );
  const [isMusicOn, setIsMusicOn] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const arrivedBurstDoneRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    const syncStage = () => {
      setStageOverride(readStageOverrideFromUrl());
    };
    window.addEventListener('popstate', syncStage);
    window.addEventListener('hashchange', syncStage);
    window.addEventListener(APP_NAVIGATE_EVENT, syncStage);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('popstate', syncStage);
      window.removeEventListener('hashchange', syncStage);
      window.removeEventListener(APP_NAVIGATE_EVENT, syncStage);
      warmSynth.stop();
    };
  }, []);

  const snapshot = useMemo(
    () => getArrivalSnapshot(nowMs, stageOverride),
    [nowMs, stageOverride]
  );

  useEffect(() => {
    if (snapshot.stage === 'arrived' && !arrivedBurstDoneRef.current) {
      arrivedBurstDoneRef.current = true;
      setBurstTrigger((prev) => prev + 1);
    }
    if (snapshot.stage !== 'arrived') {
      arrivedBurstDoneRef.current = false;
    }
  }, [snapshot.stage]);

  const toggleMusic = () => {
    const nextState = warmSynth.toggle();
    setIsMusicOn(nextState);
  };

  return (
    <div className="wc-page">
      <AmbientBackdrop burstTrigger={burstTrigger} />

      <header className="wc-topbar">
        <div className="wc-topbar-left">
          <button
            type="button"
            className="wc-home-btn"
            onClick={() => navigateTo('/')}
            aria-label="返回导航首页"
          >
            <ArrowLeft size={14} />
            <span>首页</span>
          </button>

          <div className="wc-brand-pill">
            <span className="wc-brand-dot" />
            <span>{WELCOME_CONFIG.trainCode}</span>
          </div>
        </div>

        <button
          type="button"
          className={`wc-music-btn ${isMusicOn ? 'is-playing' : ''}`}
          onClick={toggleMusic}
          aria-label={isMusicOn ? '关闭背景轻音乐' : '播放背景轻音乐'}
        >
          {isMusicOn ? <Music size={15} /> : <VolumeX size={15} />}
          <span>{isMusicOn ? '柔音伴行中' : '轻音乐'}</span>
        </button>
      </header>

      <main className="wc-main">
        <CountdownHero snapshot={snapshot} />
        <PolaroidGallery memories={WELCOME_MEMORIES} />
        <LoveLetterCard
          isArrived={snapshot.stage === 'arrived'}
          onTriggerHug={() => setBurstTrigger((prev) => prev + 1)}
        />
      </main>

      <footer className="wc-footer">
        <p>专为{WELCOME_CONFIG.recipientName}点亮的归途小站 · 2026.12.29</p>
      </footer>
    </div>
  );
}

export default WelcomePage;
