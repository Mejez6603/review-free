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
        <svg viewBox="0 0 280 220" className="w-full h-full">
            {/* Purple Trapezoid (back layer) */}
            <g>
                <path d="M180 95 L280 95 L260 185 L160 185 Z" fill="#7E57C2" />
                <g className="face-group-new">
                    <BlinkingEye cx={205} cy={135} r={7} color="white" />
                    <BlinkingEye cx={235} cy={135} r={7} color="white" />
                    <Smile x={212} y={150} color="white" />
                </g>
            </g>

            {/* Green Square (middle layer) */}
            <g>
                <rect x="100" y="50" width="120" height="120" rx="15" fill="#8BC34A" />
                <g className="face-group-new">
                    <BlinkingEye cx={145} cy={105} r={7} color="black" />
                    <BlinkingEye cx={175} cy={105} r={7} color="black" />
                    <Smile x={152} y={118} color="black" />
                </g>
            </g>
            
            {/* Yellow Rectangle (front layer) */}
            <g>
                <rect x="10" y="10" width="160" height="200" rx="20" fill="#FFCA28" />
                <g className="face-group-new">
                    <BlinkingEye cx={70} cy={80} r={10} color="black" />
                    <BlinkingEye cx={110} cy={80} r={10} color="black" />
                    <Smile x={78} y={105} w={24} h={12} color="black" />
                </g>
            </g>
            
            {/* Blue Triangle (peeking from top) */}
            <g>
                <path d="M150 10 L200 60 L100 60 Z" fill="#4FC3F7" />
                <g className="face-group-new">
                    <BlinkingEye cx={140} cy={45} r={4} color="white" />
                    <BlinkingEye cx={160} cy={45} r={4} color="white" />
                    <Smile x={145} y={50} w={8} h={4} color="white" />
                </g>
            </g>
        </svg>
    </div>
  );
};
