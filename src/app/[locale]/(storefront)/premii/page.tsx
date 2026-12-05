import { permanentRedirect } from "next/navigation";

export default function LegacyPremiiPage() {
  permanentRedirect("/about");
}
