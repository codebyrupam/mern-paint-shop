import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center whitespace-nowrap min-h-[44px] md:min-h-[38px] px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
      isActive
        ? "bg-indigo-500/20 text-indigo-200 ring-1 ring-inset ring-indigo-400/40"
        : "text-slate-200 hover:text-white hover:bg-slate-800"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white border-b border-slate-800 shadow-sm">
      <nav
        aria-label="Main navigation"
        className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8"
      >
        <div className="flex items-center justify-between h-14 md:h-16">
          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="inline-flex items-center gap-2 text-lg sm:text-xl font-extrabold tracking-tight text-white hover:text-indigo-200 transition-colors shrink-0"
          >
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-xs shrink-0"
            >
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 2.25c0 0-6.75 7.26-6.75 11.75a6.75 6.75 0 0013.5 0C18.75 9.51 12 2.25 12 2.25z"
                />
              </svg>
            </span>
            <span>Debi Paints</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/cart" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                  />
                </svg>
                Cart
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-indigo-500 text-white text-xs font-bold">
                  {totalItems}
                </span>
              </span>
            </NavLink>
            {user && (
              <NavLink to="/my-orders" className={navLinkClass}>
                My Orders
              </NavLink>
            )}
            {user?.role === "admin" && (
              <>
                <NavLink to="/admin" end className={navLinkClass}>
                  Admin
                </NavLink>
                <NavLink to="/admin/orders" className={navLinkClass}>
                  All Orders
                </NavLink>
              </>
            )}

            <div className="h-6 w-px bg-slate-700 mx-2" aria-hidden="true" />

            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-300 font-medium max-w-[140px] truncate">
                  Hi, {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold bg-slate-800 hover:bg-red-600 text-white border border-slate-700 hover:border-red-600 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <NavLink to="/login" className={navLinkClass}>
                  Login
                </NavLink>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center whitespace-nowrap min-h-[38px] px-4 py-1.5 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-xs"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-1.5">
            <Link
              to="/cart"
              onClick={closeMenu}
              aria-label={`Cart with ${totalItems} items`}
              className="relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <svg
                aria-hidden="true"
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                />
              </svg>
              {totalItems > 0 && (
                <span className="absolute top-1.5 right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-500 text-white text-[11px] font-bold leading-none">
                  {totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {menuOpen ? (
                <svg
                  aria-hidden="true"
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {menuOpen && (
          <div
            id="mobile-nav-menu"
            className="md:hidden pb-4 pt-2 border-t border-slate-800 flex flex-col gap-1"
          >
            <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/cart" onClick={closeMenu} className={navLinkClass}>
              <span className="inline-flex items-center gap-2">
                Cart
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-indigo-500 text-white text-xs font-bold">
                  {totalItems}
                </span>
              </span>
            </NavLink>
            {user && (
              <NavLink to="/my-orders" onClick={closeMenu} className={navLinkClass}>
                My Orders
              </NavLink>
            )}
            {user?.role === "admin" && (
              <>
                <NavLink to="/admin" end onClick={closeMenu} className={navLinkClass}>
                  Admin
                </NavLink>
                <NavLink to="/admin/orders" onClick={closeMenu} className={navLinkClass}>
                  All Orders
                </NavLink>
              </>
            )}

            <div className="my-2 border-t border-slate-800" aria-hidden="true" />

            {user ? (
              <div className="flex flex-col gap-2 px-1">
                <span className="px-2 text-sm text-slate-300 font-medium">
                  Hi, {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <NavLink to="/login" onClick={closeMenu} className={navLinkClass}>
                  Login
                </NavLink>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
