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

const Smile = ({ x, y, color = "white" }: { x: number; y: number; color?: string; }) => (
  <path d={`M ${x} ${y} q 8 8 16 0`} stroke={color} strokeWidth="2.5" fill="none" />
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
        <svg viewBox="0 0 280 250" className="w-full h-full">
            {/* Blue Rectangle */}
            <g>
                <rect x="30" y="20" width="90" height="210" rx="15" fill="#4FC3F7" />
                <g className="face-group-new">
                    <BlinkingEye cx={60} cy={50} r={6} color="white" />
                    <BlinkingEye cx={90} cy={50} r={6} color="white" />
                    <Smile x={67} y={65} color="white" />
                </g>
            </g>

            {/* Pink Rhombus */}
            <g>
                <path d="M160 50 L220 110 L160 170 L100 110 Z" fill="#F06292" />
                <g className="face-group-new">
                    <BlinkingEye cx={145} cy={105} r={5} color="white" />
                    <BlinkingEye cx={175} cy={105} r={5} color="white" />
                    <Smile x={152} y={118} color="white" />
                </g>
            </g>

            {/* Green Hexagon */}
            <g>
                <path d="M180 95 L230 65 L280 95 L280 155 L230 185 L180 155 Z" fill="#81C784" />
                <g className="face-group-new">
                    <BlinkingEye cx={215} cy={120} r={5} color="black" />
                    <BlinkingEye cx={245} cy={120} r={5} color="black" />
                    <Smile x={222} y={133} color="black" />
                </g>
            </g>
            
            {/* Yellow Capsule */}
            <g>
                <rect x="70" y="190" width="150" height="50" rx="25" fill="#FFD54F" />
                 <g className="face-group-new">
                    <BlinkingEye cx={130} cy={215} r={5} color="black" />
                    <BlinkingEye cx={160} cy={215} r={5} color="black" />
                    <Smile x={137} y={225} color="black" />
                </g>
            </g>
        </svg>
    </div>
  );
};
