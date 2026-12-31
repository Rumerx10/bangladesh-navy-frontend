import * as Yup from "yup";
import { englishText } from "@/src/utils/englishText";

/** Bangla mirrors every English field but is never required. */
const optionalText = (max?: number) => {
  const field = Yup.string().trim().default("");
  return max ? field.max(max, `Max ${max} characters`) : field;
};

/**
 * Mirrors `UpsertMissionVisionDto`: `titleEn`, `missionTitleEn`,
 * `missionDescriptionEn`, `visionTitleEn` and `visionDescriptionEn` are
 * required; the sub title and all Bangla fields are optional.
 */
export const missionVisionSchema = Yup.object({
  titleEn: englishText("Title")
    .required("Title (English) is required")
    .max(200, "Max 200 characters"),
  titleBn: optionalText(200),
  subTitleEn: englishText("Sub title")
    .default("")
    .max(300, "Max 300 characters"),
  subTitleBn: optionalText(300),

  missionTitleEn: englishText("Mission title")
    .required("Mission title (English) is required")
    .max(200, "Max 200 characters"),
  missionTitleBn: optionalText(200),
  missionDescriptionEn: englishText("Mission description").required(
    "Mission description (English) is required"
  ),
  missionDescriptionBn: optionalText(),

  visionTitleEn: englishText("Vision title")
    .required("Vision title (English) is required")
    .max(200, "Max 200 characters"),
  visionTitleBn: optionalText(200),
  visionDescriptionEn: englishText("Vision description").required(
    "Vision description (English) is required"
  ),
  visionDescriptionBn: optionalText(),
});

export type MissionVisionSchemaForm = Yup.InferType<typeof missionVisionSchema>;
