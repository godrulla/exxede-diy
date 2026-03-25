import { useEffect, useRef } from 'react';
import styles from './styles.module.scss';

const BackgroundRays = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const animationFrame = useRef<number>(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1, // Normalize to -1 to 1
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };

    const animate = () => {
      if (containerRef.current) {
        const container = containerRef.current;
        const rays = container.querySelectorAll(`.${styles.lightRay}`);

        rays.forEach((ray, index) => {
          const element = ray as HTMLElement;
          const intensity = 0.3 + (index % 3) * 0.1; // Varying intensity

          // Calculate offset based on mouse position
          const offsetX = mousePos.current.x * 50 * intensity;
          const offsetY = mousePos.current.y * 30 * intensity;

          // Apply smooth transition
          element.style.transform = `translate(${offsetX}px, ${offsetY}px) ${element.style.transform.replace(/translate\([^)]*\)\s*/, '') || ''}`;
        });
      }

      animationFrame.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);

      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className={`${styles.rayContainer} `}>
      <div className={`${styles.lightRay} ${styles.ray1}`}></div>
      <div className={`${styles.lightRay} ${styles.ray2}`}></div>
      <div className={`${styles.lightRay} ${styles.ray3}`}></div>
      <div className={`${styles.lightRay} ${styles.ray4}`}></div>
      <div className={`${styles.lightRay} ${styles.ray5}`}></div>
      <div className={`${styles.lightRay} ${styles.ray6}`}></div>
      <div className={`${styles.lightRay} ${styles.ray7}`}></div>
      <div className={`${styles.lightRay} ${styles.ray8}`}></div>
    </div>
  );
};

export default BackgroundRays;
