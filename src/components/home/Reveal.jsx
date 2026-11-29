"use client";

import { motion } from "framer-motion";

export default function Reveal({ children, as = "div", className, delay = 0, y = 26, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      {...rest}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
