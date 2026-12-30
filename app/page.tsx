import { redirect } from "next/navigation";

// Temporary: this becomes the sign-in page in step 11f
export default function Home() {
  redirect("/dashboard");
}
