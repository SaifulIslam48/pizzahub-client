import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion";
import { FeaturedItems } from "@/components/featured-items";
import { CATEGORIES } from "@/lib/constants";
import { CategoryPhoto } from "@/components/category-photo";
import { HeroSearch } from "@/components/hero-search";

const WHY = [
  ["Trusted vendors", "Every menu item is reviewed by an admin before it goes live."],
  ["Plan ahead", "Choose the delivery date and address for every order."],
  ["Track status", "See pending, accepted or rejected orders instantly."],
  ["Secure payments", "Vendor upgrades are confirmed by verified Stripe webhooks."],
];
const HOW = [
  ["01", "Browse", "Search and filter by name, category or location."],
  ["02", "Pick a date", "Select the delivery date and address."],
  ["03", "Order", "Submit and track your order status."],
  ["04", "Enjoy", "Once accepted, your pizza is on its way."],
];
const QUOTES = [
  ["★★★★★", "Scheduling the delivery date was simple and the pizza arrived hot.", "Rafi Ahmed, Banani"],
  ["★★★★★", "The vendor dashboard makes managing menu items and orders quick.", "Nusrat Jahan, Napoli Corner"],
  ["★★★★☆", "Clear order statuses. I always know when my order is accepted.", "Imran Hossain, Mirpur"],
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <div>
            <span className="eyebrow">Local pizza, delivered</span>
            <h1>Hot &amp; Fresh Pizza Delivered to Your Door</h1>
            <p>Discover neighbourhood pizza shops, explore their menus, and schedule your order for the exact day and address you need.</p>
            <div style={{ display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
              <Button asChild><Link href="/menu">Explore Pizza Menu</Link></Button>
              <Button asChild variant="outline"><Link href="/signup">Create Account</Link></Button>
            </div>
            <HeroSearch />
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <Reveal>
            <div className="head center">
              <span className="eyebrow">Featured</span>
              <h2>Featured Menu Items</h2>
              <p className="muted">Approved and active items from our vendors.</p>
            </div>
          </Reveal>
          <FeaturedItems />
          <div style={{ textAlign: "center", marginTop: "2rem" }}>
            <Button asChild variant="outline"><Link href="/menu">View Full Menu</Link></Button>
          </div>
        </div>
      </section>

      <section className="alt">
        <div className="container">
          <Reveal>
            <div className="head center"><span className="eyebrow">Categories</span><h2>Explore by Category</h2></div>
          </Reveal>
          <div className="cats">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c} delay={i * 0.05} y={16}>
                <Link href={`/menu?category=${encodeURIComponent(c)}`} className="cat-box" style={{ display: "block" }}>
                  <div className="ico"><CategoryPhoto category={c} /></div>
                  <h3>{c}</h3>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <Reveal><div className="head center"><span className="eyebrow">Why PizzaHub</span><h2>Why Choose PizzaHub?</h2></div></Reveal>
          <div className="steps">
            {WHY.map(([t, p], i) => (
              <Reveal key={t} delay={i * 0.07}>
                <div className="step" style={{ height: "100%" }}><div className="n">{i + 1}</div><h3>{t}</h3><p>{p}</p></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="alt" id="how-it-works">
        <div className="container">
          <Reveal><div className="head center"><span className="eyebrow">How It Works</span><h2>From Menu to Doorstep</h2></div></Reveal>
          <div className="steps">
            {HOW.map(([n, t, p], i) => (
              <Reveal key={n} delay={i * 0.07}>
                <div className="step" style={{ height: "100%" }}><div className="n">{n}</div><h3>{t}</h3><p>{p}</p></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <Reveal><div className="head center"><span className="eyebrow">Testimonials</span><h2>What Our Customers Say</h2></div></Reveal>
          <div className="quotes">
            {QUOTES.map(([s, q, who], i) => (
              <Reveal key={who} delay={i * 0.07}>
                <div className="quote" style={{ height: "100%" }}>
                  <div className="stars">{s}</div>
                  <p>&ldquo;{q}&rdquo;</p>
                  <p className="muted" style={{ marginTop: ".8rem", fontStyle: "normal" }}>{who}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal>
            <div className="band">
              <div><h2>Hungry right now?</h2><p>Create a free account and place your first order today.</p></div>
              <Button asChild><Link href="/signup">Create Free Account</Link></Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
