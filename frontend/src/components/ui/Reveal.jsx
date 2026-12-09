import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * Subtle fade/slide reveal used across the page.
 * - Animates on mount (hero) or when scrolled into view (sections).
 * - Renders statically when the user prefers reduced motion.
 */
export default function Reveal({
  children,
  className = '',
  as = 'div',
  delay = 0,
  y = 12,
  animateOnView = true,
  once = true,
  ...rest
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const MotionTag = motion[as] ?? motion.div;

  if (prefersReducedMotion) {
    return (
      <MotionTag className={className} {...rest}>
        {children}
      </MotionTag>
    );
  }

  const animationProps = animateOnView
    ? {
        whileInView: { opacity: 1, y: 0 },
        viewport: { once, amount: 0.15 },
      }
    : {
        animate: { opacity: 1, y: 0 },
      };

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
      {...animationProps}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
