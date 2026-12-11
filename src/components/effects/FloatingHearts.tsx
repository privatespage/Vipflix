"use client";

import { useEffect, useState } from "react";

export default function FloatingHearts({ count = 12 }: { count?: number }) {
  const [hearts, setHearts] = useState<
    { id: number; left: number; delay: number; size: number; duration: number }[]
  >([]);

  useEffect(() => {
    const items = Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      size: 10 + Math.random() * 18,
      duration: 4 + Math.random() * 4,
    }));
    setHearts(items);
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {hearts.map((h) => (
        <div
          key={h.id}
          className="absolute text-pink-500/40 animate-float-heart"
          style={{
            left: `${h.left}%`,
            bottom: "-40px",
            fontSize: `${h.size}px`,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.duration}s`,
          }}
        >
          ♥
        </div>
      ))}
    </div>
  );
}
