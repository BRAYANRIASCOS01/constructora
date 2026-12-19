import { useEffect } from 'react';
import Header from '../components/Header';
import Breadcrumb from '../components/Breadcrumb';
import NosotrosSection from '../components/NosotrosSection';
import Footer from '../components/Footer';
import WhatsAppFloat from '../components/WhatsAppFloat';

export default function Nosotros() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="nosotros-route">
      <Header />
      <main className="nosotros-page">
        <Breadcrumb />
        <NosotrosSection asPage />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
