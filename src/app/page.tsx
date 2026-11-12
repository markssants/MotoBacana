import Header from "@/components/ui/Header";
import WhatsAppFloat from "@/components/ui/WhatsAppFloat";
import Hero3DScroll from "@/components/story/Hero3DScroll";
import VehicleStory from "@/components/story/VehicleStory";
import VehicleTypes from "@/components/sections/VehicleTypes";
import Features from "@/components/sections/Features";
import Plans from "@/components/sections/Plans";
import HowItWorks from "@/components/sections/HowItWorks";
import AppShowcase from "@/components/sections/AppShowcase";
import FAQ from "@/components/sections/FAQ";
import GrupoBacana from "@/components/sections/GrupoBacana";
import FinalCTA from "@/components/sections/FinalCTA";
import Footer from "@/components/sections/Footer";
// import Testimonials from "@/components/sections/Testimonials"; // ← ative quando tiver depoimentos reais

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero3DScroll />
        <VehicleTypes />
        {/* Storytelling 3D dos outros veículos (textos em src/components/story/vehicles.ts) */}
        <VehicleStory vehicle="carro" />
        <VehicleStory vehicle="utilitario" />
        <VehicleStory vehicle="pesados" />
        <Features />
        <Plans />
        <HowItWorks />
        <AppShowcase />
        {/* <Testimonials /> */}
        <FAQ />
        <GrupoBacana />
        <FinalCTA />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
