import { useState } from 'react';
import { HeartHandshake, Mail, MailOpen, Sparkles, X } from 'lucide-react';
import { WELCOME_CONFIG } from '../data';

interface LoveLetterCardProps {
  isArrived: boolean;
  onTriggerHug: () => void;
}

export function LoveLetterCard({ isArrived, onTriggerHug }: LoveLetterCardProps) {
  const [isOpened, setIsOpened] = useState(false);
  const [hugCount, setHugCount] = useState(0);
  const [showHugModal, setShowHugModal] = useState(false);

  const handleHugClick = () => {
    setHugCount((prev) => prev + 1);
    onTriggerHug();
    setShowHugModal(true);
  };

  return (
    <section className="wc-letter-section">
      <div className="wc-section-head">
        <span className="wc-section-eyebrow">A LETTER FOR YOU</span>
        <h2>给琪琪宝贝的接风信</h2>
        <p>把想对你说的话先存进这封信里，等你靠站慢慢读</p>
      </div>

      <div className={`wc-envelope-card ${isOpened ? 'is-opened' : ''}`}>
        {!isOpened ? (
          <button
            type="button"
            className="wc-envelope-sealed"
            onClick={() => setIsOpened(true)}
          >
            <div className="wc-wax-seal">
              <Mail size={22} />
            </div>
            <div className="wc-envelope-prompt">
              <strong>致{WELCOME_CONFIG.recipientName}的一封接风信</strong>
              <span>轻触火漆印拆开信笺</span>
            </div>
          </button>
        ) : (
          <div className="wc-letter-paper">
            <div className="wc-letter-top">
              <span className="wc-letter-badge">
                <MailOpen size={14} />
                已拆开
              </span>
              <button
                type="button"
                className="wc-letter-fold-btn"
                onClick={() => setIsOpened(false)}
              >
                收起信封
              </button>
            </div>

            <p className="wc-letter-salutation">{WELCOME_CONFIG.letterSalutation}</p>
            {WELCOME_CONFIG.letterParagraphs.map((paragraph, idx) => (
              <p key={idx} className="wc-letter-paragraph">
                {paragraph}
              </p>
            ))}
            <p className="wc-letter-signature">—— {WELCOME_CONFIG.letterSignature}</p>
          </div>
        )}
      </div>

      <div className="wc-hug-cta-wrap">
        <button type="button" className="wc-hug-cta" onClick={handleHugClick}>
          <HeartHandshake size={18} />
          <span>{isArrived ? WELCOME_CONFIG.arrivedButtonLabel : WELCOME_CONFIG.hugButtonLabel}</span>
          <Sparkles size={15} />
        </button>
        {hugCount > 0 && (
          <p className="wc-hug-counter">已向站台发送 {hugCount} 次隔空抱抱 ✨</p>
        )}
      </div>

      {showHugModal && (
        <div className="wc-hug-modal-backdrop" onClick={() => setShowHugModal(false)}>
          <div className="wc-hug-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="wc-hug-modal-close"
              onClick={() => setShowHugModal(false)}
              aria-label="关闭弹窗"
            >
              <X size={16} />
            </button>
            <div className="wc-hug-modal-emoji">🚆💖</div>
            <h3>{WELCOME_CONFIG.hugModalTitle}</h3>
            <p>{WELCOME_CONFIG.hugModalMessage}</p>
            <button
              type="button"
              className="wc-hug-modal-ok"
              onClick={() => setShowHugModal(false)}
            >
              收到啦，等我回来
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
