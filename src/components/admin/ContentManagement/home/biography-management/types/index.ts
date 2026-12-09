export interface IBiographyManagement {
  id: string;
  nameEn: string;
  nameBn: string;
  designationEn: string;
  designationBn: string | null;
  messageEn: string;
  messageBn: string;
  imageUrl: string;
  /** Display order, from 1; unique among biographies. */
  position: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
}

/** Every query that shows biographies: this page's and the public site's. */
export const BIOGRAPHY_QUERY_KEYS = [["biography-management"], ["biography"]];

/** Display order: by position. */
export const byPosition = (
  a: Pick<IBiographyManagement, "position">,
  b: Pick<IBiographyManagement, "position">
) => a.position - b.position;
