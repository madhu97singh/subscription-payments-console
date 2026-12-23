
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard, Users, Package, CreditCard,
  FileText, RefreshCw
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Customers", path: "/customers", icon: Users },
  { name: "Plans", path: "/plans", icon: Package },
  { name: "Subscriptions", path: "/subscriptions", icon: CreditCard },
  { name: "Invoices", path: "/invoices", icon: FileText },
  { name: "Reconciliation", path: "/reconciliation", icon: RefreshCw },
];

export default function Layout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>BigMint Console</h2>
        <nav>
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === "/"}>
              <Icon size={18} /> {name}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">Subscription & Payments Console</header>
        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
