import { redirect } from "next/navigation";

export default async function BestPage() {
  redirect("/shop?sort=bestseller");
}
