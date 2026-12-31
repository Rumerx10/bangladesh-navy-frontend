import * as yup from "yup";
import { englishText } from "@/src/utils/englishText";

export const heroManagementSchema = yup.object({
  titleEn: englishText("Title").required("English title is required"),
  titleBn: yup.string().trim().optional(),
  subTitleEn: englishText("Subtitle").required("English subtitle is required"),
  subTitleBn: yup.string().trim().optional(),
  descriptionEn: englishText("Description").required(
    "English description is required"
  ),
  descriptionBn: yup.string().trim().optional(),
  images: yup
    .array()
    .of(yup.mixed<File | string>())
    .min(1, "At least one image is required"),
  status: yup
    .string()
    .oneOf(["ACTIVE", "INACTIVE"])
    .required("Status is required"),
});

export type HeroManagementSchemaForm = yup.InferType<
  typeof heroManagementSchema
>;
