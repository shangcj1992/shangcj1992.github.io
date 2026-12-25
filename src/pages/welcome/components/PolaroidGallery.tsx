import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Maximize2, X } from 'lucide-react';
import type { PolaroidMemory } from '../data';

interface PolaroidGalleryProps {
  memories: PolaroidMemory[];
}

const LIKES_STORAGE_KEY = 'qiqi-welcome-likes-v1';
const CN_NUMS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

function formatChineseCount(count: number): string {
  return CN_NUMS[count] ?? String(count);
}

function loadSavedLikes(): string[] {
  try {
    const raw = window.localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function PolaroidGallery({ memories }: PolaroidGalleryProps) {
  const [likedIds, setLikedIds] = useState<string[]>(loadSavedLikes);
  const [floatingId, setFloatingId] = useState<string | null>(null);
  const [visibleIds, setVisibleIds] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // 忽略无痕模式存储限制
    }
  }, [likedIds]);

  useEffect(() => {
    const revealReachedCards = () => {
      const thresholdY = window.innerHeight * 0.96;
      setVisibleIds((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const [id, el] of Object.entries(cardRefs.current)) {
          if (!el || next[id]) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= thresholdY) {
            next[id] = true;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible: string[] = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            const id = entry.target.getAttribute('data-memory-id');
            if (id) {
              newlyVisible.push(id);
              observer.unobserve(entry.target);
            }
          }
        });
        if (newlyVisible.length > 0) {
          setVisibleIds((prev) => {
            const next = { ...prev };
            let changed = false;
            newlyVisible.forEach((id) => {
              if (!next[id]) {
                next[id] = true;
                changed = true;
              }
            });
            return changed ? next : prev;
          });
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );

    Object.values(cardRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    revealReachedCards();
    window.addEventListener('scroll', revealReachedCards, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', revealReachedCards);
    };
  }, [memories]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev - 1 + memories.length) % memories.length));
  }, [memories.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % memories.length));
  }, [memories.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, goNext, goPrev]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const exists = prev.includes(id);
      if (!exists) {
        setFloatingId(id);
        window.setTimeout(() => {
          setFloatingId((curr) => (curr === id ? null : curr));
        }, 700);
        return [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  };

  const activeMemory = activeIndex !== null ? memories[activeIndex] : null;

  return (
    <section id="memories-gallery" className="wc-gallery-section">
      <div className="wc-section-head">
        <span className="wc-section-eyebrow">POLAROID MEMORIES</span>
        <h2>想见你的{formatChineseCount(memories.length)}个定格</h2>
        <p>轻触照片可放大看高清大图，点亮右下角小红心收藏心动瞬间</p>
      </div>

      <div className="wc-polaroid-list">
        {memories.map((item, idx) => {
          const isLiked = likedIds.includes(item.id);
          const isVisible = Boolean(visibleIds[item.id]);

          return (
            <article
              key={item.id}
              data-memory-id={item.id}
              ref={(el) => {
                cardRefs.current[item.id] = el;
              }}
              className={`wc-polaroid-card ${isVisible ? 'is-visible' : ''}`}
              style={{ '--tilt': `${item.tiltDeg}deg` } as React.CSSProperties}
            >
              <button
                type="button"
                className="wc-polaroid-photo-btn"
                onClick={() => setActiveIndex(idx)}
                aria-label={`放大查看：${item.title}`}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  style={{ objectPosition: item.objectPosition }}
                />
                <span className="wc-photo-index">
                  {String(idx + 1).padStart(2, '0')} / {String(memories.length).padStart(2, '0')}
                </span>
                <span className="wc-photo-zoom-tip">
                  <Maximize2 size={12} />
                </span>
              </button>

              <div className="wc-polaroid-footer">
                <div className="wc-polaroid-meta">
                  <span className="wc-polaroid-tag">{item.tag}</span>
                  <button
                    type="button"
                    className={`wc-like-btn ${isLiked ? 'is-liked' : ''}`}
                    onClick={() => toggleLike(item.id)}
                    aria-label={isLiked ? '取消收藏这张照片' : '喜欢这张照片'}
                  >
                    <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
                    {floatingId === item.id && <span className="wc-like-burst">💗</span>}
                  </button>
                </div>
                <h3>{item.title}</h3>
                <p>{item.caption}</p>
              </div>
            </article>
          );
        })}
      </div>

      {activeMemory && activeIndex !== null && (
        <div
          className="wc-lightbox-backdrop"
          onClick={() => setActiveIndex(null)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const delta = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(delta) > 48) {
              if (delta > 0) goPrev();
              else goNext();
            }
          }}
        >
          <div className="wc-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="wc-lightbox-topbar">
              <span>
                {activeMemory.tag} · {activeIndex + 1}/{memories.length}
              </span>
              <button
                type="button"
                className="wc-lightbox-close"
                onClick={() => setActiveIndex(null)}
                aria-label="关闭大图预览"
              >
                <X size={18} />
              </button>
            </div>

            <div className="wc-lightbox-stage">
              <button
                type="button"
                className="wc-lightbox-nav wc-lightbox-prev"
                onClick={goPrev}
                aria-label="上一张"
              >
                <ChevronLeft size={20} />
              </button>

              <img
                src={activeMemory.src}
                alt={activeMemory.title}
                className="wc-lightbox-image"
              />

              <button
                type="button"
                className="wc-lightbox-nav wc-lightbox-next"
                onClick={goNext}
                aria-label="下一张"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="wc-lightbox-caption-box">
              <h3>{activeMemory.title}</h3>
              <p>{activeMemory.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
