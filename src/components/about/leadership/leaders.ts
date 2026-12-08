"use client";

import { IBiography } from "@/src/components/types";
import { useGet } from "@/src/hooks/useGet";
import { useMemo } from "react";

export type LeaderId = "cns" | "acns-operations" | "chief-hydrographer";

/** One message on the Leadership Message page. */
export interface ILeaderMessage {
  id: LeaderId;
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

// TEMPORARY: only the Chief Hydrographer's message comes from the API
// (/biography). These two stand in until the CNS's and the ACNS (O)'s are
// published, and the page marks them as samples.
const SAMPLE_LEADERS: ILeaderMessage[] = [
  {
    id: "cns",
    role: "Chief of Naval Staff",
    name: "Admiral (name to be added)",
    designation: "Chief of Naval Staff, Bangladesh Navy",
    photo: SAMPLE_PORTRAIT,
    isSample: true,
    messageHtml: [
      "<p>This is sample text standing in for the Chief of Naval Staff's message, which will be published here.</p>",
      "<p>The Bangladesh Navy safeguards the nation's maritime frontier and the sea lanes that carry its trade. Accurate charts and reliable tidal information are part of that duty: every vessel that enters our ports depends on them.</p>",
      "<p>The Hydrographic and Oceanographic Center brings that knowledge to mariners, ports and planners across the country, and its work grows in importance as the blue economy expands.</p>",
    ].join(""),
  },
  {
    id: "acns-operations",
    role: "Assistant Chief of Naval Staff (Operations)",
    name: "Rear Admiral (name to be added)",
    designation: "Assistant Chief of Naval Staff (Operations), Bangladesh Navy",
    photo: SAMPLE_PORTRAIT,
    isSample: true,
    messageHtml: [
      "<p>This is sample text standing in for the message of the Assistant Chief of Naval Staff (Operations), which will be published here.</p>",
      "<p>Safe operations at sea begin with knowing the waters. Up-to-date surveys, notices to mariners and navigational warnings keep naval and merchant ships alike out of harm's way.</p>",
      "<p>Our hydrographic teams work alongside the fleet to keep that picture current, from the river approaches to the deep waters of the Bay of Bengal.</p>",
    ].join(""),
  },
];

const chiefHydrographerFrom = (biography: IBiography): ILeaderMessage => ({
  id: "chief-hydrographer",
  role: "Chief Hydrographer",
  name: biography.nameEn,
  designation: biography.designationEn || "Chief Hydrographer",
  photo: biography.imageUrl || "/CHIEF.jpeg",
  messageHtml: biography.messageEn,
});

/** The three messages in order of seniority: CNS, ACNS (O), then the Chief
 *  Hydrographer once the API has answered. */
export const useLeaders = () => {
  const { data, isLoading } = useGet<IBiography>("/biography", ["biography"]);
  const leaders = useMemo(
    () => [
      ...SAMPLE_LEADERS,
      ...(data?.data ? [chiefHydrographerFrom(data.data)] : []),
    ],
    [data]
  );
  return { leaders, isLoading };
};
