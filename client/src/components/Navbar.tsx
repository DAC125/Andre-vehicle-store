import Image from 'next/image';
import Link from 'next/link';
import { whatsappHref } from '@/lib/contact';
import NavLinks from './NavLinks';
import styles from './Navbar.module.css';

export default function Navbar() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <Link href="/">
          <Image className={styles.logo} src="/logo.png" alt="Cars Belén" width={140} height={48} priority />
        </Link>
        <NavLinks />
        <a href={whatsappHref()} className={styles.cta} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
      </div>
    </header>
  );
}
