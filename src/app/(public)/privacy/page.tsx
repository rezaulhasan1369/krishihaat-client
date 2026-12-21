import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the KrishiHaat academic demo handles account, Google sign-in, sandbox payment and assistant data.",
};

const CLIENT_REPO = "https://github.com/rezaulhasan1369/krishihaat-client";
const SERVER_REPO = "https://github.com/rezaulhasan1369/krishihaat-server";

const sections: LegalSection[] = [
  {
    id: "about", title: "What KrishiHaat is",
    body: (<>
      <p>KrishiHaat is an <strong>academic project</strong> built for Programming Hero Assignment 10. It demonstrates a marketplace where farmer groups list harvest batches and buyers pre-order them. It is not a commercial service, and no real money moves through it: payments run only against the payment provider&apos;s <strong>sandbox</strong> (test) environment.</p>
      <p>Please do not enter real sensitive information (for example real card details, national ID numbers or a home address you want kept private). Use test data wherever you can.</p>
    </>),
  },
  {
    id: "who", title: "Who is responsible",
    body: (<>
      <p>The project is maintained by its student author. The source code is public in the <a href={CLIENT_REPO} target="_blank" rel="noopener noreferrer">client repository</a> and the <a href={SERVER_REPO} target="_blank" rel="noopener noreferrer">server repository</a>; questions about this policy can be raised there. The e-mail address shown in the site footer is an illustrative placeholder and is not a monitored mailbox.</p>
    </>),
  },
  {
    id: "collect", title: "Information we handle",
    body: (<>
      <ul>
        <li><strong>Account:</strong> your name, e-mail address and role (buyer, operator or admin). For e-mail sign-in the password is stored only as a one-way hash, never in readable form.</li>
        <li><strong>Profile and delivery details you provide:</strong> telephone number, district, address, and for operators a farm name. An optional profile photo you upload becomes a publicly reachable image address (see &ldquo;Services we use&rdquo;).</li>
        <li><strong>Marketplace activity:</strong> batches an operator lists, orders a buyer places (quantity, delivery contact, amounts) and payment records (transaction id, amount, status).</li>
        <li><strong>Sign-in sessions:</strong> a session record and a browser cookie that keep you signed in (see &ldquo;Cookies and sessions&rdquo;).</li>
      </ul>
      <p>The site has <strong>no advertising or analytics trackers</strong> in this version. Like any web host, the hosting platform may keep ordinary technical request logs.</p>
    </>),
  },
  {
    id: "google", title: "Google sign-in",
    body: (<>
      <p>You can sign in with Google. KrishiHaat requests only Google&apos;s <strong>basic identity scopes</strong> — <code>openid</code>, <code>email</code> and <code>profile</code> — and nothing else.</p>
      <ul>
        <li><strong>What we receive:</strong> your name, e-mail address, profile picture address and a Google account identifier, which we use to create or find your KrishiHaat account.</li>
        <li><strong>What we do not do:</strong> we do not ask for access to your Gmail, Drive, Calendar, contacts or any other Google data, and the application does not call other Google services on your behalf. Tokens returned by Google to complete sign-in may be kept by the sign-in library as part of your linked-account record; they are not used for anything else.</li>
        <li><strong>New accounts</strong> created through Google start with the buyer role.</li>
        <li><strong>Withdrawing access:</strong> you can remove KrishiHaat from your Google Account&apos;s third-party access page at any time. Google&apos;s own <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> governs what Google does with your data.</li>
      </ul>
    </>),
  },
  {
    id: "assistant", title: "Harvest Assistant (AI)",
    body: (<>
      <p>The Harvest Assistant is available to signed-in buyers and is powered by Google&apos;s Gemini API. When you ask a question, the server sends Google: the text you typed (up to 500 characters), a few of your recent messages in the same chat for context, and a small snapshot of <strong>public</strong> marketplace listings. It does <strong>not</strong> send your name, e-mail, orders, payments or other account details. The application does not store assistant conversations in its database.</p>
      <p>Answers are AI-generated and can be wrong; always confirm price, quantity and dates on the batch page.</p>
    </>),
  },
  {
    id: "payments", title: "Sandbox payments",
    body: (<>
      <p>Checkout uses the <strong>SSLCOMMERZ sandbox</strong>, a test environment. No real charge is made. To open a checkout session the server sends the provider your order amount, your delivery contact name, e-mail, telephone number, delivery address and city. Payment details are entered on the provider&apos;s own hosted page; KrishiHaat does not receive or store card or mobile-wallet credentials. The provider&apos;s own terms and privacy notice apply to that page.</p>
    </>),
  },
  {
    id: "services", title: "Services we use",
    body: (<>
      <ul>
        <li><strong>MongoDB Atlas</strong> — stores the application database.</li>
        <li><strong>Vercel</strong> — hosts the website and the API.</li>
        <li><strong>Google</strong> — sign-in (above) and the Gemini API (above).</li>
        <li><strong>ImgBB</strong> — hosts images that operators and users upload. Uploaded images are served from public addresses, so anyone with the link can view them.</li>
        <li><strong>SSLCOMMERZ</strong> — sandbox payment gateway (above).</li>
      </ul>
      <p>Each service has its own privacy terms, which we do not control.</p>
    </>),
  },
  {
    id: "visible", title: "What other people can see",
    body: (<>
      <p>Open batches are public: visitors can see the batch, its crop, district, price, harvest date, the operator&apos;s name and farm name, and whether the operator is verified. Your orders, payments, telephone number and address are not public; they are visible to you, to the operator whose batch you ordered (for fulfilment) and to administrators.</p>
    </>),
  },
  {
    id: "cookies", title: "Cookies and sessions",
    body: (<>
      <p>Signing in sets a secure, HTTP-only cookie that keeps your session (a session lasts up to seven days and is renewed while you use the site). The web app also obtains a short-lived access token (about 15 minutes) to call the API for you. Signing out ends the session. These cookies are used only to keep you signed in; there are no advertising cookies.</p>
    </>),
  },
  {
    id: "choices", title: "Your choices and retention",
    body: (<>
      <p>You can edit your name, telephone number, address and photo on your profile page and sign out at any time. This version has <strong>no self-service account-deletion feature</strong>, and as an academic project it makes no promise of a fixed retention period; the demonstration data may be reset or removed when the project ends. To ask about your data, open an issue in the project repositories linked above.</p>
    </>),
  },
  {
    id: "security", title: "Security",
    body: (<>
      <p>We follow common practices (hashed passwords, HTTPS, HTTP-only cookies, server-side authorisation checks), but this is a student project and we cannot promise that it is free of defects or that data can never be accessed without permission. Do not store anything here that you cannot afford to lose or disclose.</p>
    </>),
  },
  {
    id: "changes", title: "Changes to this policy",
    body: (<>
      <p>This page may be updated as the project changes; the date at the top shows the latest revision. It was written for an academic project and has not been reviewed by a lawyer. See also the <Link href="/terms">Terms of Use</Link>.</p>
    </>),
  },
];

export default function PrivacyPage() {
  return <LegalDocument eyebrow="Legal" title="Privacy Policy" updated="22 December 2026" intro="This policy explains, in plain language, what information the KrishiHaat academic demo handles, why, and which outside services are involved." sections={sections} />;
}
