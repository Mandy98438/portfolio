import { getSite } from "@/lib/content";
import { LayerToggle, MotionToggle } from "./LayerToggle";
import { Icon } from "./Icon";
import { contactLinks } from "./Links";

export function Footer() {
  const { links } = getSite();
  return (
    <footer id="contact" className="relative border-t border-rule bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="flex items-center gap-2 font-mono text-sm text-muted"><Icon name="contact" className="size-4" />J1 contact</h2>
          <a href={`mailto:${links.email}`} className="mt-2 block text-xl font-medium break-all hover:text-copper sm:text-2xl">{links.email}</a>
        </div>
        <ul className="-mx-3 flex flex-wrap font-mono text-sm">
          {contactLinks(links).filter((l) => l.id !== "email").map((l) => (
            <li key={l.id}><a href={l.href} className="block px-3 py-2 hover:text-copper">{l.label}</a></li>
          ))}
          <li className="lg:hidden"><MotionToggle className="px-3 py-2 text-muted" /></li>
          <li className="lg:hidden"><LayerToggle className="px-3 py-2 text-muted" /></li>
        </ul>
      </div>
    </footer>
  );
}
