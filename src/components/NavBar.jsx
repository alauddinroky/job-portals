'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/firebase';   // ✅ import your firebase auth
import { onAuthStateChanged, signOut } from 'firebase/auth';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Listen for auth state changes
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser); // will be null if logged out
    });
    return () => unsub();
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null); // optional, will be updated by onAuthStateChanged anyway
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/jobs", label: "Jobs" },
    { href: "/dashboard", label: "HR Dashboard" },
  ];

  return (
    <header className="w-full bg-white/90 backdrop-blur-md shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center py-4 px-4 sm:px-6">
        {/* Logo */}
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-indigo-600 tracking-tight">
          HR Portal
        </h1>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-gray-700 focus:outline-none"
          onClick={toggleMenu}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d={
                isMenuOpen
                  ? "M6 18L18 6M6 6l12 12"
                  : "M4 6h16M4 12h16m-7 6h7"
              }
            />
          </svg>
        </button>

        {/* Desktop Menu */}
        <nav className="hidden md:flex space-x-6 lg:space-x-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-300 text-sm lg:text-base"
            >
              {item.label}
            </Link>
          ))}

          {/* ✅ Conditional Auth Button */}
          {user ? (
            <button
              onClick={handleLogout}
              className="text-red-600 hover:text-red-800 font-medium transition-colors duration-300 text-sm lg:text-base"
            >
              Logout
            </button>
          ) : (
            <Link
              href="/login"
              className="text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-300 text-sm lg:text-base"
            >
              Login
            </Link>
          )}
        </nav>
      </div>

      {/* Mobile Menu */}
      <nav
        className={`md:hidden ${
          isMenuOpen ? "block" : "hidden"
        } bg-white/90 backdrop-blur-md shadow-lg`}
      >
        <div className="flex flex-col space-y-4 py-4 px-4 sm:px-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-300 text-base"
              onClick={toggleMenu}
            >
              {item.label}
            </Link>
          ))}

          {/* ✅ Mobile Auth Button */}
          {user ? (
            <button
              onClick={() => {
                handleLogout();
                toggleMenu();
              }}
              className="text-red-600 hover:text-red-800 font-medium transition-colors duration-300 text-base text-left"
            >
              Logout
            </button>
          ) : (
            <Link
              href="/login"
              className="text-gray-700 hover:text-indigo-600 font-medium transition-colors duration-300 text-base"
              onClick={toggleMenu}
            >
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
