import './christmas.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Globe,
  HelpCircle,
  Home,
  Images,
  Music,
  Palette,
  Sparkles,
  Trees,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { navigateTo } from '../../router/routes';
import { GiftModal, GuideModal, MemoryModal, WishModal } from './components/Modals';
import { ChristmasScene } from './scene/ChristmasScene';
import {
  GIFT_SURPRISES,
  I18N,
  INITIAL_MEMORIES,
  type AuroraTheme,
  type GiftItem,
  type Language,
  type MemoryItem,
  type WishBullet,
} from './types/christmas';
import { musicBox } from './utils/musicBox';

const THEME_ORDER: AuroraTheme[] = ['aurora', 'nebula', 'warm'];

function useChristmasCountdown() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return useMemo(() => {
    const year = now.getFullYear();
    const target = new Date(year, 11, 25, 0, 0, 0);
    // 如果今年圣诞节已过，则计算明年
    if (now.getTime() > new Date(year, 11, 26, 0, 0, 0).getTime()) {
      target.setFullYear(year + 1);
    }
    const diff = target.getTime() - now.getTime();
    if (diff <= 0) {
      return { isToday: true, days: 0, hours: 0, mins: 0, secs: 0 };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    return { isToday: false, days, hours, mins, secs };
  }, [now]);
}

