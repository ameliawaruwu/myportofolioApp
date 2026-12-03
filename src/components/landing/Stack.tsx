// Draggable card stack, adapted from React Bits "Stack" (MIT), as used in the
// reference portfolio's projects section.
import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "motion/react";
import "./Stack.css";

interface CardRotateProps {
  children: React.ReactNode;
  onSendToBack: () => void;
  sensitivity: number;
  disableDrag?: boolean;
}

const CardRotate: React.FC<CardRotateProps> = ({ children, onSendToBack, sensitivity, disableDrag = false }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [60, -60]);
  const rotateY = useTransform(x, [-100, 100], [-60, 60]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (Math.abs(info.offset.x) > sensitivity || Math.abs(info.offset.y) > sensitivity) {
      onSendToBack();
    } else {
      x.set(0);
      y.set(0);
    }
  }

  if (disableDrag) {
    return (
      <motion.div className="stack-card-rotate-disabled" style={{ x: 0, y: 0 }}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className="stack-card-rotate"
      style={{ x, y, rotateX, rotateY }}
      drag
      dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }}
      dragElastic={0.6}
      whileTap={{ cursor: "grabbing" }}
      onDragEnd={handleDragEnd}
    >
      {children}
    </motion.div>
  );
};

interface StackProps {
  cards: React.ReactNode[];
  randomRotation?: boolean;
  sensitivity?: number;
  animationConfig?: { stiffness: number; damping: number };
  sendToBackOnClick?: boolean;
  mobileClickOnly?: boolean;
  mobileBreakpoint?: number;
}

const Stack: React.FC<StackProps> = ({
  cards,
  randomRotation = false,
  sensitivity = 200,
  animationConfig = { stiffness: 260, damping: 20 },
  sendToBackOnClick = false,
  mobileClickOnly = false,
  mobileBreakpoint = 768,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [stack, setStack] = useState(() => cards.map((content, index) => ({ id: index + 1, content })));
  // Fixed per-card tilt so cards don't jitter on every re-render.
  const [tilts] = useState(() => cards.map(() => (randomRotation ? Math.random() * 10 - 5 : 0)));

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < mobileBreakpoint);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [mobileBreakpoint]);

  useEffect(() => {
    setStack(cards.map((content, index) => ({ id: index + 1, content })));
  }, [cards]);

  const disableDrag = mobileClickOnly && isMobile;
  const clickable = sendToBackOnClick || disableDrag;

  const sendToBack = (id: number) => {
    setStack((prev) => {
      const next = [...prev];
      const index = next.findIndex((c) => c.id === id);
      const [card] = next.splice(index, 1);
      next.unshift(card);
      return next;
    });
  };

  return (
    <div className="stack-container">
      {stack.map((card, index) => (
        <CardRotate key={card.id} onSendToBack={() => sendToBack(card.id)} sensitivity={sensitivity} disableDrag={disableDrag}>
          <motion.div
            className="stack-card"
            onClick={() => clickable && sendToBack(card.id)}
            animate={{
              rotateZ: (stack.length - index - 1) * 4 + (tilts[card.id - 1] || 0),
              scale: 1 + index * 0.06 - stack.length * 0.06,
              transformOrigin: "90% 90%",
            }}
            initial={false}
            transition={{ type: "spring", stiffness: animationConfig.stiffness, damping: animationConfig.damping }}
          >
            {card.content}
          </motion.div>
        </CardRotate>
      ))}
    </div>
  );
};

export default Stack;
