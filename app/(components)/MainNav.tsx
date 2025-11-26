import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/upload", label: "Upload" },
  { href: "/characters", label: "Characters" },
  { href: "/about", label: "About" },
];

export default function MainNav() {
  return (
    <header className="sticky top-0 z-20 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-10">
        <Link href="/" className="text-lg font-semibold text-white transition hover:text-sky-100">
          Bloob Save Viewer
        </Link>
        <nav className="flex items-center gap-3 text-sm text-slate-100/80">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 transition hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
