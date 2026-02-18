'use client';

import { useEffect } from 'react';

// The Eye component's <g> element needs a className for the mouse move selector
const Eye = ({ cx, cy }: { cx: number; cy: number; }) => {
  return (
    <g className="eye-group">
        <circle cx={cx} cy={cy} r="6" fill="white" />
    </g>
  );
};

// Smile path
const Smile_w = ({ x, y }: { x: number, y: number }) => (
  <path d={`M ${x} ${y} q 8 8 16 0`} stroke="white" strokeWidth="2.5" fill="none" />
);

// Smile path
const Smile = ({ x, y }: { x: number, y: number }) => (
  <path d={`M ${x} ${y} q 8 8 16 0`} stroke="black" strokeWidth="2.5" fill="none" />
);

export const AnimatedShapes = () => {

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const eyes = document.querySelectorAll('.eye-group');
      eyes.forEach(eye => {
        const eyeElement = eye as HTMLElement;
        const rect = eyeElement.getBoundingClientRect();
        // Center of the eye
        const anchorX = rect.left + rect.width / 2;
        const anchorY = rect.top + rect.height / 2;
        
        // Angle between mouse and eye
        const angle = Math.atan2(event.clientY - anchorY, event.clientX - anchorX);
        const maxMove = 3;
        
        // Calculate the new position for the eye
        const x = Math.cos(angle) * maxMove;
        const y = Math.sin(angle) * maxMove;

        // Apply transformation
        eyeElement.style.transform = `translate(${x}px, ${y}px)`;
        eyeElement.style.transition = 'transform 0.1s ease-out';
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="w-full max-w-md pointer-events-none">
        <svg viewBox="0 0 250 220" className="w-full h-full">
            {/* Purple Rectangle Character (back left) */}
            <rect x="80" y="10" width="90" height="160" fill="#6D28D9" />
            <g>
                <Eye cx={105} cy={30} />
                <Eye cx={130} cy={30} />
                <Smile_w x={110} y={40} />
            </g>

            {/* Black Rectangle Character (back right) */}
            <rect x="150" y="50" width="80" height="160" fill="#1E293B" />
             <g>
                <circle cx="170" cy="70" r="5" fill="white" />
                <circle cx="195" cy="70" r="5" fill="white" />
                <Smile_w x={175} y={80} />
            </g>
            
            {/* Orange Half Circle Character (in front of rectangles) */}
            <path d="M 10 220 A 110 110 0 0 1 230 220 Z" fill="#F97316" />
            <g>
                <circle cx="90" cy="180" r="5" fill="black" />
                <circle cx="150" cy="180" r="5" fill="black" />
                <Smile x={112} y={195} />
            </g>
            
            {/* Yellow Circle Character (front right) */}
            <circle cx="195" cy="185" r="35" fill="#D9E927" />
            <g>
                <circle cx="185" cy="182" r="4" fill="black" />
                <circle cx="205" cy="182" r="4" fill="black" />
                <Smile x={188} y={195} />
            </g>
        </svg>
    </div>
  );
};