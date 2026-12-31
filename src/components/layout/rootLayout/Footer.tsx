"use client";
import Link from "next/link";
import Image from "next/image";
import logo from "@/public/logo.png";
import { useGet } from "@/src/hooks/useGet";
import { FaYoutube } from "react-icons/fa6";
import { GrFacebookOption } from "react-icons/gr";
import { Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/src/config/siteConfig";
import { IImportantLink } from "@/src/components/admin/ContentManagement/home/important-links/types";
import Container from "@/src/components/shared/Container";
import { cn } from "@/src/lib/utils";

const productLinks = [
  { label: "Paper Charts", href: "/product-service/paper-charts" },
  {
    label: "Electronic Charts",
    href: "/product-service/electronic-navigational-charts",
  },
  { label: "Tide Tables", href: "/product-service/tide-tables" },
  {
    label: "Notices to Mariners",
    href: "/important-notice/notices",
  },
  { label: "Publications", href: "/important-notice/publications" },
  { label: "Track an Order", href: "/track-order" },
];

const aboutLinks = [
  { label: "History", href: "/about/history" },
  { label: "Vision & Mission", href: "/about/vision-mission" },
  { label: "Organogram", href: "/about/organogram" },
  { label: "Survey Ships", href: "/about/survey-ships" },
  { label: "Gallery", href: "/about/gallery" },
];

const serviceLinks = [
  { label: "BN Hydrographic Institute", href: "/training-courses" },
  { label: "Courses", href: "/training-courses/courses" },
];

const contactPageLinks = [
  { label: "Contact Information", href: "/contact-us/information" },
];

/** Past this many important links, the list splits into two columns. */
const MAX_SINGLE_COLUMN_LINKS = 5;

const Footer = () => {
  const { data } = useGet<IImportantLink[]>("/important-links/list", [
    "important-links-list",
  ]);

  const importantLinks = (Array.isArray(data?.data) ? data.data : []).filter(
    (link) => link.status === "ACTIVE"
  );

  return (
    <footer className="bg-(image:--nav-gradient) text-nav-ink-muted pt-12 lg:pt-16">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8 lg:gap-10 [&>*]:min-w-0 wrap-anywhere">
          {/* Logo & Info */}
          <div className="col-span-2 lg:col-span-1">
            <Link
              href="/"
              aria-label={siteConfig.name}
              className="flex gap-2.5 items-center mb-4"
            >
              <Image
                src={logo}
                alt={siteConfig.name}
                width={100}
                height={100}
                className="w-11 h-11"
              />
              <div>
                <h2 className="text-xs font-semibold text-nav-ink leading-tight">
                  {siteConfig.name}
                </h2>
                <p className="text-xs font-semibold text-nav-ink leading-tight">
                  {siteConfig.description}
                </p>
              </div>
            </Link>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5 text-nav-ink-muted">
                <MapPin
                  size={16}
                  className="mt-0.5 shrink-0 text-nav-ink-muted"
                />
                <div>
                  <p>BNHOC, Chittagong</p>
                  <p>Bangladesh</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-nav-ink-muted">
                <Phone size={16} className="shrink-0 text-nav-ink-muted" />
                <span>{siteConfig.phone1}</span>
              </div>
              <div className="flex items-center gap-2.5 text-nav-ink-muted">
                <Mail size={16} className="shrink-0 text-nav-ink-muted" />
                <Link
                  href={`mailto:${siteConfig.email}`}
                  className="hover:text-nav-ink transition-colors"
                >
                  {siteConfig.email}
                </Link>
              </div>
            </div>
          </div>

          {/* Nautical Products */}
          <div>
            <h4 className="text-sm font-semibold text-nav-ink mb-4 lg:mb-5">
              Nautical Products
            </h4>
            <ul className="space-y-2.5">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-nav-ink-muted hover:text-nav-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About Us */}
          <div>
            <h4 className="text-sm font-semibold text-nav-ink mb-4 lg:mb-5">
              About Us
            </h4>
            <ul className="space-y-2.5">
              {aboutLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-nav-ink-muted hover:text-nav-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Skill Development */}
          <div>
            <h4 className="text-sm font-semibold text-nav-ink mb-4 lg:mb-5">
              Training and Courses
            </h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-nav-ink-muted hover:text-nav-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-nav-ink mb-4 lg:mb-5">
              Important Links
            </h4>
            {/* Reads down the first column, then the second */}
            <ul
              className={cn(
                importantLinks.length > MAX_SINGLE_COLUMN_LINKS
                  ? "grid grid-flow-col justify-start gap-x-6 gap-y-2.5"
                  : "space-y-2.5"
              )}
              style={
                importantLinks.length > MAX_SINGLE_COLUMN_LINKS
                  ? {
                      gridTemplateRows: `repeat(${Math.ceil(importantLinks.length / 2)}, auto)`,
                    }
                  : undefined
              }
            >
              {importantLinks.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-nav-ink-muted hover:text-nav-ink transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div>
            <h4 className="text-sm font-semibold text-nav-ink mb-4 lg:mb-5">
              Contact Us
            </h4>
            <ul className="space-y-2.5">
              {contactPageLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-nav-ink-muted hover:text-nav-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Follow Us */}
            <h4 className="text-sm font-semibold text-nav-ink mt-6 mb-3">
              Follow Us
            </h4>
            <div className="flex gap-2.5">
              <Link
                href="https://www.facebook.com/share/1EgqJvDoyi/?mibextid=wwXIfr"
                target="_blank"
                className="w-9 h-9 rounded-full bg-nav-wash hover:bg-nav-wash-strong flex items-center justify-center transition-colors"
                aria-label="Facebook"
              >
                <GrFacebookOption size={16} className="text-nav-ink" />
              </Link>
              <Link
                href="https://youtube.com/@bangladesh.navy.official?si=qq6rqcDhLMo_CKZv"
                target="_blank"
                className="w-9 h-9 rounded-full bg-nav-wash hover:bg-nav-wash-strong flex items-center justify-center transition-colors"
                aria-label="YouTube"
              >
                <FaYoutube size={16} className="text-nav-ink" />
              </Link>
            </div>
          </div>
        </div>
      </Container>

      {/* Copyright Bar */}
      <div className="border-t border-nav-hairline mt-10">
        <Container className="flex flex-col sm:flex-row items-center justify-center py-5 gap-3">
          <span className="text-xs text-nav-ink-muted">
            © {new Date().getFullYear()} Bangladesh Navy. All rights reserved.
          </span>
        </Container>
      </div>
    </footer>
  );
};

export default Footer;
