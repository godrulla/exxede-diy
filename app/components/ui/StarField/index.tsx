import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { themeStore } from '~/lib/stores/theme';
import styles from './styles.module.scss';

interface Star {
  x: number;
  y: number;
  originalX: number;
  originalY: number;
  size: number;
  opacity: number;
  speed: number;
  angle: number;
  twinkleOffset: number;
  type: 'normal' | 'tiny' | 'twinkling' | 'shooting';
  shootingProgress?: number;
  shootingSpeed?: number;
  shootingAngle?: number;
  shootingLength?: number;
  lastTwinkle?: number;
  twinkleInterval?: number;
}

interface ConstellationLine {
  star1: Star;
  star2: Star;
  opacity: number;
}

const StarField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);
  const mousePos = useRef({ x: -999, y: -999 });
  const stars = useRef<Star[]>([]);
  const constellationLines = useRef<ConstellationLine[]>([]);
  const theme = useStore(themeStore);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Initialize stars
  const initializeStars = (width: number, height: number) => {
    const totalStarCount = Math.min(200, Math.max(80, Math.floor((width * height) / 8000)));
    const newStars: Star[] = [];

    for (let i = 0; i < totalStarCount; i++) {
      // Determine star type with weighted distribution
      let starType: 'normal' | 'tiny' | 'twinkling' | 'shooting';
      const rand = Math.random();
      
      if (rand < 0.6) {
        starType = 'tiny'; // 60% tiny stars
      } else if (rand < 0.85) {
        starType = 'normal'; // 25% normal stars
      } else if (rand < 0.97) {
        starType = 'twinkling'; // 12% twinkling stars
      } else {
        starType = 'shooting'; // 3% shooting stars
      }

      let size: number;
      let opacity: number;
      
      switch (starType) {
        case 'tiny':
          size = 0.5; // Half pixel
          opacity = Math.random() * 0.4 + 0.2; // 0.2-0.6
          break;
        case 'normal':
          size = Math.random() * 1.5 + 1; // 1-2.5px
          opacity = Math.random() * 0.5 + 0.3; // 0.3-0.8
          break;
        case 'twinkling':
          size = Math.random() * 2 + 1.5; // 1.5-3.5px
          opacity = Math.random() * 0.6 + 0.4; // 0.4-1.0
          break;
        case 'shooting':
          size = Math.random() * 1 + 0.8; // 0.8-1.8px
          opacity = 0.9; // Bright for shooting stars
          break;
      }

      const star: Star = {
        x: Math.random() * width,
        y: Math.random() * height,
        originalX: 0,
        originalY: 0,
        size,
        opacity,
        speed: Math.random() * 0.2 + 0.1,
        angle: Math.random() * Math.PI * 2,
        twinkleOffset: Math.random() * Math.PI * 2,
        type: starType,
      };

      // Add special properties for different star types
      if (starType === 'shooting') {
        star.shootingProgress = Math.random() * 100; // Start at random progress
        star.shootingSpeed = Math.random() * 200 + 100; // 100-300px/s
        star.shootingAngle = Math.random() * Math.PI * 2;
        star.shootingLength = Math.random() * 50 + 30; // 30-80px trail
      }

      if (starType === 'twinkling') {
        star.lastTwinkle = Date.now();
        star.twinkleInterval = Math.random() * 3000 + 2000; // 2-5 seconds
      }

      star.originalX = star.x;
      star.originalY = star.y;
      newStars.push(star);
    }

    stars.current = newStars;
  };

  // Calculate constellation lines
  const updateConstellationLines = () => {
    const lines: ConstellationLine[] = [];
    const maxDistance = 100;
    const mouseInfluenceRadius = 150;

    // Only show constellation lines when mouse is active (not at -999, -999)
    if (mousePos.current.x === -999) {
      constellationLines.current = [];
      return;
    }

    for (let i = 0; i < stars.current.length; i++) {
      const star1 = stars.current[i];
      
      // Check if star1 is within mouse influence
      const distToMouse = Math.sqrt(
        Math.pow(star1.x - mousePos.current.x, 2) + 
        Math.pow(star1.y - mousePos.current.y, 2)
      );

      if (distToMouse > mouseInfluenceRadius) continue;

      for (let j = i + 1; j < stars.current.length; j++) {
        const star2 = stars.current[j];
        const distance = Math.sqrt(
          Math.pow(star1.x - star2.x, 2) + 
          Math.pow(star1.y - star2.y, 2)
        );

        if (distance < maxDistance) {
          const opacity = Math.max(0, (maxDistance - distance) / maxDistance) * 0.3;
          lines.push({ star1, star2, opacity });
        }
      }
    }

    constellationLines.current = lines;
  };

  // Animate stars
  const animate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const currentTime = Date.now() * 0.001;
    const mouseInfluenceRadius = 150;
    const mouseInfluenceStrength = 0.02;

    // Universe movement - perpendicular drift like celestial motion
    const universeDriftX = currentTime * 8; // Slow horizontal drift
    const universeDriftY = currentTime * 3; // Slight vertical drift

    // Update star positions
    stars.current.forEach((star, index) => {
      if (star.type === 'shooting') {
        // Handle shooting stars
        if (star.shootingProgress !== undefined && star.shootingSpeed && star.shootingAngle !== undefined) {
          star.shootingProgress += star.shootingSpeed * 0.016; // 60fps delta
          
          if (star.shootingProgress > canvas.width + canvas.height) {
            // Reset shooting star
            star.shootingProgress = -star.shootingLength!;
            star.x = Math.random() * canvas.width;
            star.y = Math.random() * canvas.height;
            star.originalX = star.x;
            star.originalY = star.y;
            star.shootingAngle = Math.random() * Math.PI * 2;
            star.shootingSpeed = Math.random() * 200 + 100;
          }
          
          // Calculate shooting star position
          star.x = star.originalX + Math.cos(star.shootingAngle) * star.shootingProgress;
          star.y = star.originalY + Math.sin(star.shootingAngle) * star.shootingProgress;
        }
      } else {
        // Base universe movement for normal stars
        star.x = star.originalX + (universeDriftX * star.speed) % (canvas.width + 100) - 50;
        star.y = star.originalY + (universeDriftY * star.speed * 0.3) % (canvas.height + 100) - 50;
        
        // Wrap around screen edges for normal stars
        if (star.x > canvas.width + 50) {
          star.originalX -= canvas.width + 100;
        }
        if (star.y > canvas.height + 50) {
          star.originalY -= canvas.height + 100;
        }
        if (star.x < -50) {
          star.originalX += canvas.width + 100;
        }
        if (star.y < -50) {
          star.originalY += canvas.height + 100;
        }

        // Mouse interaction (not for shooting stars)
        if (mousePos.current.x !== -999) {
          const distToMouse = Math.sqrt(
            Math.pow(star.x - mousePos.current.x, 2) + 
            Math.pow(star.y - mousePos.current.y, 2)
          );

          if (distToMouse < mouseInfluenceRadius) {
            const influence = (mouseInfluenceRadius - distToMouse) / mouseInfluenceRadius;
            const angle = Math.atan2(mousePos.current.y - star.y, mousePos.current.x - star.x);
            star.x += Math.cos(angle) * influence * mouseInfluenceStrength * 30;
            star.y += Math.sin(angle) * influence * mouseInfluenceStrength * 30;
          }
        }
      }

      // Calculate opacity based on star type
      let currentOpacity = star.opacity;
      
      if (star.type === 'twinkling') {
        // Sudden pop/twinkle effect
        const now = Date.now();
        if (star.lastTwinkle && star.twinkleInterval && (now - star.lastTwinkle) > star.twinkleInterval) {
          star.lastTwinkle = now;
          star.twinkleInterval = Math.random() * 3000 + 2000; // Next twinkle in 2-5 seconds
        }
        
        const timeSinceLastTwinkle = now - (star.lastTwinkle || 0);
        const twinklePhase = Math.min(1, timeSinceLastTwinkle / 200); // 200ms twinkle duration
        
        if (timeSinceLastTwinkle < 200) {
          // Sudden bright pop
          currentOpacity = star.opacity + (1 - star.opacity) * (1 - twinklePhase);
        } else {
          // Normal gentle twinkle
          const gentleTwinkle = Math.sin(currentTime * 1.5 + star.twinkleOffset) * 0.1;
          currentOpacity = Math.max(0.1, star.opacity + gentleTwinkle);
        }
      } else if (star.type === 'tiny') {
        // Very subtle twinkle for tiny stars
        const subtleTwinkle = Math.sin(currentTime * 0.5 + star.twinkleOffset) * 0.1;
        currentOpacity = Math.max(0.05, star.opacity + subtleTwinkle);
      } else if (star.type === 'shooting') {
        // Fade based on position in trail
        const fadeProgress = star.shootingProgress! / (star.shootingLength! * 2);
        currentOpacity = star.opacity * Math.max(0.1, 1 - fadeProgress);
      } else {
        // Normal twinkle
        const twinkle = Math.sin(currentTime * 2 + star.twinkleOffset) * 0.2;
        currentOpacity = Math.max(0.1, star.opacity + twinkle);
      }

      // Draw shooting star trail
      if (star.type === 'shooting' && star.shootingProgress! > 0) {
        const trailLength = Math.min(star.shootingLength!, star.shootingProgress!);
        const startX = star.x - Math.cos(star.shootingAngle!) * trailLength;
        const startY = star.y - Math.sin(star.shootingAngle!) * trailLength;
        
        // Create gradient for trail
        const gradient = ctx.createLinearGradient(startX, startY, star.x, star.y);
        gradient.addColorStop(0, theme === 'dark' ? 'rgba(255, 255, 255, 0)' : 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, theme === 'dark' ? `rgba(255, 255, 255, ${currentOpacity})` : `rgba(0, 0, 0, ${currentOpacity * 0.6})`);
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(star.x, star.y);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = star.size;
        ctx.stroke();
      }

      // Draw star
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      
      if (theme === 'dark') {
        ctx.fillStyle = `rgba(255, 255, 255, ${currentOpacity})`;
        if (star.type === 'twinkling' || star.type === 'shooting') {
          ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
          ctx.shadowBlur = star.size * 3;
        } else {
          ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';
          ctx.shadowBlur = star.size;
        }
      } else {
        ctx.fillStyle = `rgba(0, 0, 0, ${currentOpacity * 0.6})`;
        if (star.type === 'twinkling') {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
          ctx.shadowBlur = star.size * 2;
        } else {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
          ctx.shadowBlur = star.size * 0.5;
        }
      }
      
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow
    });

    // Update and draw constellation lines
    updateConstellationLines();
    constellationLines.current.forEach((line) => {
      ctx.beginPath();
      ctx.moveTo(line.star1.x, line.star1.y);
      ctx.lineTo(line.star2.x, line.star2.y);
      
      if (theme === 'dark') {
        ctx.strokeStyle = `rgba(255, 255, 255, ${line.opacity})`;
      } else {
        ctx.strokeStyle = `rgba(0, 0, 0, ${line.opacity * 0.6})`;
      }
      
      ctx.lineWidth = 0.5;
      ctx.stroke();
    });

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  // Handle mouse movement
  const handleMouseMove = (event: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    mousePos.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const handleMouseLeave = () => {
    mousePos.current = { x: -999, y: -999 };
  };

  // Handle window resize
  const handleResize = () => {
    const newWidth = window.innerWidth;
    const newHeight = window.innerHeight;
    setDimensions({ width: newWidth, height: newHeight });
    
    if (canvasRef.current) {
      canvasRef.current.width = newWidth;
      canvasRef.current.height = newHeight;
      initializeStars(newWidth, newHeight);
    }
  };

  // Initialize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set initial dimensions
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    setDimensions({ width, height });

    // Initialize stars
    initializeStars(width, height);

    // Start animation
    animate();

    // Add event listeners
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Re-animate when theme changes
  useEffect(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    animate();
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.starField}
      style={{
        width: dimensions.width,
        height: dimensions.height,
      }}
    />
  );
};

export default StarField;