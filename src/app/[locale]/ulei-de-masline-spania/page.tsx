import { permanentRedirect } from "next/navigation";

export default function LegacyUleiPage() {
  permanentRedirect("/shop");
}
