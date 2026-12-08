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

/** Each heading line rises in turn. */
const RISE =
  "animate-in fade-in-0 slide-in-from-bottom-3 duration-700 ease-out [--tw-animation-fill-mode:both]";

/** The leaders themselves are the page's hero: their cards stand on the
 *  hero's chart backdrop (light in light mode, navy in dark), under a short
 *  heading, filling the first screen on desktop. */
const LeadershipMessagePage = () => {
  return (
    // Pulled up under the header's desktop spacer like PageHero, so the
    // backdrop runs behind the translucent fixed header.
    <section className="  relative isolate overflow-hidden pt-32 pb-20 text-brand-navy lg:-mt-10 lg:flex lg:min-h-dvh lg:flex-col lg:justify-center lg:pt-44 lg:pb-24 dark:bg-brand-navy dark:text-white">
      <PageHeroBackdrop themed />

      <Container className="relative">
        <div className="text-center">
          <h1
            className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl ${RISE} delay-100`}
          >
            Leadership{" "}
            <span className="text-sky-600 dark:text-sky-300">Message</span>
          </h1>
          <p
            className={`mx-auto mt-3 max-w-xl text-base leading-relaxed text-secondary-foreground dark:text-white/70 ${RISE} delay-200`}
          >
            Words from the leaders of the Bangladesh Navy and its hydrographic
            service. Choose one to read the full message.
          </p>
        </div>

        <div className="mt-12 lg:mt-14">
          <LeadershipMessages />
        </div>
      </Container>
    </section>
  );
};

export default LeadershipMessagePage;
