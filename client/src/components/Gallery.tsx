'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { VehicleImage } from '@/lib/types';
import styles from './Gallery.module.css';

type Props = { images: VehicleImage[]; alt: string };

export default function Gallery({ images, alt }: Props) {
  const [selected, setSelected] = useState(0);

  if (images.length === 0) return <div className={styles.main} />;

  return (
    <div>
      <div className={styles.main}>
        <Image
          src={images[selected].url}
          alt={alt}
          fill
          priority
          sizes="(max-width: 900px) 100vw, 66vw"
          style={{ objectFit: 'cover' }}
        />
      </div>
      <div className={styles.thumbs}>
        {images.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setSelected(i)}
            aria-label={`Ver foto ${i + 1}`}
            className={`${styles.thumb} ${i === selected ? styles.active : ''}`}
          >
            <Image src={img.url} alt="" fill sizes="15vw" style={{ objectFit: 'cover' }} />
          </button>
        ))}
      </div>
    </div>
  );
}
