"use client";

import Link from "next/link";
import Image from "next/image";
import Marquee from "react-fast-marquee";
import SectionTitle from "./SectionTitle";
import Container from "./shared/Container";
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

const Partners = () => {
  const { data, isLoading } = useGet<IPartner[]>("/partners/list", [
    "partners-list",
  ]);

  const partners = (Array.isArray(data?.data) ? data.data : []).filter(
    (partner) => partner.status === "ACTIVE"
  );

  if (!isLoading && partners.length === 0) return null;

  return (
    <Container className="py-8 md:py-12 lg:py-16">
      <SectionTitle title="Maritime Stakeholders" />

      {isLoading ? (
        <div className="flex items-center justify-center gap-10">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-20 w-40 rounded-2xl bg-light-dark animate-pulse"
            />
          ))}
        </div>
      ) : (
        <Marquee pauseOnHover={true} speed={100}>
          {partners.map((partner) => {
            const logo = (
              // A light plate, so logos drawn on white don't show as white
              // boxes on the tinted home backdrop (or vanish in the dark
              // theme). The same 18px corners as every card on the page.
              <div
                className="h-20 w-40 flex items-center justify-center rounded-2xl bg-white/90 px-4 py-2 shadow-[0_8px_24px_-12px_rgb(0_40_90/0.35)] ring-1 ring-sky-900/5"
                key={partner.id}
              >
                <Image
                  src={partner.image}
                  alt={partnerName(partner.link)}
                  height={200}
                  width={240}
                  className="object-contain h-full w-full"
                />
              </div>
            );

            return (
              <div className="mx-5 py-2 lg:mx-16" key={partner.id}>
                {partner.link ? (
                  <Link
                    href={partner.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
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
      )}
    </Container>
  );
};

export default Partners;
