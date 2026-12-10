import Hero from '../../components/Home/Hero';
import EventsSection from '../../components/Home/EventsSection';
import HomeSections from '../../components/Home/HomeSections';
// import AdmissionFloatingCard from '../../components/Home/AdmissionFloatingCard';

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <EventsSection />
      <HomeSections />
      {/* <AdmissionFloatingCard /> */}
    </main>
  );
}
