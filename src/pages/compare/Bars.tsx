import { motion } from 'framer-motion';

/** Three bars, filled up to the level. A shape and a count, so it reads in greyscale; the words come with it. */
export function Bars({ lv, delay = 0, seen = true }: { lv: number; delay?: number; seen?: boolean }) {
  return (
    <span className="cmp-bars" aria-hidden>
      {[1, 2, 3].map((i) => (
        <motion.span key={i} initial={{ scaleY: 0 }} animate={seen ? { scaleY: 1 } : {}} transition={{ delay: delay + i * 0.05, type: 'spring', stiffness: 260, damping: 18 }}
          className={i <= lv ? 'cmp-bar is-on' : 'cmp-bar'} style={{ height: 5 + i * 4 }} />
      ))}
    </span>
  );
}
