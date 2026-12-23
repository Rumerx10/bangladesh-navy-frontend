import Partners from "../Partners";
import NewsEvents from "./News/NewsEvents";
import QuickAccess from "./QuickAccess/QuickAccess";
import GallerySection from "./Gallery/GallerySection";
import MaritimeSearch from "./SearchSection/MaritimeSearch";
import NavyIntro from "./Intro/NavyIntro";
import NavyHeroCarousel from "./HeroSection/NavyHeroCarousel";

const Home = () => {
  return (
    <div>
      <NavyIntro />
      <NavyHeroCarousel />
      <QuickAccess />
      <MaritimeSearch />
      <NewsEvents />
      <GallerySection />
      <Partners />
    </div>
  );
};

export default Home;
