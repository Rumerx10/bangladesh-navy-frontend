"use client";

import Image from "next/image";
import { Edit, UserRound } from "lucide-react";
import { IBiographyManagement } from "./types";
import { Button } from "@/src/components/ui/button";
import Paragraph from "@/src/components/shared/Paragraph";

interface BiographyPreviewProps {
  /** In display order, by position. */
  biographies: IBiographyManagement[];
  onEdit: () => void;
}

const BiographyPreview = ({ biographies, onEdit }: BiographyPreviewProps) => {
  return (
    <div className="bg-transparent backdrop-blur-md rounded-2xl shadow-sm border border-border overflow-hidden">
      <div className="relative bg-linear-to-r from-primary/5 via-primary/10 to-transparent px-8 py-6 border-b border-border">
        <div>
          <Paragraph className="font-semibold text-lg! text-pBlue">
            Biography Preview
          </Paragraph>
          <Paragraph className="text-sm! text-secondary-foreground">
            {biographies.length}{" "}
            {biographies.length === 1 ? "biography" : "biographies"}
          </Paragraph>
        </div>

        <Button
          onClick={onEdit}
          className="absolute -bottom-5 right-8 flex items-center gap-2 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 px-5 py-5 rounded-xl transition-all hover:scale-105"
        >
          <Edit className="w-4 h-4" />
          Edit Biographies
        </Button>
      </div>

      <div className="p-8 pt-10 space-y-3">
        {biographies.map((biography, index) => (
          <div
            key={biography.id ?? index}
            className="flex items-center gap-4 bg-light rounded-xl p-4 border border-border"
          >
            <span
              title="Position"
              className="w-6 shrink-0 font-mono text-xs text-secondary-foreground tabular-nums"
            >
              {String(biography.position ?? index + 1).padStart(2, "0")}
            </span>
            <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-border bg-card">
              {biography.imageUrl ? (
                <Image
                  src={biography.imageUrl}
                  alt={biography.nameEn}
                  fill
                  className="object-cover"
                />
              ) : (
                <UserRound
                  aria-label="No image uploaded"
                  className="absolute inset-0 m-auto w-6 h-6 text-muted-foreground"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Paragraph className="text-sm! font-medium text-secondary-dark truncate">
                {biography.nameEn || "—"}
              </Paragraph>
              <Paragraph className="text-xs! text-secondary-foreground truncate">
                {biography.designationEn || "—"}
              </Paragraph>
            </div>
            <span
              className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
                biography.status === "ACTIVE"
                  ? "bg-green-100 text-green-700"
                  : "bg-light-silver text-secondary-foreground"
              }`}
            >
              {biography.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BiographyPreview;
