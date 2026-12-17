import Link from "next/link";
import { Logo } from "./logo";

const icon = { width: 16, height: 16, fill: "currentColor", "aria-hidden": true } as const;

export function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="fg">
          <div>
            <Logo size={28} />
            <p>Order fresh pizza from the best local kitchens, delivered on your schedule.</p>
            <div className="soc">
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X (formerly Twitter)">
                <svg viewBox="0 0 24 24" {...icon}><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <svg viewBox="0 0 24 24" {...icon}><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" /></svg>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
              </a>
            </div>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/menu">Browse Menu</Link></li>
              <li><Link href="/#how-it-works">How It Works</Link></li>
            </ul>
          </div>
          <div>
            <h3>Account</h3>
            <ul>
              <li><Link href="/signin">Sign In</Link></li>
              <li><Link href="/signup">Sign Up</Link></li>
              <li><Link href="/profile">Profile Settings</Link></li>
            </ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href="mailto:support@pizzahub.com">support@pizzahub.com</a></li>
              <li><a href="tel:+8801700000000">+880 1700-000000</a></li>
              <li>Dhaka, Bangladesh</li>
            </ul>
          </div>
        </div>
        <div className="copy">
          <span>&copy; {new Date().getFullYear()} PizzaHub. All rights reserved.</span>
          <span>Privacy &bull; Terms</span>
        </div>
      </div>
    </footer>
  );
}
