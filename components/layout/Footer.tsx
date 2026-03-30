import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-accent rounded-sm flex items-center justify-center font-heading font-bold text-sm text-white">
                AB
              </div>
              <span className="font-heading font-bold text-lg text-white">
                AutoBid <span className="text-accent">LK</span>
              </span>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Sri Lanka&apos;s premier online vehicle auction platform.
              Browse, bid, and win at the best prices.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white mb-4">
              Auctions
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link href="/vehicles?status=live" className="hover:text-accent transition">Live Auctions</Link></li>
              <li><Link href="/vehicles?status=upcoming" className="hover:text-accent transition">Upcoming</Link></li>
              <li><Link href="/vehicles" className="hover:text-accent transition">Browse All</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white mb-4">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li><Link href="/auth/register" className="hover:text-accent transition">Register</Link></li>
              <li><Link href="/auth/login" className="hover:text-accent transition">Login</Link></li>
              <li><Link href="/dashboard" className="hover:text-accent transition">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white mb-4">
              Contact
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li>Colombo, Sri Lanka</li>
              <li>support@autobidlk.com</li>
              <li>+94 77 123 4567</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted">
            &copy; {new Date().getFullYear()} AutoBid LK. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-muted">
            <span className="hover:text-accent transition cursor-pointer">Terms</span>
            <span className="hover:text-accent transition cursor-pointer">Privacy</span>
            <span className="hover:text-accent transition cursor-pointer">FAQ</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
