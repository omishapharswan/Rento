import Footer from "@/components/layout/Footer";
import PublicNavbar from "@/components/layout/PublicNavbar";
import PublicRedirect from "./PublicRedirect";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicRedirect />
      <PublicNavbar />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
