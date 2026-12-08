import { Metadata } from "next";
import BiographyManagement from "@/src/components/admin/ContentManagement/home/biography-management/BiographyManagement";

export const metadata: Metadata = {
  title: "Biographies",
  description: "Manage the biographies shown on the site.",
};

const page = () => {
  return <BiographyManagement />;
};

export default page;
