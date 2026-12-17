import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import { ConfirmProvider } from "@/components/confirm-provider";

export const metadata: Metadata = {
  title: { default: "PizzaHub — Pizza Ordering & Delivery Platform", template: "%s | PizzaHub" },
  description: "Discover local pizza shops, browse their menus and schedule your order for the day and address you need.",
};

const themeScript = `try{if(localStorage.getItem("ph-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ConfirmProvider>
          <div className="util">
            <div className="container">
              <span>Free delivery on orders over $20 &bull; Open daily 10:00 AM - 11:00 PM</span>
              <span>support@pizzahub.com &bull; +880 1700-000000</span>
            </div>
          </div>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <Toaster />
        </ConfirmProvider>
      </body>
    </html>
  );
}
