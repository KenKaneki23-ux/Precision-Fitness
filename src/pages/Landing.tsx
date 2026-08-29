import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import BMICalculator from '../components/BMICalculator';
import Programs from '../components/Programs';
import TransformationGallery from '../components/TransformationGallery';
import SuccessStories from '../components/SuccessStories';
import FooterCTA from '../components/FooterCTA';
import Footer from '../components/Footer';

export default function Landing() {
  return (
    <div className="min-h-screen selection:bg-white selection:text-black">
      <Navbar />
      <main>
        <Hero />
        <BMICalculator />
        <Programs />
        <TransformationGallery />
        <SuccessStories />
        <FooterCTA />
      </main>
      <Footer />
    </div>
  );
}