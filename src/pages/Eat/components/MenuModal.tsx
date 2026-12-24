import { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { DEFAULT_MEAL_LIST } from '../data';

interface MenuModalProps {
  menuList: string[];
  onSave: (nextList: string[]) => void;
  onClose: () => void;
}

export function MenuModal({ menuList, onSave, onClose }: MenuModalProps) {
  const [menuText, setMenuText] = useState(() => menuList.join(' '));
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = () => {
    const tokens = menuText
      .trim()
      .split(/\s+/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (tokens.length === 0) {
      setErrorMsg('你怕是要饿死自己！请至少保留一道菜名。');
      return;
    }

    onSave(tokens);
  };

  const handleResetDefault = () => {
    setMenuText(DEFAULT_MEAL_LIST.join(' '));
    setErrorMsg('');
  };

  return (
    <div className="eat-modal-backdrop" onClick={onClose}>
      <div
        className="eat-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="eat-menu-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="eat-modal-close"
          onClick={onClose}
          aria-label="关闭自定义菜单"
        >
          <X size={18} />
        </button>

        <h2 id="eat-menu-title">自定义菜单</h2>
        <p className="eat-modal-tip">- 菜名间要以空格区分 -</p>

        <div className="eat-textarea-wrap">
          <textarea
            value={menuText}
            onChange={(e) => {
              setMenuText(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="例如：火锅 烤肉 麻辣烫 牛肉面..."
          />
        </div>

        {errorMsg && <p className="eat-modal-error">{errorMsg}</p>}

        <div className="eat-modal-actions">
          <button
            type="button"
            className="eat-btn eat-btn-ghost"
            onClick={handleResetDefault}
          >
            <RotateCcw size={15} />
            <span>恢复默认</span>
          </button>
          <button
            type="button"
            className="eat-btn eat-btn-primary"
            onClick={handleSubmit}
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}
