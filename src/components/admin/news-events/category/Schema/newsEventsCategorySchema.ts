import * as Yup from "yup";
import { englishText } from "@/src/utils/englishText";

export const newsEventsCategorySchema = Yup.object({
  nameEn: englishText("Name").required("English name is required"),
  nameBn: Yup.string().optional(),
});

export type NewsEventsCategoryFormValues = Yup.InferType<
  typeof newsEventsCategorySchema
>;
