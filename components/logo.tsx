import Link from "next/link";
import { PizzaLogo } from "./pizza-art";

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <Link href="/" className="logo">
      <PizzaLogo size={size} />
      <span>
        Pizza<b>Hub</b>
      </span>
    </Link>
  );
}
