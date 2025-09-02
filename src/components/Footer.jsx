'use client';

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-300 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
        <div>
          <h4 className="text-lg sm:text-xl font-bold text-white mb-4">HR Portal</h4>
          <p className="text-xs sm:text-sm">
            Modern recruitment solutions for forward-thinking HR teams.
          </p>
        </div>
        <div>
          <h5 className="text-base sm:text-lg font-semibold text-white mb-4">Product</h5>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li><Link href="/features" className="hover:text-white transition-colors">Features</Link></li>
            <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
            <li><Link href="/integrations" className="hover:text-white transition-colors">Integrations</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="text-base sm:text-lg font-semibold text-white mb-4">Resources</h5>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
            <li><Link href="/guides" className="hover:text-white transition-colors">Guides</Link></li>
            <li><Link href="/support" className="hover:text-white transition-colors">Support</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="text-base sm:text-lg font-semibold text-white mb-4">Company</h5>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-gray-700 text-center text-xs sm:text-sm">
        © {new Date().getFullYear()} HR Portal. All rights reserved.
      </div>
    </footer>
  );
}
