import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Marco del sitio público: barra arriba y pie abajo. El panel /admin no lo usa
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}
