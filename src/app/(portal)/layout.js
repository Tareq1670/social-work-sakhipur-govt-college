import PortalFooter from "@/components/portal/PortalFooter";

export default function PortalLayout({ children }) {
  return (
    <div className="portal-shell">
      <main className="portal-body">{children}</main>
      <PortalFooter />
    </div>
  );
}
