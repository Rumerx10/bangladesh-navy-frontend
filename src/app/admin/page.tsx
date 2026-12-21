import PaymentSummary from "@/src/components/admin/payments/PaymentSummary";
import { Metadata } from "next";
import Link from "next/link";
import {
  Package,
  Home,
  Info,
  Newspaper,
  GraduationCap,
  Phone,
  Users,
  ShoppingCart,
  CreditCard,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

interface QuickLink {
  title: string;
  desc: string;
  href: string;
  icon: LucideIcon;
}

const quickLinks: QuickLink[] = [
  {
    title: "Orders",
    desc: "Review customer orders and move them along.",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    title: "Payments",
    desc: "Trust Bank payments, sales totals and re-checks.",
    href: "/admin/payments",
    icon: CreditCard,
  },
  {
    title: "Product Management",
    desc: "Manage nautical charts, products and categories.",
    href: "/admin/products",
    icon: Package,
  },
  {
    title: "Home Content",
    desc: "Hero banners, notices and chief's biography.",
    href: "/admin/home/hero-management",
    icon: Home,
  },
  {
    title: "About Us",
    desc: "History, vision & mission, survey ships and gallery.",
    href: "/admin/about-us/history",
    icon: Info,
  },
  {
    title: "News & Events",
    desc: "Publish announcements and manage categories.",
    href: "/admin/news-events",
    icon: Newspaper,
  },
  {
    title: "Training & Courses",
    desc: "BN Hydrographic Institute courses and programs.",
    href: "/admin/training-courses",
    icon: GraduationCap,
  },
  {
    title: "Contact Management",
    desc: "Contact info, queries and hydrographic notes.",
    href: "/admin/contact-us",
    icon: Phone,
  },
  {
    title: "User Management",
    desc: "View and manage registered users.",
    href: "/admin/users",
    icon: Users,
  },
];

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Overview and quick access to all admin management areas.",
};

const AdminDashboardPage = () => {
  return (
    <div className="space-y-8 lg:space-y-10">
      <header className="backdrop-blur-xs bg-transparent rounded-xl border border-light-silver p-6 lg:p-8 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-pBlue lg:text-3xl">
          Welcome back
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-pretty text-secondary-gray lg:text-base">
          Manage products, content, news and users for the BNHOC platform —
          everything you need, in one place.
        </p>
      </header>

      <section aria-labelledby="sales-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="sales-heading"
              className="text-xl font-bold text-pBlue lg:text-2xl"
            >
              Sales &amp; Payments
            </h2>
            <p className="mt-1 text-sm text-secondary-gray lg:text-base">
              Totals for all orders so far.
            </p>
          </div>
          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View payments
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-6">
          <PaymentSummary />
        </div>
      </section>

      {/* Quick access */}
      <div>
        <h2 className="text-xl font-bold text-pBlue lg:text-2xl">
          Quick Access
        </h2>
        <p className="mt-1 text-sm text-secondary-gray lg:text-base">
          Jump straight into what you manage most.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {quickLinks.map(({ title, desc, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group relative flex flex-col gap-3 rounded-xl border border-light-silver bg-transparent backdrop-blur-xs p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-secondary-dark">{title}</h3>
                <p className="mt-1 text-sm text-secondary-gray">{desc}</p>
              </div>
              <ArrowRight className="absolute top-5 right-5 h-4 w-4 text-light-silver transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
