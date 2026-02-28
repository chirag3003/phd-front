import { redirect } from "next/navigation";

// The scholar list is now part of the main dashboard page.
// This route redirects there for backwards compatibility.
export default function StudentListRedirect() {
  redirect("/dashboard");
}
