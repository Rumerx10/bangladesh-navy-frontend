"use client";

import { IBiography } from "@/src/components/types";
import { useGet } from "@/src/hooks/useGet";
import { useMemo } from "react";

/** One message on the Leadership Message page. */
export interface ILeaderMessage {
  /** In the page's `?leader=` links: the office's name for the three below,
   *  the biography's id for anyone else. */
  id: string;
  /** The office, shown on the card and above the message. */
  role: string;
  name: string;
  /** Rank and appointment, under the name. */
  designation: string;
  photo: string;
  /** Rich text; sanitised where it's rendered. */
  messageHtml: string;
  /** Stand-in text until the real message is published. */
  isSample?: boolean;
}

const SAMPLE_PORTRAIT = "/leadership/portrait-placeholder.svg";

interface Office {
  id: string;
  role: string;
  /** Whether a biography's designation names this office. */
  holds: (designation: string) => boolean;
  /** Stands in until the office's biography is published, marked as a
   *  sample on the page. */
  sample?: Pick<ILeaderMessage, "name" | "designation" | "messageHtml">;
}

/** The offices the page knows. A biography (from the admin, /biography)
 *  whose designation names one takes its role and its address
 *  (`?leader=cns`); an office nobody holds yet shows its sample. */
const OFFICES: Office[] = [
  {
    id: "cns",
    role: "Chief of Naval Staff",
    // Not the Assistant Chief, whose title contains this one
    holds: (designation) =>
      /chief of naval staff|\bcns\b/i.test(designation) &&
      !/assistant|\bacns\b/i.test(designation),
    sample: {
      name: "Admiral (name to be added)",
      designation: "Chief of Naval Staff, Bangladesh Navy",
      messageHtml: [
        "<p>This is sample text standing in for the Chief of Naval Staff's message, which will be published here.</p>",
        "<p>The Bangladesh Navy safeguards the nation's maritime frontier and the sea lanes that carry its trade. Accurate charts and reliable tidal information are part of that duty: every vessel that enters our ports depends on them.</p>",
        "<p>The Hydrographic and Oceanographic Center brings that knowledge to mariners, ports and planners across the country, and its work grows in importance as the blue economy expands.</p>",
      ].join(""),
    },
  },
  {
    id: "acns-operations",
    role: "Assistant Chief of Naval Staff (Operations)",
    holds: (designation) =>
      /assistant chief of naval staff|\bacns\b/i.test(designation),
    sample: {
      name: "Rear Admiral (name to be added)",
      designation:
        "Assistant Chief of Naval Staff (Operations), Bangladesh Navy",
      messageHtml: [
        "<p>This is sample text standing in for the message of the Assistant Chief of Naval Staff (Operations), which will be published here.</p>",
        "<p>Safe operations at sea begin with knowing the waters. Up-to-date surveys, notices to mariners and navigational warnings keep naval and merchant ships alike out of harm's way.</p>",
        "<p>Our hydrographic teams work alongside the fleet to keep that picture current, from the river approaches to the deep waters of the Bay of Bengal.</p>",
      ].join(""),
    },
  },
  {
    id: "chief-hydrographer",
    role: "Chief Hydrographer",
    holds: (designation) => /hydrographer/i.test(designation),
  },
];

const fromBiography = (
  biography: IBiography,
  office?: Office
): ILeaderMessage => ({
  id: office?.id ?? biography.id,
  role: office?.role ?? biography.designationEn,
  name: biography.nameEn,
  designation: biography.designationEn,
  photo: biography.imageUrl || SAMPLE_PORTRAIT,
  messageHtml: biography.messageEn,
});

// Every published biography in one page, oldest first (`limit` only takes
// effect alongside `page`)
const PUBLISHED = { page: 1, limit: 100, sortOrder: "asc", status: "ACTIVE" };

/** The messages in the order the admin set (each biography's position),
 *  then the samples of offices nobody holds yet. */
export const useLeaders = () => {
  const { data, isLoading } = useGet<IBiography[]>(
    "/biography",
    ["biography"],
    PUBLISHED
  );

  const leaders = useMemo((): ILeaderMessage[] => {
    // Nothing until it answers, so a sample never flashes up before the
    // real message replaces it
    if (isLoading) return [];
    const biographies = [...(data?.data ?? [])].sort(
      (a, b) => a.position - b.position
    );
    const held = new Set<Office>();
    const published = biographies.map((biography) => {
      const office = OFFICES.find(
        (item) => !held.has(item) && item.holds(biography.designationEn ?? "")
      );
      if (office) held.add(office);
      return fromBiography(biography, office);
    });
    const samples = OFFICES.flatMap((office): ILeaderMessage[] =>
      office.sample && !held.has(office)
        ? [
            {
              id: office.id,
              role: office.role,
              photo: SAMPLE_PORTRAIT,
              isSample: true,
              ...office.sample,
            },
          ]
        : []
    );
    return [...published, ...samples];
  }, [data, isLoading]);

  return { leaders, isLoading };
};
