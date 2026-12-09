import InternetStatus from "@/src/components/InternetStatus";
import CartDrawer from "@/src/components/cart/CartDrawer";
import { CartDrawerProvider } from "@/src/components/cart/CartProvider";
// import FloatingCartButton from "@/src/components/cart/FloatingCartButton";
import Footer from "@/src/components/layout/rootLayout/Footer";
import Header from "@/src/components/layout/rootLayout/Header/Header";
import SiteBackdrop from "@/src/components/layout/rootLayout/backdrop/SiteBackdrop";
import { NewsQuickViewProvider } from "@/src/components/news/NewsQuickView";
import { Suspense } from "react";

const layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <CartDrawerProvider>
      {/* News cards on any public page open their story over it */}
      <NewsQuickViewProvider>
        <div>
          {/* One background behind every public page */}
          <SiteBackdrop />
          <InternetStatus />
          <Suspense fallback={<div className="h-20" />}>
            <Header />
          </Suspense>
          {children}
          <Footer />
          {/* <FloatingCartButton /> */}
          <CartDrawer />
        </div>
      </NewsQuickViewProvider>
    </CartDrawerProvider>
  );
};

export default layout;
