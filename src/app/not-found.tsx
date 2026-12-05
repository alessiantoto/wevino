import { redirect } from "next/navigation";

/**
 * Root Not-Found catch-all: redirects unmatched root requests to homepage.
 */
export default function RootNotFound() {
  redirect("/");
}
