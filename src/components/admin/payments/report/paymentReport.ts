import { axiosInstance } from "@/src/helpers/axios/axiosInstance";
import {
  ATTEMPT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "../paymentDisplay";
import { IPaymentFilters, ITransaction, PAYMENT_ENDPOINTS } from "../types";

const get = async <T>(endpoint: string, params: Record<string, string>) => {
  const response = await axiosInstance.get(endpoint, {
    // the API rejects a filter sent empty
    params: Object.fromEntries(
      Object.entries(params).filter(([, value]) => value)
    ),
  });
  return response.data as T;
};

/** Every payment the filters match: the API pages only when asked to. */
export const fetchTransactions = (filters: IPaymentFilters) =>
  get<ITransaction[]>(PAYMENT_ENDPOINTS.list, {
    ...filters,
    sortOrder: "desc",
  });

/** The API filters by days in Bangladesh, so a report shows times there too,
 *  wherever it is downloaded. */
const TIME_ZONE = "Asia/Dhaka";

export const formatReportDate = (date: string | Date, withTime = false) =>
  new Date(date)
    .toLocaleString("en-GB", {
      timeZone: TIME_ZONE,
      day: "numeric",
      month: "short",
      year: "numeric",
      ...(withTime && { hour: "numeric", minute: "2-digit", hour12: true }),
    })
    // some browsers put a narrow space before am/pm that PDF fonts lack
    .replace(/\u202f/g, " ");

const formatDay = (day: string) => formatReportDate(`${day}T00:00:00+06:00`);

export const periodLabel = ({ dateFrom, dateTo }: IPaymentFilters) => {
  if (dateFrom && dateTo) {
    return dateFrom === dateTo
      ? formatDay(dateFrom)
      : `${formatDay(dateFrom)} to ${formatDay(dateTo)}`;
  }
  if (dateFrom) return `${formatDay(dateFrom)} onwards`;
  if (dateTo) return `Up to ${formatDay(dateTo)}`;
  return "All dates";
};

/** The filters besides the dates, in words. */
export const filterLabels = ({
  status,
  cardBrand,
  search,
}: IPaymentFilters) => [
  ...(status ? [`Status: ${ATTEMPT_STATUS_LABELS[status]}`] : []),
  ...(cardBrand
    ? [`Method: ${PAYMENT_METHOD_LABELS[cardBrand] ?? cardBrand}`]
    : []),
  ...(search ? [`Search: ${search}`] : []),
];

/** transaction-report-2026-12-21.pdf, or with the dates it covers. */
export const reportFileName = (
  { dateFrom, dateTo }: IPaymentFilters,
  extension: string
) => {
  // en-CA writes a date as YYYY-MM-DD
  const today = new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  const dates = dateFrom
    ? `${dateFrom}-to-${dateTo || today}`
    : dateTo || today;
  return `transaction-report-${dates}.${extension}`;
};
