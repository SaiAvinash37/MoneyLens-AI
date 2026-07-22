// AnimatedCounter - Counts up from 0 to a target number with easing
// Used for metrics sections on landing page and subscription tracker
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

/**
 * @param {number}  to       - Target number to count to
 * @param {number}  duration - Animation duration in ms (default 2000)
 * @param {string}  prefix   - Text before number (e.g. "$")
 * @param {string}  suffix   - Text after number (e.g. "M+", "%")
 * @param {number}  decimals - Decimal places (default 0)
 */
export default function AnimatedCounter({
  to,
  duration = 2000,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const startedRef = useRef(false);

  useEffect(() => {
    if (!inView || startedRef.current) return;
    startedRef.current = true;

    const startTime = performance.now();
    const startValue = 0;

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = startValue + (to - startValue) * eased;

      setCount(current);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [inView, to, duration]);

  const display = decimals > 0 ? count.toFixed(decimals) : Math.floor(count).toLocaleString();

  return (
    <span ref={ref} className={className}>
      {prefix}{display}{suffix}
    </span>
  );
}
