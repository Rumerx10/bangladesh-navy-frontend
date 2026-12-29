import { ErrorType } from "@/src/components/shared/types/common";
import { FieldError } from "react-hook-form";

const ErrorMessage = ({ error }: { error?: ErrorType | FieldError }) => {
  if (!error) return null;

  const getErrorMessage = (
    err: Exclude<ErrorType | FieldError, null | undefined>
  ): string => {
    if ("errors" in err && Array.isArray(err.errors) && err.errors.length > 0) {
      return String(err.errors[0]);
    }

    if (
      "errorMessages" in err &&
      Array.isArray(err.errorMessages) &&
      err.errorMessages.length > 0
    ) {
      return err.errorMessages[0]?.message || "Something went wrong!";
    }

    if (typeof err.message === "string" && err.message.trim()) {
      return err.message;
    }

    return "Something went wrong!";
  };

  return (
    // wrap-anywhere: a message with a long unbroken word (an id, a link)
    // breaks instead of widening a dialog or grid it sits in
    <div className="rounded-sm bg-rose-200 px-3 py-2 text-center text-sm wrap-anywhere text-rose-600 capitalize">
      {getErrorMessage(error)}
    </div>
  );
};
export default ErrorMessage;
