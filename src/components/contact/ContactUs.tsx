import { Mail, Phone } from "lucide-react";
import PageHero from "@/src/components/shared/PageHero";
import DirectApproach from "./DirectApproach";

const ContactUs = () => {
  return (
    // No background of its own: the site backdrop shows through, as on the
    // home page
    <>
      <PageHero
        title="Get in Touch with"
        highlight="Our Experts"
        breadcrumbLabel="Contact Us"
        description="We are dedicated to providing precise hydrographic information and maritime support. Our team is ready to assist with your inquiries, feedback, and service requests."
        features={[
          { icon: <Phone />, label: "Expert Assistance" },
          { icon: <Mail />, label: "Global Support" },
        ]}
      />
      <section className="pb-16 lg:pb-24">
        <div className="container px-4 sm:px-0 py-8 lg:py-20">
          <DirectApproach />
        </div>
      </section>
    </>
  );
};

export default ContactUs;
