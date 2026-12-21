import { type LucideIcon } from "lucide-react";
import { ReactNode } from "react";

const CheckoutPanel = ({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) => (
  <section className="rounded-xl border border-border bg-card p-4 sm:p-6">
    <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-foreground sm:mb-5">
      <Icon size={18} className="text-primary" />
      {title}
    </h2>
    {children}
  </section>
);

export default CheckoutPanel;
