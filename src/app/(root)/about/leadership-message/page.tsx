import { Metadata } from "next";
import LeadershipMessages from "@/src/components/about/leadership/LeadershipMessages";
import Container from "@/src/components/shared/Container";
import { PageHeroBackdrop } from "@/src/components/shared/PageHero";

export const metadata: Metadata = {
  title:
    "Leadership Message | Bangladesh Navy Hydrographic & Oceanographic Center",
  description:
    "Messages from the Chief of Naval Staff, the Assistant Chief of Naval Staff (Operations) and the Chief Hydrographer.",
};

/** The leaders themselves are the page's hero: their cards stand on the
 *  hero's chart backdrop (light in light mode, navy in dark), under a short
 *  heading, filling the first screen on desktop. The heading lives with the
 *  cards (LeadershipMessages), as both step back while a message is open. */
const LeadershipMessagePage = () => {
  return (
    // Pulled up under the header's desktop spacer like PageHero, so the
    // backdrop runs behind the translucent fixed header.
    <section className="  relative isolate overflow-hidden pt-32 pb-20 text-brand-navy lg:-mt-10 lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:pt-44 lg:pb-24 dark:bg-brand-navy dark:text-white">
      <PageHeroBackdrop themed />

      <Container className="relative">
        <LeadershipMessages />
      </Container>
    </section>
  );
};

export default LeadershipMessagePage;
