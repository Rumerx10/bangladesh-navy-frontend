import { cn } from "@/src/lib/utils";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { ReactNode } from "react";
import { Button } from "../ui/button";

interface ISubmitButtonProps {
  isLoading?: boolean;
  disabled?: boolean;
  label: string;
  className?: string;
  /** Shown before the label in place of the default icon. */
  icon?: ReactNode;
}

const SubmitButton = ({
  isLoading = false,
  disabled = false,
  label = "Submit",
  className = "",
  icon,
}: ISubmitButtonProps) => {
  return (
    <Button
      type="submit"
      disabled={isLoading || disabled}
      className={cn(
        `
        flex items-center h-11 gap-2 text-white  cursor-pointer
        ${
          isLoading || disabled
            ? "bg-primary/70 cursor-not-allowed"
            : "bg-primary hover:bg-primary"
        }
        
      `,
        className
      )}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {icon ? (
        !isLoading && icon
      ) : (
        <Image
          src="/icons/reports-white.svg"
          alt="add new"
          width={36}
          height={36}
          className="w-4"
        />
      )}
      {label}
    </Button>
  );
};

export default SubmitButton;
