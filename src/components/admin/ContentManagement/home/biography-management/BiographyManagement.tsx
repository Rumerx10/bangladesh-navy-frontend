"use client";

import { useMemo, useState } from "react";
import { useGet } from "@/src/hooks/useGet";
import { byPosition, IBiographyManagement } from "./types";
import BiographyPreview from "./BiographyPreview";
import BiographyPreviewSkeleton from "./Skeleton/BiographyPreviewSkeleton";
import CreateUpdateBiographyManagement from "./Form/CreateUpdateBiographyManagement";

// The list is paginated, 10 a page by default: ask for all of them at once,
// oldest first (`limit` only takes effect alongside `page`)
const ALL_BIOGRAPHIES = { page: 1, limit: 100, sortOrder: "asc" };

const BiographyManagement = () => {
  const [isEditMode, setIsEditMode] = useState(false);

  // Fetched once, then served from the cache: coming back to the tab or to
  // this page doesn't fetch it again. Saving or deleting invalidates it, and
  // that is the only thing that reloads it.
  const { data, isLoading } = useGet<IBiographyManagement[]>(
    "/biography",
    ["biography-management"],
    ALL_BIOGRAPHIES,
    { staleTime: Infinity, gcTime: Infinity }
  );

  // In the order they show on the site
  const biographies = useMemo(
    () => [...(data?.data ?? [])].sort(byPosition),
    [data]
  );

  if (isLoading) {
    return <BiographyPreviewSkeleton />;
  }

  if (biographies.length > 0 && !isEditMode) {
    return (
      <BiographyPreview
        biographies={biographies}
        onEdit={() => setIsEditMode(true)}
      />
    );
  }

  return (
    <CreateUpdateBiographyManagement
      initialValues={biographies}
      onSuccess={() => setIsEditMode(false)}
      onCancel={() => setIsEditMode(false)}
    />
  );
};

export default BiographyManagement;
