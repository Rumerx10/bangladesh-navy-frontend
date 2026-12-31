"use client";

import { useFormContext } from "react-hook-form";
import { useGet } from "@/src/hooks/useGet";
import { mapToSelectOptions } from "@/src/utils/mapToSelectOptions";
import { Button } from "@/src/components/ui/button";
import InputLabel from "@/src/components/shared/InputLabel";
import Paragraph from "@/src/components/shared/Paragraph";
import SubmitButton from "@/src/components/shared/SubmitButton";
import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import { ErrorType } from "@/src/components/shared/types/common";
import { TidalStationFormValues } from "../Schema/tidalStationSchema";
import { ITidalProductOption } from "../types";
import { normalizeCoordinate } from "../../Schema/chartFormats";

// On blur, a readable coordinate is rewritten in chart format ("22 14.5" →
// "22°14.50'N"); one that can't be read is left as typed so the validation
// message explains it.
const tidyLatitude = (value: string) =>
  normalizeCoordinate(value, "lat") ?? value;
const tidyLongitude = (value: string) =>
  normalizeCoordinate(value, "lon") ?? value;

interface TidalStationFormProps {
  isEditMode?: boolean;
  onSubmit: (data: TidalStationFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
  error?: ErrorType;
}

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

const TidalStationForm = ({
  isEditMode = false,
  onSubmit,
  onCancel,
  isPending = false,
  error,
}: TidalStationFormProps) => {
  const { handleSubmit } = useFormContext<TidalStationFormValues>();

  const { data: productData } = useGet<ITidalProductOption[]>(
    "/product/tidal/list",
    ["product-tidal-list"]
  );

  const productOptions = mapToSelectOptions(
    Array.isArray(productData?.data) ? productData.data : [],
    "nameEn",
    "id"
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-5 mt-2">
      <div>
        <InputLabel label="Product" required />
        <ControlledSelectField
          name="productId"
          options={productOptions}
          placeholder="Select a tidal product"
        />
      </div>

      <div>
        <InputLabel label="General Area" required />
        <ControlledInputField
          className="bg-light"
          name="generalArea"
          placeholder="e.g. Bay of Bengal"
        />
      </div>

      <div>
        <InputLabel label="Location" required />
        <ControlledInputField
          className="bg-light"
          name="location"
          placeholder="e.g. Chattogram Port"
        />
      </div>

      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <InputLabel label="Latitude" required />
            <ControlledInputField
              className="bg-light"
              name="latitude"
              maxLength={24}
              autoComplete="off"
              placeholder="e.g. 22°14.50'N or 22 14.5"
              formatOnBlur={tidyLatitude}
            />
          </div>
          <div className="min-w-0">
            <InputLabel label="Longitude" required />
            <ControlledInputField
              className="bg-light"
              name="longitude"
              maxLength={24}
              autoComplete="off"
              placeholder="e.g. 091°48.20'E or 91 48.2"
              formatOnBlur={tidyLongitude}
            />
          </div>
        </div>
        <Paragraph className="mt-2 text-xs! text-secondary-foreground">
          No need to type ° or &apos; — enter 22 14.5 or 22.2417, and it&apos;s
          put into chart format (22°14.50&apos;N) when you move on.
        </Paragraph>
      </div>

      <div>
        <InputLabel label="Status" required />
        <ControlledSelectField
          name="status"
          options={STATUS_OPTIONS}
          placeholder="Select status"
        />
      </div>

      <ErrorMessage error={error} />

      <div className="flex flex-wrap items-center justify-end gap-4">
        <Button
          type="button"
          onClick={onCancel}
          className="text-secondary-foreground bg-transparent hover:bg-transparent border shadow-none cursor-pointer"
        >
          Cancel
        </Button>
        <SubmitButton
          isLoading={isPending}
          label={isEditMode ? "Update" : "Create"}
        />
      </div>
    </form>
  );
};

export default TidalStationForm;
