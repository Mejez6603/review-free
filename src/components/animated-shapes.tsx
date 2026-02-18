'use client';

import { useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

const Eye = ({ cx, cy }: { cx: number; cy: number; }) => {
  return (
    <g className="eye-group">
        <circle cx={cx} cy={cy} r="3" fill="white" />
    </g>
  );
};

const NeutralEye = ({ x, y }: { x: number; y: number }) => (
    <line x1={x} y1={y} x2={x + 6} y2={y} stroke="black" strokeWidth="2" />
);

const Smile = ({ x, y }: { x: number, y: number }) => (
    <path d={`M ${x} ${y} q 5 5 10 0`} stroke="black" strokeWidth="1.5" fill="none" />
);


export const AnimatedShapes = () => {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) return;
    
    const handleMouseMove = (event: MouseEvent) => {
      const eyes = document.querySelectorAll('.eye-group');
      eyes.forEach(eye => {
        const eyeElement = eye as HTMLElement;
        const rect = eyeElement.getBoundingClientRect();
        const anchorX = rect.left + rect.width / 2;
        const anchorY = rect.top + rect.height / 2;
        
        const angle = Math.atan2(event.clientY - anchorY, event.clientX - anchorX);
        const maxMove = 2;
        
        const x = Math.cos(angle) * maxMove;
        const y = Math.sin(angle) * maxMove;

        eyeElement.style.transform = `translate(${x}px, ${y}px)`;
        eyeElement.style.transition = 'transform 0.1s ease-out';
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isMobile]);

  if (isMobile) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 w-60 h-40 pointer-events-none">
        <svg viewBox="0 0 160 100" className="w-full h-full">
            {/* Orange Half Circle */}
            <path d="M 10 100 A 50 50 0 0 1 110 100 Z" fill="#F97316" />
            <g>
                <circle cx="50" cy="80" r="1.5" fill="black" />
                <circle cx="70" cy="80" r="1.5" fill="black" />
                <Smile x={58} y={85} />
            </g>

            {/* Purple Rectangle */}
            <rect x="30" y="0" width="50" height="70" fill="#6D28D9" />
            <g>
                <Eye cx={50} cy={15} />
                <Eye cx={65} cy={15} />
                <path d="M 55 22 q 2.5 -5 5 0" stroke="white" strokeWidth="1.5" fill="none" />
            </g>

            {/* Black Rectangle */}
            <rect x="65" y="25" width="40" height="65" fill="#1E293B" />
             <g>
                <Eye cx={80} cy={35} />
                <Eye cx={95} cy={35} />
            </g>

            {/* Yellow Rectangle */}
            <rect x="100" y="45" width="30" height="55" rx="15" fill="#FBBF24" />
            <g>
                <circle cx={108} cy={55} r="1.5" fill="black" />
                <circle cx={122} cy={55} r="1.5" fill="black" />
                <NeutralEye x={112} y={62} />
            </g>
        </svg>
    </div>
  );
};
