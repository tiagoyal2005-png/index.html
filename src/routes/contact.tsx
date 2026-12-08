import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { site, policies } from "@/data/site";
import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Client Care — Kota Doria" },
      {
        name: "description",
        content:
          "Talk to Kota Doria client care about choosing a saree, an existing order, made-to-order bridal pieces, or care and repair.",
      },
      { property: "og:title", content: "Contact & Client Care — Kota Doria" },
      { property: "og:description", content: "Client care for sizing, orders, bridal commissions and saree care." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="container-page section-y">
      <Reveal className="max-w-2xl">
        <p className="eyebrow">Client care</p>
        <h1 className="display mt-4 text-4xl md:text-6xl">We answer every message</h1>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          Studio hours are Monday to Saturday, 10am–6pm IST. For quick questions,
          WhatsApp is usually fastest.
        </p>
      </Reveal>

      <div className="mt-16 grid gap-16 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <ContactForm />
        </Reveal>

        <Reveal delay={90} className="space-y-8 border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
          <div>
            <h2 className="eyebrow">Direct</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                {site.contact.email ? (
                  <>
                    <span className="text-muted-foreground">Email: </span>
                    <a href={`mailto:${site.contact.email}`} className="link-underline">
                      {site.contact.email}
                    </a>
                  </>
                ) : (
                  <span>{site.contact.emailPlaceholder}</span>
                )}
              </li>
              <li>
                {site.contact.phone ? (
                  <>
                    <span className="text-muted-foreground">Phone: </span>
                    <a href={`tel:${site.contact.phone}`} className="link-underline">
                      {site.contact.phoneDisplay || site.contact.phone}
                    </a>
                  </>
                ) : (
                  <span>{site.contact.phonePlaceholder}</span>
                )}
              </li>
              <li>
                {site.contact.whatsappNumber ? (
                  <a
                    href={`https://wa.me/${site.contact.whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline"
                  >
                    WhatsApp: {site.contact.phoneDisplay || site.contact.whatsappNumber}
                  </a>
                ) : (
                  <span>{site.contact.whatsappPlaceholder}</span>
                )}
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              {site.contact.whatsappNumber ? (
                <Button asChild variant="outline" size="lg">
                  <a
                    href={`https://wa.me/${site.contact.whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Message client care on WhatsApp at ${site.contact.phoneDisplay || site.contact.phone}`}
                  >
                    <MessageCircle aria-hidden="true" />
                    WhatsApp Us
                  </a>
                </Button>
              ) : null}
              {site.contact.phone ? (
                <Button asChild variant="outline" size="lg">
                  <a
                    href={`tel:${site.contact.phone}`}
                    aria-label={`Call client care at ${site.contact.phoneDisplay || site.contact.phone}`}
                  >
                    <Phone aria-hidden="true" />
                    Call Us
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
          <div>
            <h2 className="eyebrow">Studio</h2>
            <p className="mt-3 text-sm text-muted-foreground">{site.address}</p>
          </div>
          <div>
            <h2 className="eyebrow">Good to know</h2>
            <ul className="mt-3 space-y-4">
              {policies.map((p) => (
                <li key={p.title}>
                  <h3 className="text-sm">{p.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
