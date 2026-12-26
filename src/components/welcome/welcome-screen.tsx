import { listPublicCategories } from "@/modules/catalog/public";
import { WelcomePage } from "./welcome-page";

export async function WelcomeScreen() {
  // A missing catalog connection must not block phone entry or the skip link.
  const categories = await listPublicCategories().catch(() => []);
  return <WelcomePage categories={categories.map(({ name, slug }) => ({ name, slug }))} />;
}
