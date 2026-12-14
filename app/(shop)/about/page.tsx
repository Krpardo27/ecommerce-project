import OurStory from "@/src/features/about/components/OurStory";
import Services from "@/src/features/about/components/Services";
import Statistics from "@/src/features/about/components/Statistics";
import Team from "@/src/features/about/components/Team";
import { storeName } from "@/src/shared/brand";

export const metadata = {
  title: `Quiénes somos · ${storeName}`,
  description: `Conoce ${storeName}, explora su catálogo y descubre quién forma parte del equipo.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-14 px-4 pb-8 pt-4 text-neutral-950 sm:px-6 lg:space-y-20">
      <OurStory />
      <Statistics />
      <Team />
      <Services />
    </div>
  );
}
