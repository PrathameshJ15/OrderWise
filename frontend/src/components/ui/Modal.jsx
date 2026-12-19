import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children }) {
  const touchStartY = useRef(null);
  const [dragY, setDragY] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
      setDragY(0);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches?.[0]?.clientY ?? null;
  };

  const handleTouchMove = (e) => {
    if (touchStartY.current === null) return;
    const delta = (e.touches?.[0]?.clientY ?? touchStartY.current) - touchStartY.current;
    if (delta > 0) {
      setDragY(Math.min(260, delta));
    }
  };

  const handleTouchEnd = () => {
    if (dragY > 90) {
      onClose();
    }
    setDragY(0);
    touchStartY.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm ow-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : 'Dialog'}
        style={dragY > 0 ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
        className="relative w-full max-w-lg max-h-[90dvh] flex flex-col bg-s border border-bd rounded-t-[20px] sm:rounded-[18px] p-4 sm:p-6 pb-safe shadow-2xl text-t ow-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile swipe-down drag handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full flex justify-center pb-2.5 pt-0.5 cursor-grab touch-none"
        >
          <div className="w-10 h-1 rounded-full bg-bd" aria-hidden="true" />
        </div>

        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="flex items-center justify-between pb-3.5 border-b border-bd shrink-0"
        >
          <h3 className="font-sans font-bold text-[17px] sm:text-[20px] text-t truncate pr-2">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center rounded-full text-t2 hover:text-t hover:bg-s2 border border-transparent hover:border-bd active:scale-95 transition-all shrink-0 cursor-pointer touch-tap"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-4 overflow-y-auto flex-1 overscroll-contain pr-1">{children}</div>
      </div>
    </div>
  );
}
