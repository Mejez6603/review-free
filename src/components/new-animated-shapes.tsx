'use client';

import { useState, useEffect } from 'react';

// A component for an eye that blinks randomly
const BlinkingEye = ({ cx, cy, r = 5, color = "white" }: { cx: number; cy: number; r?: number; color?: string; }) => {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let blinkTimeout: NodeJS.Timeout;

    const scheduleBlink = () => {
      // Set a random interval for the next blink
      const blinkInterval = Math.random() * 8000 + 2000; // 2-10 seconds
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        // Set how long the eye stays closed
        setTimeout(() => setIsBlinking(false), 150);
        scheduleBlink();
      }, blinkInterval);
    };

    scheduleBlink();

    // Clean up the timer when the component is unmounted
    return () => clearTimeout(blinkTimeout);
  }, []);

  // Render a line for a closed eye, otherwise a circle
  if (isBlinking) {
    return <path d={`M ${cx - r} ${cy} h ${r * 2}`} stroke={color} strokeWidth="2.5" fill="none" />;
  }
  return <circle cx={cx} cy={cy} r={r} fill={color} />;
};

const Smile = ({ x, y, w = 16, h = 8, color = "white" }: { x: number; y: number; w?: number; h?:number; color?: string; }) => (
  <path d={`M ${x} ${y} q ${w/2} ${h} ${w} 0`} stroke={color} strokeWidth="2.5" fill="none" />
);


export const NewAnimatedShapes = () => {
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const faces = document.querySelectorAll('.face-group-new');
      faces.forEach(face => {
        const faceElement = face as HTMLElement;
        const rect = faceElement.getBoundingClientRect();
        
        // Use the center of the group as the anchor point
        const anchorX = rect.left + rect.width / 2;
        const anchorY = rect.top + rect.height / 2;
        
        const angle = Math.atan2(event.clientY - anchorY, event.clientX - anchorX);
        const maxMove = 3;
        
        const x = Math.cos(angle) * maxMove;
        const y = Math.sin(angle) * maxMove;

        faceElement.style.transform = `translate(${x}px, ${y}px)`;
        faceElement.style.transition = 'transform 0.1s ease-out';
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="w-full max-w-sm">
      <svg viewBox="0 0 250 250" className="w-full h-full">
        {/* Purple Trapezoid */}
        <g>
          <path d="M110 30 L220 30 L250 130 L80 130 Z" fill="#7B4369" />
          <g className="face-group-new">
            <BlinkingEye cx={150} cy={75} r={6} color="white" />
            <BlinkingEye cx={180} cy={75} r={6} color="white" />
            <Smile x={158} y={90} w={14} h={7} color="white" />
          </g>
        </g>

        {/* Teal Rounded Triangle */}
        <g>
          <path d="M 40 160 C 30 160 30 160 30 150 L 80 50 C 85 40 95 40 100 50 L 150 150 C 150 160 150 160 140 160 Z" fill="#49AEA9" />
          <g className="face-group-new">
            <BlinkingEye cx={75} cy={120} r={5} color="white" />
            <BlinkingEye cx={105} cy={120} r={5} color="white" />
            <Smile x={83} y={135} w={14} h={7} color="white" />
          </g>
        </g>
        
        {/* Green Square */}
        <g>
          <rect x="130" y="100" width="90" height="90" rx="10" fill="#AAD03A" />
          <g className="face-group-new">
            <BlinkingEye cx={160} cy={145} r={5} color="black" />
            <BlinkingEye cx={190} cy={145} r={5} color="black" />
            <Smile x={168} y={160} w={14} h={7} color="black" />
          </g>
        </g>

        {/* Yellow Rectangle */}
        <g>
          <rect x="50" y="170" width="160" height="50" rx="25" fill="#FDC24A" />
          <g className="face-group-new">
            <BlinkingEye cx={110} cy={195} r={5} color="black" />
            <BlinkingEye cx={140} cy={195} r={5} color="black" />
            <Smile x={118} y={205} w={14} h={7} color="black" />
          </g>
        </g>
      </svg>
    </div>
  );
};
