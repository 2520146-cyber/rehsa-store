import { redirect } from "next/navigation";

export default async function NewPage() {
  redirect("/shop?sort=newest");
}
