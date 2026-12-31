"use client";

import { useGet } from "@/src/hooks/useGet";
import { Mail, Phone } from "lucide-react";
import { MdLocationPin } from "react-icons/md";
import SectionTitle from "../SectionTitle";
import { IContactInfo } from "./types";
import { siteConfig } from "@/src/config/siteConfig";

const DirectApproach = () => {
  const { data, isLoading } = useGet<IContactInfo>("/contact-info", [
    "contact-info",
  ]);

  const contactInfo = data?.data;
  const hasPhones =
    Array.isArray(contactInfo?.phones) && contactInfo.phones.length > 0;
  const hasEmails =
    Array.isArray(contactInfo?.emails) && contactInfo.emails.length > 0;

  const phoneNumbers = hasPhones ? contactInfo.phones : [];
  const emailAddresses = hasEmails ? contactInfo.emails : [];
  // The API stores the office address under `office_hour`.
  const officeAddress = contactInfo?.office_hour || "";

  return (
    <div>
      <SectionTitle
        title="Contact"
        desc="Reach us directly through any of the channels below, or find us on the map."
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {/* Phone */}
        <div className="min-w-0 rounded-2xl border border-light-silver bg-transparent backdrop-blur-xs p-6 h-full">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mb-4">
            <Phone className="w-5 h-5 text-liteBlue" />
          </div>
          <p className="text-2xs uppercase tracking-wider text-muted-foreground font-bold mb-2">
            Phone Numbers
          </p>
          {isLoading ? (
            <div className="h-5 w-32 bg-light-silver rounded animate-pulse" />
          ) : (
            <div className="flex flex-col gap-1">
              {phoneNumbers.length > 0 ? (
                phoneNumbers.map((phone: string, index: number) => (
                  <a
                    key={index}
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="text-pBlue font-semibold hover:text-liteBlue transition-colors wrap-anywhere"
                  >
                    {phone}
                  </a>
                ))
              ) : (
                <p className="text-secondary-foreground">+8801769722446</p>
              )}
            </div>
          )}
        </div>

        {/* Email */}
        <div className="min-w-0 rounded-2xl border border-light-silver bg-transparent backdrop-blur-xs p-6 h-full">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mb-4">
            <Mail className="w-5 h-5 text-liteBlue" />
          </div>
          <p className="text-2xs uppercase tracking-wider text-muted-foreground font-bold mb-2">
            Email Addresses
          </p>
          {isLoading ? (
            <div className="h-5 w-40 bg-light-silver rounded animate-pulse" />
          ) : (
            <div className="flex flex-col gap-1">
              {emailAddresses.length > 0 ? (
                emailAddresses.map((email: string, index: number) => (
                  <a
                    key={index}
                    href={`mailto:${email}`}
                    className="text-pBlue font-semibold hover:text-liteBlue transition-colors break-all"
                  >
                    {email}
                  </a>
                ))
              ) : (
                <p className="text-secondary-foreground">bnhoc@navy.mil.bd</p>
              )}
            </div>
          )}
        </div>

        {/* Office Address */}
        <div className="min-w-0 rounded-2xl border border-light-silver bg-transparent backdrop-blur-xs p-6 h-full">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mb-4">
            <MdLocationPin className="w-5 h-5 text-liteBlue" />
          </div>
          <p className="text-2xs uppercase tracking-wider text-muted-foreground font-bold mb-2">
            Office Address
          </p>
          {isLoading ? (
            <div className="h-5 w-44 bg-light-silver rounded animate-pulse" />
          ) : (
            <p className="text-pBlue font-semibold wrap-anywhere">
              {officeAddress || siteConfig.address}
            </p>
          )}
        </div>
      </div>

      {/* Map: BNS Issa Khan, Chattogram */}
      <div className="mt-8 border border-border">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d17517.280019946455!2d91.77548593221356!3d22.281907961536067!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30acdefdb5c91905%3A0x5e47aeb896fb1585!2sBNS%20ISSA%20KHAN!5e1!3m2!1sen!2sbd!4v1796712351615!5m2!1sen!2sbd"
          width="100%"
          height="450"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          title="Map of BNS Issa Khan, Chattogram"
          className="block w-full"
        ></iframe>
      </div>
    </div>
  );
};

export default DirectApproach;
