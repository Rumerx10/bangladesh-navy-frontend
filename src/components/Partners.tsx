"use client";

import Link from "next/link";
import Image from "next/image";
import Marquee from "react-fast-marquee";
import SectionHeading from "./home/SectionHeading";
import Container from "./shared/Container";
import { cn } from "@/src/lib/utils";
import { useGet } from "@/src/hooks/useGet";
import { IPartner } from "./admin/ContentManagement/home/partner-management/types";

/** Partners have no name field, so a linked logo is named after its site
 *  ("bimrad.gov.bd") rather than every one reading "Partner logo". */
const partnerName = (link: string | null) => {
  if (!link) return "Maritime stakeholder";
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return "Maritime stakeholder";
  }
};

/** Soft bank of mist at one end of the logo row. The overlapping round puffs
 *  give the fade an uneven, cloud-like edge, in the section's own colour so the
 *  logos drift in and out of it. */
const CloudEdge = ({ side }: { side: "left" | "right" }) => (
  <div
    aria-hidden
    className={cn(
      "pointer-events-none absolute inset-y-0 z-10 w-20 text-[#edf6fa] md:w-36 lg:w-64 dark:text-[#0b1a2b]",
      side === "left" ? "left-0" : "right-0 -scale-x-100"
    )}
    style={{
      backgroundImage: [
        "radial-gradient(ellipse 75% 42% at 18% 20%, currentColor 35%, transparent)",
        "radial-gradient(ellipse 100% 46% at 0% 55%, currentColor 45%, transparent)",
        "radial-gradient(ellipse 80% 40% at 15% 88%, currentColor 35%, transparent)",
        "linear-gradient(to right, currentColor 15%, transparent 85%)",
      ].join(", "),
    }}
  />
);

const Partners = () => {
  const { data, isLoading } = useGet<IPartner[]>("/partners/list", [
    "partners-list",
  ]);

  const partners = (Array.isArray(data?.data) ? data.data : []).filter(
    (partner) => partner.status === "ACTIVE"
  );

  if (!isLoading && partners.length === 0) return null;

  return (
    <section className="bg-[#edf6fa] py-12 lg:py-20 dark:bg-[#0b1a2b]">
      <Container>
        <SectionHeading
          title="Maritime Stakeholders"
          description="National and international organisations in the maritime field."
          centered
          className="mb-5 lg:mb-6"
        />

        {isLoading ? (
          <div className="flex items-center justify-center gap-10 overflow-hidden">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-24 w-40 shrink-0 animate-pulse rounded-xl bg-[#cfdde7] lg:h-36 lg:w-60 dark:bg-white/10"
              />
            ))}
          </div>
        ) : (
          <div className="relative">
            <CloudEdge side="left" />
            <CloudEdge side="right" />
            <Marquee pauseOnHover={true} speed={100}>
              {partners.map((partner) => {
                const logo = (
                  // No plate behind the logos: most are drawn on white, which
                  // `multiply` melts into the section's own colour. That colour is
                  // repeated here because the marquee's transform cuts the logos
                  // off from the section behind them. Multiplying onto navy would
                  // black the logos out, so the dark theme keeps a white plate.
                  <div
                    className="flex h-24 w-40 items-center justify-center bg-[#edf6fa] lg:h-36 lg:w-60 dark:rounded-xl dark:bg-white dark:p-3"
                    key={partner.id}
                  >
                    <Image
                      src={partner.image}
                      alt={partnerName(partner.link)}
                      height={200}
                      width={240}
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                );

                return (
                  <div className="mx-4 py-2 lg:mx-8" key={partner.id}>
                    {partner.link ? (
                      <Link
                        href={partner.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                      >
                        {logo}
                      </Link>
                    ) : (
                      logo
                    )}
                  </div>
                );
              })}
            </Marquee>
          </div>
        )}
      </Container>
    </section>
  );
};

export default Partners;
