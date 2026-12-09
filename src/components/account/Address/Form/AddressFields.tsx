import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import { cn } from "@/src/lib/utils";

type OptionalAddressField = "phone" | "label";

/** The address inputs, shared by the address book dialog, checkout and the
 *  admin's order form. Must render inside a FormProvider whose values include
 *  `addressFields`, less any named in `omit`: orders take the delivery phone
 *  from their mobile number, and an address kept only on an order needs no
 *  label. Turn `autoFill` off when the address is someone else's, so the
 *  browser doesn't offer the user's own. */
const AddressFields = ({
  fieldClassName = "bg-light",
  omit = [],
  autoFill = true,
}: {
  fieldClassName?: string;
  omit?: OptionalAddressField[];
  autoFill?: boolean;
}) => {
  const showPhone = !omit.includes("phone");
  const showLabel = !omit.includes("label");
  const autoComplete = (token: string) => (autoFill ? token : "off");

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className={cn(!showPhone && "sm:col-span-2")}>
        <InputLabel label="Full name" required />
        <ControlledInputField
          className={fieldClassName}
          name="fullName"
          placeholder="Name of the person receiving the order"
          autoComplete={autoComplete("name")}
          maxLength={150}
        />
      </div>
      {showPhone && (
        <div>
          <InputLabel label="Phone" required />
          <ControlledInputField
            className={fieldClassName}
            name="phone"
            type="tel"
            placeholder="+8801XXXXXXXXX"
            autoComplete={autoComplete("tel")}
            maxLength={20}
          />
        </div>
      )}
      <div className="sm:col-span-2">
        <InputLabel label="Address" required />
        <ControlledTextareaField
          className={fieldClassName}
          name="address"
          placeholder="House, road, area"
          maxLength={500}
        />
      </div>
      <div>
        <InputLabel label="City" required />
        <ControlledInputField
          className={fieldClassName}
          name="city"
          placeholder="e.g. Chattogram"
          autoComplete={autoComplete("address-level2")}
          maxLength={100}
        />
      </div>
      <div>
        <InputLabel label="Postcode" />
        <ControlledInputField
          className={fieldClassName}
          name="postcode"
          placeholder="e.g. 4100"
          autoComplete={autoComplete("postal-code")}
          maxLength={20}
        />
      </div>
      <div>
        <InputLabel label="Country" required />
        <ControlledInputField
          className={fieldClassName}
          name="country"
          autoComplete={autoComplete("country-name")}
          maxLength={100}
        />
      </div>
      {showLabel && (
        <div>
          <InputLabel label="Label" />
          <ControlledInputField
            className={fieldClassName}
            name="label"
            placeholder="e.g. Home, Office"
            maxLength={50}
          />
        </div>
      )}
    </div>
  );
};

export default AddressFields;
