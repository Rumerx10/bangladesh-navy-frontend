import { Metadata } from "next";
import VisionMission from "@/src/components/about/VisionMission";

export const metadata: Metadata = {
  title:
    "Vision & Mission | Bangladesh Navy Hydrographic & Oceanographic Center",
  description: "Our guiding principles and strategic direction.",
};

const VisionMissionPage = () => <VisionMission />;

export default VisionMissionPage;
