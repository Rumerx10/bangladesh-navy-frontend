import { permanentRedirect } from "next/navigation";

// The Chief Hydrographer's message is now one of the leadership messages;
// old links open it there.
const ChiefHydrographerMessagePage = () => {
  permanentRedirect("/about/leadership-message?leader=chief-hydrographer");
};

export default ChiefHydrographerMessagePage;
