import * as Yup from "yup";

/** A Bangladesh mobile number: 01, an operator digit (3–9) and eight more
 *  digits, optionally after the 88 or +88 country code. */
const BD_MOBILE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/;

/** People type spaces and dashes into phone numbers; the API needs neither. */
export const compactPhone = (value: string) => value.replace(/[\s-]/g, "");

/** Whether two numbers reach the same phone, with or without the 88 or +88
 *  country code. */
export const isSamePhone = (a: string, b: string) => {
  const local = (value: string) =>
    compactPhone(value).replace(/^\+?88(?=01)/, "");
  return local(a) === local(b);
};

export const isBangladeshMobile = (value: string | null | undefined) =>
  !!value && BD_MOBILE_PATTERN.test(compactPhone(value));

/** The mobile number an order is placed with. The API asks for one on every
 *  order: it is the only contact a guest gives, and it tracks the order
 *  without an account. */
export const orderPhoneField = Yup.string()
  .trim()
  .required("Mobile number is required")
  .test(
    "bd-mobile",
    "Enter a Bangladesh mobile number, e.g. 01712345678",
    (value) => !value || isBangladeshMobile(value)
  );
