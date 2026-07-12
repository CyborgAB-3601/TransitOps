import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content-wrapper">
        <Topbar />
        <main className="page-content fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
