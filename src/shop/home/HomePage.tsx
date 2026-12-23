import { HeroSection } from './sections/HeroSection';
import { CategorySection, OccasionSection } from './sections/DiscoverySections';
import { CollectionSection } from './sections/CollectionSection';
import { BuilderSection, SeasonalSection, StudioSection } from './sections/EditorialSections';

export default function HomePage() {
  return (
    <main id="top">
      <HeroSection />
      <CategorySection />
      <CollectionSection />
      <OccasionSection />
      <BuilderSection />
      <SeasonalSection />
      <StudioSection />
    </main>
  );
}
