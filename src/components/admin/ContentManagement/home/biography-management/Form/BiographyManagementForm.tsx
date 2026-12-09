"use client";

import { FileText } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import Paragraph from "@/src/components/shared/Paragraph";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { ErrorType } from "@/src/components/shared/types/common";
import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import { BiographyManagementSchemaForm } from "../Schema/biographyManagementSchema";
import BiographyEntriesField from "./BiographyEntriesField";

interface BiographyManagementFormProps {
  error?: ErrorType | null;
  isEditMode?: boolean;
  isPending?: boolean;
  onCancel?: () => void;
  onSubmit: (data: BiographyManagementSchemaForm) => void;
}

const cancelClass =
  "text-secondary-foreground bg-transparent hover:bg-light-dark duration-300 border hover:shadow cursor-pointer";

const BiographyManagementForm = ({
  error,
  isEditMode = false,
  isPending = false,
  onCancel,
  onSubmit,
}: BiographyManagementFormProps) => {
  const { handleSubmit } = useFormContext<BiographyManagementSchemaForm>();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6">
      <div className="flex items-center justify-between gap-4 rounded-lg border border-light-silver bg-card px-8 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-primary/20 bg-primary/10">
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <div>
            <Paragraph className="font-medium text-pBlue xl:text-lg">
              Biographies
            </Paragraph>
            <Paragraph className="text-sm! text-secondary-foreground">
              Each biography is saved on its own. New ones need a profile image.
            </Paragraph>
          </div>
        </div>
        <Button type="button" onClick={onCancel} className={cancelClass}>
          Cancel
        </Button>
      </div>

      <BiographyEntriesField />

      {/* Error Message */}
      <ErrorMessage error={error} />

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-4">
        <Button type="button" onClick={onCancel} className={cancelClass}>
          Cancel
        </Button>

        <SubmitButton
          isLoading={isPending}
          label={isEditMode ? "Update Biographies" : "Create Biographies"}
        />
      </div>
    </form>
  );
};

export default BiographyManagementForm;
