import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Toast } from "@/components/Toast";

export const metadata: Metadata = {
  title: { default: "Carry Atelier — Handcrafted bags", template: "%s · Carry Atelier" },
  description: "Handcrafted bags in woven textile, crochet, knit and full-grain leather — including the signature Étoile star bag. Small batches, made to be kept.",
  openGraph: {
    title: "Carry Atelier — Handcrafted bags",
    description: "Handcrafted bags in woven textile, crochet, knit and full-grain leather, led by the signature Étoile star woven bag.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <StoreProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}