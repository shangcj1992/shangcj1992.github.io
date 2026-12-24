import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { ArrowUpRight, Sparkles, TrainFront, Trees, UtensilsCrossed } from 'lucide-react';
import { navigateTo } from '../../router/routes';
import { DEFAULT_MEAL_LIST } from '../Eat/data';
import { getArrivalSnapshot } from '../welcome/utils/countdown';
import { StarlightCanvas } from './components/StarlightCanvas';
import './home.css';

function getChristmasBadgeText(nowMs: number): string {
  const now = new Date(nowMs);
  const year = now.getFullYear();
  const target = new Date(year, 11, 25, 0, 0, 0);
  if (nowMs > new Date(year, 11, 26, 0, 0, 0).getTime()) {
    target.setFullYear(year + 1);
  }
  const diff = target.getTime() - nowMs;
  if (diff <= 0) {
    return '圣诞快乐 · 星辰绽放中';
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
  const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
  return `距圣诞节 ${days}天 ${hours}:${mins}`;
}

export function HomePage() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [mealIndex, setMealIndex] = useState(1);

  useEffect(() => {
    const clockTimer = window.setInterval(() => setNowMs(Date.now()), 1000);
    const mealTimer = window.setInterval(() => {
      setMealIndex((prev) => (prev + 3) % DEFAULT_MEAL_LIST.length);
    }, 2200);

    return () => {
      window.clearInterval(clockTimer);
      window.clearInterval(mealTimer);
    };
  }, []);

  const arrivalSnapshot = useMemo(() => getArrivalSnapshot(nowMs), [nowMs]);
  const christmasBadge = useMemo(() => getChristmasBadgeText(nowMs), [nowMs]);

  const welcomeBadge = useMemo(() => {
    if (arrivalSnapshot.stage === 'arrived') {
      return 'T1556 已抵达我的怀抱';
    }
    if (arrivalSnapshot.stage === 'today') {
      return `今天 12:06 抵达 · 进度 ${arrivalSnapshot.progressPercent}%`;
    }
    return `T1556 倒数 ${arrivalSnapshot.days}天 ${String(arrivalSnapshot.hours).padStart(2, '0')}时 · ${arrivalSnapshot.progressPercent}%`;
  }, [arrivalSnapshot]);

  const handleCardMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${x}px`);
    e.currentTarget.style.setProperty('--my', `${y}px`);
  };

  const projects = [
    {
      id: 'christmas',
      index: '01',
      name: 'Christmas',
      subtitle: '星辰圣诞夜 · 3D 粒子奇境',
      description: 'Three.js 粒子圣诞树、螺旋灯带与极光主题，点击相框与礼盒解锁祝福，放飞许愿流星。',
      route: '/christmas',
      themeClass: 'card-christmas',
      badge: christmasBadge,
      tags: ['Three.js 3D', '粒子绽放', '八音盒'],
      icon: <Trees size={24} />,
    },
    {
      id: 'welcome',
      index: '02',
      name: 'Welcome',
      subtitle: 'T1556 归途专列 · 倒计时 H5',
      description: '12.29 10:48 发车、12:06 抵达我的怀抱。内含动态铁轨车票、7 张拍立得定格与接风长信。',
      route: '/welcome',
      themeClass: 'card-welcome',
      badge: welcomeBadge,
      tags: ['T1556 专列', '拍立得流', '接风信笺'],
      icon: <TrainFront size={24} />,
    },
    {
      id: 'eat',
      index: '03',
      name: 'Eat',
      subtitle: '今天吃什么 · 美食盲盒机',
      description: `告别选择困难症！支持弹幕飘字随机抽选与自定义私房菜单。当前灵感：${DEFAULT_MEAL_LIST[mealIndex]}`,
      route: '/eat',
      themeClass: 'card-eat',
      badge: `今日灵感 · ${DEFAULT_MEAL_LIST[mealIndex]}`,
      tags: [`${DEFAULT_MEAL_LIST.length} 道美味`, '随机抽选', '自定义菜单'],
      icon: <UtensilsCrossed size={24} />,
    },
  ];

  return (
    <div className="home-page">
      <StarlightCanvas />

      {/* 极光环境光斑 */}
      <div className="home-auroras" aria-hidden="true">
        <span className="aurora-orb aurora-emerald" />
        <span className="aurora-orb aurora-rose" />
        <span className="aurora-orb aurora-amber" />
      </div>

      <div className="home-container">
        <header className="home-hero">
          <div className="home-eyebrow">
            <Sparkles size={14} />
            <span>STARLIGHT MOMENTS · 导航空间</span>
          </div>

          <h1 className="home-title">星光礼物盒</h1>
          <p className="home-subtitle">
            把星辰浪漫、归途期盼与人间烟火，收藏在同一片夜空下
          </p>
        </header>

        <nav className="home-grid" aria-label="项目页面导航">
          {projects.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`home-card ${item.themeClass}`}
              onMouseMove={handleCardMouseMove}
              onClick={() => navigateTo(item.route)}
            >
              <div className="home-card-glow" aria-hidden="true" />
              <div className="home-card-border" aria-hidden="true" />

              <div className="home-card-head">
                <div className="home-card-icon">{item.icon}</div>
                <span className="home-card-num">{item.index}</span>
              </div>

              <div className="home-card-live">
                <span className="live-dot" />
                <span>{item.badge}</span>
              </div>

              <div className="home-card-body">
                <h2>{item.name}</h2>
                <h3>{item.subtitle}</h3>
                <p>{item.description}</p>
              </div>

              <div className="home-card-tags">
                {item.tags.map((tag) => (
                  <span key={tag} className="home-tag">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="home-card-footer">
                <span className="home-card-route">{item.route}</span>
                <span className="home-card-enter">
                  <span>进入页面</span>
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </button>
          ))}
        </nav>

        <footer className="home-footer">
          <p>点击任意卡片即可进入对应小世界 · shangcj1992.github.io</p>
        </footer>
      </div>
    </div>
  );
}

export default HomePage;
