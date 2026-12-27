import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Toast } from "@/components/Toast";

export const metadata: Metadata = {
  title: { default: "MARE — Carry Atelier", template: "%s · MARE" },
  description: "Sculptural leather carry goods, considered in every detail. Full-grain leather, small batches and pieces designed to be kept.",
  openGraph: {
    title: "MARE — Carry Atelier",
    description: "Sculptural leather carry goods, considered in every detail.",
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