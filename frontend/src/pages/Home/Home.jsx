import Hero from '../../components/Home/Hero';
import EventsSection from '../../components/Home/EventsSection';
import AchievementsShowcase from '../../components/Home/AchievementsShowcase';
import HomeSections from '../../components/Home/HomeSections';
// import AdmissionFloatingCard from '../../components/Home/AdmissionFloatingCard';

export default function Home({ eventMediaEditor, achievementImageUploader, onAchievementMediaRemoved }) {
  return (
    <main id="main">
      <Hero />
      <EventsSection eventMediaEditor={eventMediaEditor} />
      <AchievementsShowcase achievementImageUploader={achievementImageUploader} onAchievementMediaRemoved={onAchievementMediaRemoved} />
      <HomeSections />
      {/* <AdmissionFloatingCard /> */}
    </main>
  );
}
