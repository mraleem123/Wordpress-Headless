import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ShopProvider } from "@/components/ShopProvider";
import { getNavigationMenu } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Wildfolk Sanctuary",
  description: "Thoughtful animal encounters in 400 acres of protected wilderness.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const menuItems = await getNavigationMenu();
  return (
    <html lang="en">
      <body>
        <ShopProvider>
          <Header menuItems={menuItems} />
          <main>{children}</main>
          <Footer />
        </ShopProvider>
      </body>
    </html>
  );
}
