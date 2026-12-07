import { createFileRoute, Link } from "@tanstack/react-router";
import { site } from "@/data/site";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Kota Doria Sarees" },
      {
        name: "description",
        content:
          "How Kota Doria Sarees handles contact enquiries, local shopping data, cookies, analytics and third-party services.",
      },
      { property: "og:title", content: "Privacy Policy — Kota Doria Sarees" },
      {
        property: "og:description",
        content:
          "A plain-language privacy notice for the Kota Doria Sarees website and its current shopping features.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <article className="container-page section-y">
      <header className="max-w-3xl">
        <p className="eyebrow">{site.footerBrandName}</p>
        <h1 className="display mt-4 text-4xl md:text-6xl">Privacy Policy</h1>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          This notice describes what the Kota Doria Sarees website currently collects and how its
          shopping, enquiry and measurement tools work. Please have it reviewed against current
          Indian privacy and e-commerce requirements before treating it as final legal advice.
        </p>
      </header>

      <div className="mt-12 max-w-3xl space-y-9">
        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Information We Collect</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The information collected depends on how you use the site. It can include details you
            enter in the contact form, shopping and account information kept in your browser, and
            technical and usage information collected by analytics and advertising tools described
            below.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Personal and Contact Information</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            If you send an enquiry, the form asks for your name, email address, an optional phone
            number, the subject of your enquiry and message, and may include the product you were
            viewing. The form sends these details to the site’s customer-care CRM, operated through
            Lovable Cloud, so the team can respond and follow up.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The current account and checkout experience is a browser-based storefront demo. Cart,
            wishlist, account display details, saved addresses and demo order information are kept
            in your browser’s local storage. The sign-in form does not currently authenticate an
            account or send the password field to a server.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Payment Information and Payment Security</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The checkout screen displays UPI, card, net banking and cash-on-delivery choices, but a
            payment gateway is not currently connected. The site does not ask for card numbers,
            bank credentials or UPI PINs, and payment details should never be sent through the
            contact form. A chosen payment method is stored only with demo order information in
            your browser.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">How We Use Your Information</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Enquiry details are used to understand and reply to your question, provide customer
            care, and follow up about the product or collection you asked about. Browser-stored
            shopping information supports the cart, wishlist and demo account screens. Usage and
            measurement information helps the site owner understand visits, interactions, errors
            and advertising performance.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Cookies and Tracking Technologies</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Lovable Visitor Analytics is enabled on the published site, including click tracking.
            It records pages visited, where visitors came from, country, browser, operating system,
            device type, time on site, page speed, errors, and clicks on buttons and links. It uses
            no cookies, stores nothing on your device, does not keep IP addresses and does not
            identify you. Detailed data is kept for 90 days and daily summaries for one year. Lovable
            collects this data for us.{" "}
            <a className="link-underline" href="https://lovable.dev/privacy">
              Lovable’s privacy policy
            </a>{" "}
            explains how it handles it.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            We record clicks and other actions for every visitor, unless your browser sends a Global
            Privacy Control signal. We count basic visit statistics for every visitor: pages
            visited, time on page, page speed and errors. This uses no cookies and doesn’t identify
            you.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Our hosting provider sets one strictly necessary cookie. It makes sure every page you
            load comes from the same version of the site. It holds no information about you and
            expires within 7 days.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The site also loads Google Tag Manager, Google Analytics, Microsoft Clarity and Meta
            Pixel. These services may use cookies or similar technologies to measure visits,
            interactions and advertising activity. Their practices and controls are explained in
            their own privacy notices. The site does not currently show a cookie-consent banner.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Third-Party Services and Payment Gateways</h2>
          <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>
              Google Tag Manager and Google Analytics receive site measurement information for
              tag management and traffic reporting.
            </li>
            <li>
              Microsoft Clarity receives website interaction information for session and usability
              measurement.
            </li>
            <li>
              Meta Pixel receives page-view and related measurement information for advertising
              measurement.
            </li>
            <li>
              Lovable Cloud processes contact-form enquiries for the site’s CRM. Lovable also
              provides the hosting and visitor analytics described above.
            </li>
            <li>
              No external payment gateway is currently connected, so the checkout does not send
              payment credentials to a payment processor.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Each provider handles information under its own terms and privacy notice. These tools
            may be subject to different privacy rules depending on where visitors are located;
            please consult an advisor familiar with the laws in your visitors’ locations.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Data Protection and Security</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Contact enquiries are handled through the site’s CRM, where access is intended for
            signed-in administrators. Shopping demo data remains in browser storage on the device
            where it was entered. We do not claim a specific security certification, and no online
            transmission or storage method can be guaranteed completely secure. Avoid sending
            payment credentials or other highly sensitive information through the site.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Sharing of Personal Information</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Information may be received by the service providers listed in this policy when their
            tools are used, and enquiry details are available to the site’s authorised CRM
            administrators for customer care. Information may also be disclosed where required by
            applicable law or a valid legal request.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Customer Rights and Choices</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Subject to applicable Indian law, you may ask to access, correct or erase personal
            information you have provided, raise a concern, or withdraw consent where processing
            relies on consent. You can also clear browser storage through your browser settings.
            For Lovable analytics, a Global Privacy Control signal prevents clicks and other action
            events from being recorded; basic visit statistics continue to be counted as described
            above. Use the Contact page to make a request.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Marketing Communications</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The footer newsletter form currently displays an on-page confirmation but does not
            send or store a subscription. Meta Pixel and other measurement tools may support
            advertising measurement as described above. You can manage available advertising and
            browser controls through the relevant provider and your device settings.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Policy Updates</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            This policy may be revised as the website or its services change. The latest version
            will be posted on this page. Please review it periodically.
          </p>
        </section>

        <section className="border-t border-border pt-6">
          <h2 className="font-serif text-2xl font-light">Contact Information</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            For privacy questions or requests, please use the{" "}
            <Link to="/contact" className="link-underline text-foreground">
              Kota Doria Sarees contact form
            </Link>
            . Email, phone and WhatsApp contact details will be added here once confirmed. No
            physical mailing address is currently provided on this page.
          </p>
        </section>
      </div>
    </article>
  );
}