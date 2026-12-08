"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Plus, Trash2, UserRound } from "lucide-react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { useDelete } from "@/src/hooks/useDelete";
import { Button } from "@/src/components/ui/button";
import { Switch } from "@/src/components/ui/switch";
import InputLabel from "@/src/components/shared/InputLabel";
import Paragraph from "@/src/components/shared/Paragraph";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import TextEditor from "@/src/components/shared/text-editor/TextEditor";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import { FileUploadController } from "@/src/components/shared/FromController/FileUploadController";
import { BIOGRAPHY_QUERY_KEYS } from "../types";
import {
  BiographyEntryForm,
  BiographyManagementSchemaForm,
} from "../Schema/biographyManagementSchema";

/** A blank biography, placed at `position`. */
export const newBiography = (position: number): BiographyEntryForm => ({
  nameEn: "",
  nameBn: "",
  designationEn: "",
  designationBn: "",
  messageEn: "",
  messageBn: "",
  image: undefined,
  position,
  status: "ACTIVE",
});

/** One card per biography. New cards are created when the form is saved;
 *  removing a saved one deletes it straight away, after a confirmation. */
const BiographyEntriesField = () => {
  const {
    control,
    watch,
    setValue,
    getValues,
    trigger,
    formState: { errors },
  } = useFormContext<BiographyManagementSchemaForm>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "biographies",
  });

  // The card waiting on the delete confirmation
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const { mutate: deleteBiography, isPending: isDeleting } = useDelete(
    undefined,
    BIOGRAPHY_QUERY_KEYS
  );

  // A new card only once the existing ones are complete; otherwise show
  // what's missing and focus the first gap. It goes after the last one.
  const handleAdd = async () => {
    const isValid = await trigger("biographies", { shouldFocus: true });
    if (!isValid) return;
    const last = Math.max(
      0,
      ...getValues("biographies").map((entry) => Number(entry?.position) || 0)
    );
    append(newBiography(last + 1));
  };

  // A clash shows on every biography in it: changing any position checks
  // them all again, so fixing one clears the others.
  const positions = (watch("biographies") ?? [])
    .map((entry) => entry?.position)
    .join();
  const hasPositionError =
    Array.isArray(errors.biographies) &&
    errors.biographies.some((entry) => entry?.position);
  useEffect(() => {
    if (!hasPositionError) return;
    void trigger(
      fields.map((_, index) => `biographies.${index}.position` as const)
    );
  }, [positions, hasPositionError, fields, trigger]);

  // An unsaved card just goes; a saved one asks first
  const handleRemove = (index: number) => {
    if (getValues(`biographies.${index}.id`)) setPendingDelete(index);
    else remove(index);
  };

  const confirmDelete = () => {
    if (pendingDelete === null) return;
    const index = pendingDelete;
    const id = getValues(`biographies.${index}.id`);
    setPendingDelete(null);
    if (!id) return;
    deleteBiography(
      { url: `/biography/${id}` },
      {
        onSuccess: () => {
          remove(index);
          toast.success("Biography deleted");
        },
      }
    );
  };

  // The array-level message lives on the array itself, separate from the
  // per-card field errors.
  const listError = Array.isArray(errors.biographies)
    ? undefined
    : errors.biographies?.message;

  const pendingName =
    pendingDelete === null
      ? ""
      : watch(`biographies.${pendingDelete}.nameEn`) || "this biography";

  return (
    <div className="space-y-6">
      {fields.map((field, index) => {
        const name = watch(`biographies.${index}.nameEn`);
        const isSaved = Boolean(watch(`biographies.${index}.id`));
        return (
          <div
            key={field.id}
            className="rounded-lg border border-light-silver bg-card p-8"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary/10">
                  <UserRound className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <Paragraph className="font-medium text-pBlue xl:text-lg">
                    Biography {index + 1}
                    {!isSaved && (
                      <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 align-middle text-xs font-medium text-primary">
                        New
                      </span>
                    )}
                  </Paragraph>
                  {name && (
                    <Paragraph className="truncate text-sm! text-secondary-foreground">
                      {name}
                    </Paragraph>
                  )}
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleRemove(index)}
                disabled={isDeleting || (!isSaved && fields.length === 1)}
                aria-label={`Remove biography ${index + 1}`}
                className="h-9 w-9 shrink-0 cursor-pointer bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-6 flex flex-col gap-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <InputLabel label="Name (English)" required />
                  <ControlledInputField
                    name={`biographies.${index}.nameEn`}
                    placeholder="Enter name in English"
                    className="bg-light shadow-none"
                  />
                </div>
                <div>
                  <InputLabel label="Designation (English)" required />
                  <ControlledInputField
                    name={`biographies.${index}.designationEn`}
                    placeholder="Enter designation in English"
                    className="bg-light shadow-none"
                  />
                </div>
              </div>

              <div>
                <InputLabel label="Message (English)" required />
                <TextEditor
                  value={watch(`biographies.${index}.messageEn`)}
                  onChange={(value) =>
                    setValue(`biographies.${index}.messageEn`, value, {
                      shouldValidate: true,
                    })
                  }
                  error={errors.biographies?.[index]?.messageEn}
                />
              </div>

              {/* Bangla fields (nameBn, designationBn, messageBn) stay
                  hidden for now, as before */}

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <InputLabel label="Profile Image" required={!isSaved} />
                  <FileUploadController
                    name={`biographies.${index}.image`}
                    label="Upload profile image"
                    accept={["image/jpeg", "image/png", "image/webp"]}
                  />
                </div>
                <div className="flex flex-col gap-6">
                  <div>
                    <InputLabel label="Position" required />
                    <ControlledInputField
                      name={`biographies.${index}.position`}
                      type="number"
                      min="1"
                      placeholder="e.g. 1"
                      className="bg-light shadow-none"
                    />
                    <p className="mt-1.5 pl-1 text-xs text-secondary-foreground">
                      On the Leadership Message page 1 stands in the centre, 2
                      on its left and 3 on its right.
                    </p>
                  </div>
                  <div>
                    <InputLabel label="Status" />
                    <Controller
                      control={control}
                      name={`biographies.${index}.status`}
                      render={({ field }) => {
                        const isActive = field.value === "ACTIVE";
                        const id = `${field.name}-switch`;
                        return (
                          <div className="flex h-11 items-center gap-3 rounded-md border border-light-silver bg-light px-3">
                            <Switch
                              id={id}
                              ref={field.ref}
                              checked={isActive}
                              onCheckedChange={(checked) =>
                                field.onChange(checked ? "ACTIVE" : "INACTIVE")
                              }
                              onBlur={field.onBlur}
                              className="cursor-pointer"
                            />
                            <label
                              htmlFor={id}
                              className="flex cursor-pointer flex-col text-sm leading-tight"
                            >
                              <span className="font-medium text-secondary-dark">
                                {isActive ? "Active" : "Inactive"}
                              </span>
                              <span className="text-xs text-secondary-foreground">
                                {isActive
                                  ? "Shown on the site"
                                  : "Hidden from the site"}
                              </span>
                            </label>
                          </div>
                        );
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {listError && (
        <p className="pl-1 text-xs text-rose-500">{String(listError)}</p>
      )}

      <Button
        type="button"
        onClick={handleAdd}
        className="h-11 w-full cursor-pointer border border-dashed border-primary/40 bg-primary/5 text-primary shadow-none hover:bg-primary/10"
      >
        <Plus className="h-4 w-4" />
        Add Biography
      </Button>

      <DeleteConfirmDialog
        isOpen={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete this biography?"
        description={`${pendingName} will be removed from the site straight away. This cannot be undone.`}
      />
    </div>
  );
};

export default BiographyEntriesField;
