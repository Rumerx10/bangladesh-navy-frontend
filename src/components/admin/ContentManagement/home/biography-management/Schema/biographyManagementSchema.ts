import * as yup from "yup";
import {
  englishRichText,
  englishText,
  hasRichText,
} from "@/src/utils/englishText";

const SUPPORTED_FORMATS = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/webp",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/** One person's biography. */
export const biographyEntrySchema = yup.object({
  /** Set on biographies already saved; they are updated, the rest created. */
  id: yup.string().optional(),
  nameEn: englishText("Name").required("English name is required"),
  // nameBn: yup.string().required("Bengali name is required").trim(),
  nameBn: yup.string().trim().optional(),
  designationEn: englishText("Designation").required(
    "English designation is required"
  ),
  designationBn: yup.string().nullable().optional(),
  messageEn: englishRichText("Message")
    .trim()
    .required("English message is required")
    .test("not-blank", "English message is required", hasRichText),
  // messageBn: yup.string().required("Bengali message is required").trim(),
  messageBn: yup.string().trim().optional(),
  image: yup
    .mixed<File | string>()
    .test("fileType", "Only JPEG, PNG, JPG, WebP allowed", (value) => {
      if (!value || typeof value === "string") return true;
      return SUPPORTED_FORMATS.includes(value.type);
    })
    .test("fileSize", "Max file size is 5MB", (value) => {
      if (!value || typeof value === "string") return true;
      return value.size <= MAX_FILE_SIZE;
    })
    // The API needs a photo to create one; a saved one keeps its own
    .when("id", {
      is: (id?: string) => !id,
      then: (schema) => schema.required("Profile image is required"),
      otherwise: (schema) => schema.optional(),
    }),
  /** Order on the Leadership Message page: 1 in the centre, 2 on its left,
   *  3 on its right. The API keeps positions unique. */
  position: yup
    .number()
    // An emptied field is missing, not "not a number"
    .transform((value, original) => (original === "" ? undefined : value))
    .typeError("Position must be a number")
    .required("Position is required")
    .integer("Position must be a whole number")
    .min(1, "Position starts at 1")
    .test(
      "unique",
      "Another biography already has this position",
      function (value) {
        // The whole list, as typed: `from` holds the values before casting
        const list = this.from?.[1]?.value?.biographies;
        const own = Number(/\[(\d+)\]/.exec(this.path)?.[1]);
        return (
          !Array.isArray(list) ||
          !list.some(
            (other: { position?: unknown }, index: number) =>
              index !== own && Number(other?.position) === value
          )
        );
      }
    ),
  status: yup
    .string()
    .oneOf(["ACTIVE", "INACTIVE"])
    .required("Status is required"),
});

export const biographyManagementSchema = yup.object({
  biographies: yup
    .array()
    .of(biographyEntrySchema)
    .min(1, "Add at least one biography")
    .required(),
});

export type BiographyEntryForm = yup.InferType<typeof biographyEntrySchema>;

export type BiographyManagementSchemaForm = yup.InferType<
  typeof biographyManagementSchema
>;
