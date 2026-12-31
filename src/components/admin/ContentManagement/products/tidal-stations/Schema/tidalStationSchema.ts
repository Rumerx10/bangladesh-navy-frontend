import * as Yup from "yup";
import {
  type CoordinateAxis,
  coordinateError,
  normalizeCoordinate,
} from "../../Schema/chartFormats";

/**
 * Same reader as the product form's chart coordinates: "22 14.5", "22.2417"
 * or "22°14.50'N" are all accepted and saved in chart spelling (22°14.50'N),
 * which the public map plots. Anything else — letters, Bangla digits, a value
 * past 90° / 180°, 60+ minutes, the wrong hemisphere — is rejected with the
 * specific reason.
 */
const coordinate = (axis: CoordinateAxis) =>
  Yup.string()
    .transform((value) =>
      typeof value === "string"
        ? (normalizeCoordinate(value, axis) ?? value.trim())
        : value
    )
    .required(`${axis === "lat" ? "Latitude" : "Longitude"} is required`)
    .test(
      "coordinate",
      ({ value }) => coordinateError(value, axis),
      (value) => !value || !!normalizeCoordinate(value, axis)
    );

export const tidalStationSchema = Yup.object({
  generalArea: Yup.string().trim().required("General area is required"),
  location: Yup.string().trim().required("Location is required"),
  latitude: coordinate("lat"),
  longitude: coordinate("lon"),
  productId: Yup.string().required("Product is required"),
  status: Yup.string()
    .oneOf(["ACTIVE", "INACTIVE"])
    .required("Status is required"),
});

export type TidalStationFormValues = Yup.InferType<typeof tidalStationSchema>;
