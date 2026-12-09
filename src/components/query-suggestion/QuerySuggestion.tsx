import { Mail, Phone } from "lucide-react";
import PageHero from "@/src/components/shared/PageHero";
import QueryForm from "./QueryForm";

const QuerySuggestion = () => {
  return (
    // No background of its own: the site backdrop shows through, as on the
    // home page
    <>
      <PageHero
        title="Submit a Query or Suggestion"
        parents={[{ label: "Contact Us", href: "/contact-us" }]}
        breadcrumbLabel="Query & Suggestion"
        description="We welcome your queries and suggestions to improve our hydrographic services and resources. Share details and our team will respond promptly."
        features={[
          { icon: <Phone />, label: "Expert Assistance" },
          { icon: <Mail />, label: "Global Support" },
        ]}
      />
      <section className="pb-16 lg:pb-24">
        <div className="container px-4 sm:px-0 py-8 lg:py-20">
          <QueryForm />
        </div>
      </section>
    </>
  );
};

export default QuerySuggestion;
