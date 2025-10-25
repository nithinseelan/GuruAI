import { ReactNode } from "react";
import { motion } from "framer-motion";

interface FloatingHeaderProps {
  children: ReactNode;
}

const FloatingHeader = ({ children }: FloatingHeaderProps) => {
  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-4 z-50 mx-auto px-6"
    >
      <motion.div
        className="max-w-7xl mx-auto bg-card/80 backdrop-blur-xl border border-border/50 shadow-medium rounded-full px-6 py-3"
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    </motion.header>
  );
};

export default FloatingHeader;
