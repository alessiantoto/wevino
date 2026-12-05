import { permanentRedirect } from "next/navigation";

export default function LegacyAwardsPage() {
  permanentRedirect("/about");
}