export function ChristmasPage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ChristmasScene | null>(null);

  const [lang, setLang] = useState<Language>('zh');
  const [isBloomed, setIsBloomed] = useState(false);
  const [theme, setTheme] = useState<AuroraTheme>('aurora');
  const [isMusicOn, setIsMusicOn] = useState(false);

  const [memories, setMemories] = useState<MemoryItem[]>(INITIAL_MEMORIES);
  const [activeMemoryId, setActiveMemoryId] = useState<string | null>(null);
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const [showWishModal, setShowWishModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [wishes, setWishes] = useState<WishBullet[]>([]);

  const t = I18N[lang];
  const countdown = useChristmasCountdown();

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const scene = new ChristmasScene(el, INITIAL_MEMORIES, {
      onSelectMemory: (memoryId) => setActiveMemoryId(memoryId),
      onSelectGift: (giftIndex) => {
        const surprise = GIFT_SURPRISES[giftIndex % GIFT_SURPRISES.length];
        setActiveGift(surprise);
      },
    });
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
      musicBox.stop();
    };
  }, []);

  const toggleBloom = useCallback(() => {
    setIsBloomed((prev) => {
      const next = !prev;
      sceneRef.current?.setBloomed(next);
      return next;
    });
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = THEME_ORDER[(THEME_ORDER.indexOf(prev) + 1) % THEME_ORDER.length];
      sceneRef.current?.setTheme(next);
      return next;
    });
  }, []);

  const toggleMusic = useCallback(() => {
    const playing = musicBox.toggle();
    setIsMusicOn(playing);
  }, []);

  const handleUploadPhoto = useCallback((memoryId: string, url: string) => {
    setMemories((prev) => prev.map((m) => (m.id === memoryId ? { ...m, customImageUrl: url } : m)));
    sceneRef.current?.updateMemoryTexture(memoryId, url);
  }, []);

  const handleSendWish = useCallback(
    (text: string) => {
      sceneRef.current?.launchWishStar();
      const bullet: WishBullet = {
        id: `${Date.now()}-${Math.random()}`,
        text,
        author: t.wishDefaultAuthor,
        timestamp: Date.now(),
      };
      setWishes((prev) => [...prev.slice(-8), bullet]);
    },
    [t.wishDefaultAuthor]
  );

  return (
    <div className="app-root">
      {/* 3D 全屏舞台 */}
      <div ref={stageRef} className="canvas-stage" />

      {/* 顶部栏 */}
      <header className="top-bar">
        <div className="brand-badge glass-pill">
          <span className="brand-icon">🎄</span>
          <div className="brand-text">
            <h1>{t.brandTitle}</h1>
            <p>{t.brandSubtitle}</p>
          </div>
        </div>

        <div className="top-controls">
          <div className="countdown-pill glass-pill">
            <span>✨ {t.countdownLabel}:</span>
            {countdown.isToday ? (
              <strong>{t.countdownToday}</strong>
            ) : (
              <strong>
                {countdown.days}
                {t.days} {String(countdown.hours).padStart(2, '0')}
                {t.hours} {String(countdown.mins).padStart(2, '0')}
                {t.mins} {String(countdown.secs).padStart(2, '0')}
                {t.secs}
              </strong>
            )}
          </div>

          <button className="status-pill glass-pill" onClick={toggleBloom} title={isBloomed ? t.gatherBtn : t.bloomBtn}>
            <span className={`status-dot ${isBloomed ? 'bloom' : 'quiet'}`} />
            <span>{isBloomed ? t.statusBloom : t.statusQuiet}</span>
          </button>

          <button
            className="lang-btn glass-pill"
            onClick={() => navigateTo('/')}
            aria-label={lang === 'zh' ? '返回导航首页' : 'Back to Home'}
          >
            <Home size={14} />
            <span>{lang === 'zh' ? '首页' : 'Home'}</span>
          </button>

          <button
            className="lang-btn glass-pill"
            onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
            aria-label="Switch Language"
          >
            <Globe size={14} />
            <span>{lang === 'zh' ? '简体中文' : 'English'}</span>
          </button>
        </div>
      </header>

      {/* 许愿弹幕流 */}
      <div className="wish-ticker-wrap">
        {wishes.map((w, idx) => (
          <div
            key={w.id}
            className="wish-bullet"
            style={{ top: `${(idx % 2) * 18}px` }}
          >
            🌠 {w.text}
          </div>
        ))}
      </div>

      {/* 右侧（桌面端）/ 底部（移动端）玻璃拟态功能栏 */}
      <aside className="side-dock">
        <button
          className={`dock-btn glass-pill ${isBloomed ? 'active' : ''}`}
          onClick={toggleBloom}
          title={isBloomed ? t.gatherBtn : t.bloomBtn}
        >
          {isBloomed ? <Trees size={18} /> : <Sparkles size={18} />}
          <span>{isBloomed ? t.gatherBtn : t.bloomBtn}</span>
        </button>

        <button
          className="dock-btn glass-pill"
          onClick={() => setActiveMemoryId(memories[0].id)}
          title={t.memories}
        >
          <Images size={18} />
          <span>{t.memories}</span>
        </button>

        <button
          className="dock-btn glass-pill"
          onClick={() => setShowWishModal(true)}
          title={t.wish}
        >
          <Wand2 size={18} />
          <span>{t.wish}</span>
        </button>

        <button
          className={`dock-btn glass-pill ${isMusicOn ? 'active' : ''}`}
          onClick={toggleMusic}
          title={isMusicOn ? t.musicOn : t.musicOff}
        >
          {isMusicOn ? <Music size={18} /> : <VolumeX size={18} />}
          <span>{isMusicOn ? t.musicOn : t.musicOff}</span>
        </button>

        <button
          className="dock-btn glass-pill"
          onClick={cycleTheme}
          title={`${t.theme}: ${t.themeNames[theme]}`}
        >
          <Palette size={18} />
          <span>{t.themeNames[theme]}</span>
        </button>

        <button
          className="dock-btn glass-pill"
          onClick={() => sceneRef.current?.resetCamera()}
          title={t.resetView}
        >
          <Compass size={18} />
          <span>{t.resetView}</span>
        </button>

        <button
          className="dock-btn glass-pill"
          onClick={() => setShowGuideModal(true)}
          title={t.guide}
        >
          <HelpCircle size={18} />
          <span>{t.guide}</span>
        </button>
      </aside>

      {/* 底部主控按钮：一键全部粒子化展开 / 聚拢成树 */}
      <div className="bottom-stage">
        <button
          className={`primary-bloom-btn ${isBloomed ? 'is-bloomed' : ''}`}
          onClick={toggleBloom}
        >
          {isBloomed ? <Trees size={18} /> : <Sparkles size={18} />}
          <span>{isBloomed ? t.gatherBtn : t.bloomBtn}</span>
        </button>
        <div className="hint-text hint-desktop">{t.hintDesktop}</div>
        <div className="hint-text hint-mobile">{t.hintMobile}</div>
      </div>

      {/* 互动弹窗 */}
      {activeMemoryId && (
        <MemoryModal
          lang={lang}
          memories={memories}
          activeId={activeMemoryId}
          onSelectId={setActiveMemoryId}
          onUploadPhoto={handleUploadPhoto}
          onClose={() => setActiveMemoryId(null)}
        />
      )}

      {activeGift && (
        <GiftModal lang={lang} gift={activeGift} onClose={() => setActiveGift(null)} />
      )}

      {showWishModal && (
        <WishModal
          lang={lang}
          onSubmit={handleSendWish}
          onClose={() => setShowWishModal(false)}
        />
      )}

      {showGuideModal && (
        <GuideModal lang={lang} onClose={() => setShowGuideModal(false)} />
      )}
    </div>
  );
}

export default ChristmasPage;

