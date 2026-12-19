'use client';

import { useEffect, useState } from 'react';
import { HERO_SLIDES } from '@/lib/content';
import styles from './Hero.module.css';

export default function Hero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((current) => (current + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(id); // limpieza
  }, [active]); // al elegir un punto a mano, el temporizador vuelve a empezar

  const slide = HERO_SLIDES[active];

  return (
    <section className={styles.hero}>
      <div className="container">
        <p className={styles.eyebrow}>{slide.eyebrow}</p>
        <h1>{slide.title}</h1>
      </div>
      <div className={styles.dots}>
        {HERO_SLIDES.map((s, i) => (
          <button
            key={s.title}
            aria-label={`Ir al banner ${i + 1}`}
            className={i === active ? styles.dotActive : styles.dot}
            onClick={() => setActive(i)}
          />
        ))}
      </div>
    </section>
  );
}
