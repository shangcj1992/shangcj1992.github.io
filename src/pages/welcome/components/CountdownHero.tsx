import { ChevronDown, Sparkles, TrainFront } from 'lucide-react';
import { WELCOME_CONFIG, WELCOME_MEMORIES } from '../data';
import type { ArrivalSnapshot } from '../utils/countdown';

interface CountdownHeroProps {
  snapshot: ArrivalSnapshot;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function CountdownHero({ snapshot }: CountdownHeroProps) {
  const isArrived = snapshot.stage === 'arrived';
  const isToday = snapshot.stage === 'today';
  const trainLeftPercent = Math.min(96, Math.max(4, snapshot.progressPercent));

  const timeUnits = [
    { value: pad2(snapshot.days), label: '天' },
    { value: pad2(snapshot.hours), label: '时' },
    { value: pad2(snapshot.minutes), label: '分' },
    { value: pad2(snapshot.seconds), label: '秒' },
  ];

  return (
    <section className="wc-hero-section">
      <article className={`wc-ticket-card stage-${snapshot.stage}`}>
        <div className="wc-ticket-top">
          <span className="wc-ticket-badge">
            <TrainFront size={14} />
            {WELCOME_CONFIG.trainCode}
          </span>
          <span className="wc-ticket-passenger">
            TO {WELCOME_CONFIG.recipientName}
            {snapshot.isPreview && <em className="wc-preview-chip">预览</em>}
          </span>
        </div>

        <div className="wc-route-row">
          <div className="wc-station">
            <span className="wc-station-label">{WELCOME_CONFIG.departureTimeLabel}</span>
            <strong>{WELCOME_CONFIG.originStation}</strong>
          </div>
          <div className="wc-route-arrow" aria-hidden="true">
            <span className="wc-route-line" />
            <TrainFront size={16} className="wc-route-icon" />
            <span className="wc-route-line" />
          </div>
          <div className="wc-station wc-station-end">
            <span className="wc-station-label">{WELCOME_CONFIG.arrivalTimeLabel}</span>
            <strong>{WELCOME_CONFIG.destinationStation}</strong>
          </div>
        </div>

        <div className="wc-ticket-perforation" aria-hidden="true">
          <span className="wc-notch wc-notch-left" />
          <span className="wc-dashed-line" />
          <span className="wc-notch wc-notch-right" />
        </div>

        <div className="wc-countdown-body">
          <p className="wc-countdown-kicker">
            <Sparkles size={13} />
            <span>{snapshot.headline}</span>
          </p>

          {isArrived ? (
            <div className="wc-arrived-banner">
              <div className="wc-arrived-stamp">ARRIVED · 12.29</div>
              <p className="wc-arrived-elapsed">
                已并肩重逢 {snapshot.days > 0 ? `${snapshot.days} 天 ` : ''}
                {pad2(snapshot.hours)} 时 {pad2(snapshot.minutes)} 分 {pad2(snapshot.seconds)} 秒
              </p>
            </div>
          ) : (
            <div className={`wc-time-grid ${isToday ? 'is-today' : ''}`} role="timer" aria-live="polite">
              {timeUnits.map((unit) => (
                <div key={unit.label} className="wc-time-cell">
                  <span className="wc-time-num">{unit.value}</span>
                  <span className="wc-time-unit">{unit.label}</span>
                </div>
              ))}
            </div>
          )}

          <p className="wc-countdown-sub">{snapshot.subline}</p>

          <div className="wc-track-box">
            <div className="wc-track-labels">
              <span>{WELCOME_CONFIG.arrivalDateLabel}</span>
              <span>{isArrived ? '100% 已抵达' : `靠近中 ${snapshot.progressPercent}%`}</span>
            </div>
            <div className="wc-railway">
              <div className="wc-railway-ties" />
              <div className="wc-railway-fill" style={{ width: `${trainLeftPercent}%` }} />
              <div
                className="wc-railway-train"
                style={{ left: `${trainLeftPercent}%` }}
                aria-hidden="true"
              >
                <TrainFront size={15} />
              </div>
            </div>
            <p className="wc-train-tip">“{snapshot.trainTip}”</p>
          </div>
        </div>
      </article>

      <a href="#memories-gallery" className="wc-scroll-hint" onClick={(e) => {
        e.preventDefault();
        document.getElementById('memories-gallery')?.scrollIntoView({ behavior: 'smooth' });
      }}>
        <span>下滑翻看为琪琪宝贝存下的 {WELCOME_MEMORIES.length} 个瞬间</span>
        <ChevronDown size={16} />
      </a>
    </section>
  );
}
