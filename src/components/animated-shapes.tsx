'use client';

import { useState, useEffect } from 'react';

// A component for an eye that blinks randomly
const BlinkingEye = ({ cx, cy, r = 5, color = "black" }: { cx: number; cy: number; r?: number; color?: string; }) => {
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


// --- Smile Components ---
const SmileW = ({ x, y }: { x: number; y: number; }) => (
  <path d={`M ${x} ${y} q 8 8 16 0`} stroke="white" strokeWidth="2.5" fill="none" />
);
const Smile = ({ x, y }: { x: number; y: number; }) => (
  <path d={`M ${x} ${y} q 8 8 16 0`} stroke="black" strokeWidth="2.5" fill="none" />
);

// --- Open Mouth Components ---
const OpenSmileW = ({ x, y }: { x: number, y: number }) => (
  <path d={`M ${x} ${y} l 8 8 l -16 0 Z`} fill="white" />
);
const OpenSmile = ({ x, y }: { x: number, y: number }) => (
  <path d={`M ${x} ${y} l 8 8 l -16 0 Z`} fill="black" />
);


export const AnimatedShapes = () => {
  const [openMouths, setOpenMouths] = useState({
    purple: false,
    black: false,
    orange: false,
    yellow: false,
  });

  const handleCharacterClick = (character: keyof typeof openMouths) => {
    setOpenMouths(prev => ({ ...prev, [character]: true }));
    setTimeout(() => {
      setOpenMouths(prev => ({ ...prev, [character]: false }));
    }, 300); // Mouth stays open for 300ms
  };

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const faces = document.querySelectorAll('.face-group');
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
    <div className="w-full max-w-md cursor-pointer">
        <svg viewBox="0 0 260 250" className="w-full h-full">
            {/* Purple Rectangle Character */}
            <g onClick={() => handleCharacterClick('purple')}>
                <rect x="80" y="10" width="90" height="160" fill="#6D28D9" rx="8" />
                <g className="face-group">
                    <BlinkingEye cx={105} cy={30} r={6} color="white" />
                    <BlinkingEye cx={130} cy={30} r={6} color="white" />
                    {openMouths.purple ? <OpenSmileW x={118} y={42}/> : <SmileW x={110} y={40} />}
                </g>
            </g>

            {/* Black Rectangle Character */}
            <g onClick={() => handleCharacterClick('black')}>
                <rect x="150" y="50" width="80" height="160" fill="#1E293B" rx="8" />
                <g className="face-group">
                    <BlinkingEye cx={170} cy={70} r={5} color="white" />
                    <BlinkingEye cx={195} cy={70} r={5} color="white" />
                    {openMouths.black ? <OpenSmileW x={183} y={82}/> : <SmileW x={175} y={80} />}
                </g>
            </g>
            
            {/* Orange Half Circle Character */}
            <g onClick={() => handleCharacterClick('orange')}>
                <path d="M 10 220 A 110 110 0 0 1 230 220 Z" fill="#F97316" />
                <g className="face-group">
                    <BlinkingEye cx={90} cy={180} r={5} color="black" />
                    <BlinkingEye cx={150} cy={180} r={5} color="black" />
                    {openMouths.orange ? <OpenSmile x={128} y={197}/> : <Smile x={112} y={195} />}
                </g>
            </g>
            
            {/* Yellow Circle Character */}
            <g onClick={() => handleCharacterClick('yellow')}>
                <circle cx="220" cy="200" r="35" fill="#D9E927" />
                <g className="face-group">
                    <BlinkingEye cx={210} cy={190} r={4} color="black" />
                    <BlinkingEye cx={230} cy={190} r={4} color="black" />
                    {openMouths.yellow ? <OpenSmile x={220} y={202}/> : <Smile x={212} y={200} />}
                </g>
            </g>
        </svg>
    </div>
  );
};
