import * as Motion from "motion/react-m";

const EASE = [0.22, 1, 0.36, 1];

/** Fades content up the first time it scrolls into view. */
export function Reveal({ children, delay = 0, className = "" }) {
  return (
    <Motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: 0.5, delay, ease: EASE }}
    >
      {children}
    </Motion.div>
  );
}

const group = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };
const item = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

/** Grid whose direct <StaggerItem> children enter one after another. */
export function Stagger({ children, className = "" }) {
  return (
    <Motion.div
      className={className}
      variants={group}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
    >
      {children}
    </Motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return <Motion.div className={className} variants={item}>{children}</Motion.div>;
}
