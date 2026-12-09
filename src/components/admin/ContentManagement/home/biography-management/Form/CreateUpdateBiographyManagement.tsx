"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { yupResolver } from "@hookform/resolvers/yup";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { usePost } from "@/src/hooks/usePost";
import { usePatch } from "@/src/hooks/usePatch";
import { getChangedFields } from "@/src/utils/getChangedFields";
import { IGenericErrorResponse } from "@/src/components/shared/types/common";
import { BIOGRAPHY_QUERY_KEYS, IBiographyManagement } from "../types";
import BiographyManagementForm from "./BiographyManagementForm";
import { newBiography } from "./BiographyEntriesField";
import { orderPositionMoves, PositionMove } from "./positionMoves";
import {
  BiographyEntryForm,
  BiographyManagementSchemaForm,
  biographyManagementSchema,
} from "../Schema/biographyManagementSchema";

interface CreateUpdateBiographyManagementProps {
  /** The biographies saved so far. */
  initialValues?: IBiographyManagement[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

const toFormEntry = (biography: IBiographyManagement): BiographyEntryForm => ({
  id: biography.id,
  nameEn: biography.nameEn || "",
  nameBn: biography.nameBn || "",
  designationEn: biography.designationEn || "",
  designationBn: biography.designationBn || "",
  messageEn: biography.messageEn || "",
  messageBn: biography.messageBn || "",
  image: biography.imageUrl || undefined,
  position: biography.position,
  status: biography.status || "ACTIVE",
});

/** One biography as the API's multipart body. Empty fields are left out: an
 *  empty string can fail its length checks where a missing field passes. */
const toFormData = (fields: Partial<BiographyEntryForm>) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (key === "id") return;
    if (value instanceof File) formData.append(key, value);
    else if (typeof value === "number") formData.append(key, String(value));
    else if (key !== "image" && typeof value === "string" && value) {
      formData.append(key, value);
    }
  });
  return formData;
};

const CreateUpdateBiographyManagement = ({
  initialValues = [],
  onSuccess,
  onCancel,
}: CreateUpdateBiographyManagementProps) => {
  const isEditMode = initialValues.length > 0;
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<IGenericErrorResponse | null>(null);

  const methods = useForm<BiographyManagementSchemaForm>({
    resolver: yupResolver(
      biographyManagementSchema
    ) as Resolver<BiographyManagementSchemaForm>,
    defaultValues: {
      biographies: isEditMode
        ? initialValues.map(toFormEntry)
        : [newBiography(1)],
    },
  });

  const { mutateAsync: createBiography } = usePost<{
    data?: { id?: string };
  }>("/biography");
  const { mutateAsync: updateBiography } = usePatch();

  const handleCancel = () => {
    setError(null);
    methods.reset();
    onCancel?.();
  };

  // The API takes one biography per request, so each is saved in turn: saved
  // ones sent only what changed, untouched ones skipped, new ones created.
  // It also keeps positions unique, so new positions go in an order that
  // never puts two biographies on one, and new biographies come last, once
  // the positions they take are free.
  const onSubmit = async ({ biographies }: BiographyManagementSchemaForm) => {
    setIsSaving(true);
    setError(null);
    const saved = new Map(
      initialValues.map((biography) => [biography.id, toFormEntry(biography)])
    );
    const update = (id: string, fields: Partial<BiographyEntryForm>) =>
      updateBiography({ url: `/biography/${id}`, data: toFormData(fields) });
    try {
      const moves: PositionMove[] = [];
      for (const biography of biographies) {
        if (!biography.id) continue;
        const before = saved.get(biography.id);
        const { position, ...changes } = getChangedFields(biography, before);
        if (Object.keys(changes).length > 0) {
          await update(biography.id, changes);
        }
        if (before && position !== undefined) {
          moves.push({ id: biography.id, from: before.position, to: position });
        }
      }

      const spare =
        Math.max(
          0,
          ...initialValues.map((biography) => biography.position),
          ...biographies.map((biography) => biography.position)
        ) + 1;
      for (const { id, position } of orderPositionMoves(moves, spare)) {
        await update(id, { position });
      }

      for (const [index, biography] of biographies.entries()) {
        if (biography.id) continue;
        const created = await createBiography({
          data: toFormData(biography),
        });
        // Keep the new id in the form: if a later one fails, saving again
        // updates this one instead of creating it twice
        const id = created?.data?.id;
        if (id) methods.setValue(`biographies.${index}.id`, id);
      }
      // Wait for the fresh list, so the preview doesn't flash the old one
      await Promise.all(
        BIOGRAPHY_QUERY_KEYS.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey })
        )
      );
      toast.success("Biographies saved");
      onSuccess?.();
    } catch (saveError) {
      setError(saveError as IGenericErrorResponse);
      // Whatever did save before the failure shows up on the site
      BIOGRAPHY_QUERY_KEYS.forEach((queryKey) =>
        queryClient.invalidateQueries({ queryKey })
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormProvider {...methods}>
      <BiographyManagementForm
        isEditMode={isEditMode}
        onSubmit={onSubmit}
        isPending={isSaving}
        onCancel={handleCancel}
        error={error}
      />
    </FormProvider>
  );
};

export default CreateUpdateBiographyManagement;
