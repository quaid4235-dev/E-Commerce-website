import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminNavbar from './AdminNavbar';

const AdminLayout = ({ title, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="admin-shell">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="admin-main">
        <AdminNavbar title={title} onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
