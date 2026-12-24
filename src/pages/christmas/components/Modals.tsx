import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Gift, HelpCircle, Image as ImageIcon, Maximize2, Sparkles, Upload, X } from 'lucide-react';
import type { GiftItem, Language, MemoryItem } from '../types/christmas';
import { I18N } from '../types/christmas';
import { createPresetMemoryTexture } from '../utils/proceduralTextures';

interface MemoryModalProps {
  lang: Language;
  memories: MemoryItem[];
  activeId: string;
  onSelectId: (id: string) => void;
  onUploadPhoto: (memoryId: string, url: string) => void;
  onClose: () => void;
}

export const MemoryModal: React.FC<MemoryModalProps> = ({
  lang,
  memories,
  activeId,
  onSelectId,
  onUploadPhoto,
  onClose,
}) => {
  const t = I18N[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const currentIndex = Math.max(
    0,
    memories.findIndex((m) => m.id === activeId)
  );
  const current = memories[currentIndex];

  const previewUrl = useMemo(() => {
    if (current.customImageUrl) return current.customImageUrl;
    const tex = createPresetMemoryTexture(current.presetStyle);
    const canvas = tex.image as HTMLCanvasElement;
    return canvas.toDataURL('image/png');
  }, [current.customImageUrl, current.presetStyle]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onUploadPhoto(current.id, url);
    e.target.value = '';
  };

  const goPrev = () => {
    const prevIdx = (currentIndex - 1 + memories.length) % memories.length;
    onSelectId(memories[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (currentIndex + 1) % memories.length;
    onSelectId(memories[nextIdx].id);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <ImageIcon size={18} color="#fde68a" />
            {t.memories} ({currentIndex + 1}/{memories.length})
          </h2>
          <button className="icon-close-btn" onClick={onClose} aria-label={t.close}>
            <X size={16} />
          </button>
        </div>

        <div
          className="memory-preview memory-preview-lg"
          onClick={() => setIsZoomed(true)}
          title={lang === 'zh' ? '点击放大图片' : 'Click to zoom'}
        >
          <img src={previewUrl} alt={lang === 'zh' ? current.titleZh : current.titleEn} />
          <span className="zoom-badge">
            <Maximize2 size={14} />
            {lang === 'zh' ? '点击放大' : 'Zoom'}
          </span>
        </div>

        <div className="memory-meta">
          <h3>{lang === 'zh' ? current.titleZh : current.titleEn}</h3>
          <span>{current.date}</span>
        </div>
        <p className="memory-caption">{lang === 'zh' ? current.captionZh : current.captionEn}</p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <div className="memory-actions">
          <button className="btn-secondary" onClick={goPrev}>
            <ChevronLeft size={16} />
          </button>
          <button className="btn-primary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={15} />
            {t.replacePhoto}
          </button>
          <button className="btn-secondary" onClick={goNext}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {isZoomed && (
        <div
          className="lightbox-backdrop"
          onClick={(e) => {
            e.stopPropagation();
            setIsZoomed(false);
          }}
        >
          <button
            className="lightbox-close"
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomed(false);
            }}
            aria-label={t.close}
          >
            <X size={20} />
          </button>
          <img
            className="lightbox-img"
            src={previewUrl}
            alt={lang === 'zh' ? current.titleZh : current.titleEn}
            onClick={(e) => e.stopPropagation()}
          />
          <div className="lightbox-caption">
            {lang === 'zh' ? current.titleZh : current.titleEn} · {current.date}
          </div>
        </div>
      )}
    </div>
  );
};

interface GiftModalProps {
  lang: Language;
  gift: GiftItem;
  onClose: () => void;
}

export const GiftModal: React.FC<GiftModalProps> = ({ lang, gift, onClose }) => {
  const t = I18N[lang];
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <Gift size={18} color="#fde68a" />
            {t.giftOpenedTitle}
          </h2>
          <button className="icon-close-btn" onClick={onClose} aria-label={t.close}>
            <X size={16} />
          </button>
        </div>

        <div className="gift-hero">
          <div className="gift-emoji">{gift.emoji}</div>
          <h3>{lang === 'zh' ? gift.nameZh : gift.nameEn}</h3>
          <p>{lang === 'zh' ? gift.wishZh : gift.wishEn}</p>
        </div>

        <div className="memory-actions">
          <button className="btn-primary" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

interface WishModalProps {
  lang: Language;
  onSubmit: (text: string) => void;
  onClose: () => void;
}

export const WishModal: React.FC<WishModalProps> = ({ lang, onSubmit, onClose }) => {
  const t = I18N[lang];
  const [text, setText] = useState('');

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <Sparkles size={18} color="#fde68a" />
            {t.wish}
          </h2>
          <button className="icon-close-btn" onClick={onClose} aria-label={t.close}>
            <X size={16} />
          </button>
        </div>

        <textarea
          className="wish-textarea"
          placeholder={t.wishPlaceholder}
          value={text}
          maxLength={60}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />

        <div className="memory-actions">
          <button className="btn-secondary" onClick={onClose}>
            {t.close}
          </button>
          <button className="btn-primary" onClick={handleSend} disabled={!text.trim()}>
            <Sparkles size={15} />
            {t.sendWish}
          </button>
        </div>
      </div>
    </div>
  );
};

interface GuideModalProps {
  lang: Language;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ lang, onClose }) => {
  const t = I18N[lang];
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <HelpCircle size={18} color="#fde68a" />
            {t.guide}
          </h2>
          <button className="icon-close-btn" onClick={onClose} aria-label={t.close}>
            <X size={16} />
          </button>
        </div>

        <div className="guide-list">
          {t.guideItems.map((item) => (
            <div key={item.title} className="guide-item">
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
