import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { navigateTo } from '../../router/routes';
import bgImage from './assets/bg.jpg';
import logoImage from './assets/logo.png';
import { FloatingBall, type FloatingBallItem } from './components/FloatingBall';
import { MenuModal } from './components/MenuModal';
import { loadSavedMeals, saveMeals } from './data';
import './eat.css';

const PICK_INTERVAL_MS = 100;
const BALL_LIFETIME_MS = 3000;
const AUTO_STOP_MS = 20000;
const MAX_VISIBLE_BALLS = 36;

export function EatPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pickTimerRef = useRef<number | null>(null);
  const shiftTimerRef = useRef<number | null>(null);
  const cleanTimerRef = useRef<number | null>(null);
  const autoStopTimerRef = useRef<number | null>(null);
  const ballIdRef = useRef(0);

  const [meals, setMeals] = useState<string[]>(loadSavedMeals);
  const [selectedMeal, setSelectedMeal] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [balls, setBalls] = useState<FloatingBallItem[]>([]);
  const [showMenuModal, setShowMenuModal] = useState(false);

  const clearLoopTimers = useCallback(() => {
    if (pickTimerRef.current !== null) {
      window.clearInterval(pickTimerRef.current);
      pickTimerRef.current = null;
    }
    if (autoStopTimerRef.current !== null) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearLoopTimers();
    if (shiftTimerRef.current !== null) {
      window.clearInterval(shiftTimerRef.current);
      shiftTimerRef.current = null;
    }
    if (cleanTimerRef.current !== null) {
      window.clearTimeout(cleanTimerRef.current);
      cleanTimerRef.current = null;
    }
  }, [clearLoopTimers]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const stopPicking = useCallback(() => {
    clearLoopTimers();
    setIsRunning(false);
    if (cleanTimerRef.current !== null) {
      window.clearTimeout(cleanTimerRef.current);
    }
    cleanTimerRef.current = window.setTimeout(() => {
      setBalls([]);
      if (shiftTimerRef.current !== null) {
        window.clearInterval(shiftTimerRef.current);
        shiftTimerRef.current = null;
      }
    }, BALL_LIFETIME_MS);
  }, [clearLoopTimers]);

  const startPicking = useCallback(() => {
    if (meals.length === 0) return;

    if (cleanTimerRef.current !== null) {
      window.clearTimeout(cleanTimerRef.current);
      cleanTimerRef.current = null;
    }
    clearLoopTimers();
    if (shiftTimerRef.current !== null) {
      window.clearInterval(shiftTimerRef.current);
      shiftTimerRef.current = null;
    }

    setIsRunning(true);

    pickTimerRef.current = window.setInterval(() => {
      const container = containerRef.current;
      const width = container?.clientWidth || window.innerWidth;
      const height = container?.clientHeight || window.innerHeight;

      const pickName = meals[Math.floor(Math.random() * meals.length)];
      const floatName = meals[Math.floor(Math.random() * meals.length)];
      setSelectedMeal(pickName);

      ballIdRef.current += 1;
      const nextBall: FloatingBallItem = {
        id: `ball-${ballIdRef.current}`,
        name: floatName,
        topPx: Math.floor(Math.random() * Math.max(80, height - 40)),
        leftPx: Math.floor(Math.random() * Math.max(120, width - 90)),
        fontSizePx: 12 + Math.floor(Math.random() * 20),
      };
      setBalls((prev) => [...prev.slice(-(MAX_VISIBLE_BALLS - 1)), nextBall]);
    }, PICK_INTERVAL_MS);

    shiftTimerRef.current = window.setInterval(() => {
      setBalls((prev) => (prev.length > 0 ? prev.slice(1) : prev));
    }, BALL_LIFETIME_MS);

    autoStopTimerRef.current = window.setTimeout(() => {
      stopPicking();
    }, AUTO_STOP_MS);
  }, [clearLoopTimers, meals, stopPicking]);

  const handleTogglePicking = () => {
    if (isRunning) {
      stopPicking();
    } else {
      startPicking();
    }
  };

  const handleSaveMenu = (nextList: string[]) => {
    setMeals(nextList);
    saveMeals(nextList);
    if (selectedMeal && !nextList.includes(selectedMeal)) {
      setSelectedMeal('');
    }
    setShowMenuModal(false);
  };

  return (
    <div
      ref={containerRef}
      className="eat-page"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <button
        type="button"
        className="eat-home-back"
        onClick={() => navigateTo('/')}
        aria-label="返回导航首页"
      >
        <ArrowLeft size={15} />
        <span>首页</span>
      </button>

      <img className="eat-logo" src={logoImage} alt="今天吃什么" />

      <div className="eat-balls-layer" aria-hidden="true">
        {balls.map((ball) => (
          <FloatingBall key={ball.id} ball={ball} />
        ))}
      </div>

      <main className="eat-content">
        {selectedMeal && (
          <div className="eat-meal-name" aria-live="polite">
            {selectedMeal}
          </div>
        )}

        <button
          type="button"
          className={`eat-btn eat-btn-round ${isRunning ? 'eat-btn-danger' : 'eat-btn-success'}`}
          onClick={handleTogglePicking}
        >
          {isRunning ? '停止' : '开始'}
        </button>

        {!isRunning && (
          <button
            type="button"
            className="eat-btn eat-btn-round eat-btn-primary"
            onClick={() => setShowMenuModal(true)}
          >
            编辑菜单
          </button>
        )}
      </main>

      {showMenuModal && (
        <MenuModal
          menuList={meals}
          onSave={handleSaveMenu}
          onClose={() => setShowMenuModal(false)}
        />
      )}
    </div>
  );
}

export default EatPage;
