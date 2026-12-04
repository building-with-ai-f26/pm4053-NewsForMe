import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy | NewsForMe" },
      { name: "description", content: "What NewsForMe stores, why, and how to delete it." },
      { property: "og:title", content: "Privacy | NewsForMe" },
      { property: "og:description", content: "What NewsForMe stores, why, and how to delete it." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Privacy,
});

const UPDATED = "November 30, 2026";
const CONTACT = "hello@newsforme.fyi";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 font-serif text-[18px] leading-relaxed text-foreground/90">{children}</div>
    </section>
  );
}

function Privacy() {
  return (
    <article className="mx-auto max-w-2xl px-5 py-12">
      <p className="text-sm font-semibold text-link">Privacy</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Your data, in plain words</h1>
      <p className="mt-4 text-muted-foreground">Last updated {UPDATED}.</p>
      <p className="mt-6 font-serif text-[18px] leading-relaxed">
        NewsForMe sends you a short news email each day. To do that, we keep a small amount of
        information about you. This page says what we keep, why, and how to remove it.
      </p>

      <Section title="What we keep">
        <ul className="list-disc space-y-2 pl-5">
          <li>Your email address. We use it to sign you in and send your brief.</li>
          <li>Your name, role, and the note you write about yourself. These help pick and explain stories.</li>
          <li>Your topics, your chosen sources, your send time, and your time zone.</li>
          <li>Whether your emails are on or paused.</li>
          <li>A log of the briefs we sent you: the date, the subject, and whether it was delivered.</li>
          <li>
            The links included in your recent briefs. We use these so you never get the same story
            twice. We delete them after 45 days.
          </li>
        </ul>
        <p>
          We do not ask for your password, phone number, address, or payment details. When you use
          this website, we record how you use it, such as pages you visit and buttons or links you
          click. The sections below explain this.
        </p>
      </Section>

      <Section title="How we use it">
        <p>We use your information only to run NewsForMe. That means:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Signing you in with a code sent to your email.</li>
          <li>Suggesting topics and sources when you set up your brief.</li>
          <li>Searching for news on your topics and writing your daily email.</li>
          <li>Keeping your brief free of repeats.</li>
        </ul>
        <p>We do not sell your information. We do not show ads. We do not share your data for marketing.</p>
      </Section>

      <Section title="Services that help us run NewsForMe">
        <p>A few trusted companies process your data on our behalf. Each only gets what it needs.</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Supabase</strong> stores your account and profile, on servers in the United
            States.
          </li>
          <li>
            <strong>n8n</strong> runs the steps that build and send your brief each day.
          </li>
          <li>
            <strong>Perplexity</strong> searches the web for your topics and writes your email. It
            receives your topics, your sources, your role, and your note about yourself. It does
            not receive your email address.
          </li>
          <li>
            <strong>Resend</strong> delivers your emails, including sign-in codes. It receives your
            email address and the email content.
          </li>
          <li>Our website host serves this site. It may keep basic visit logs.</li>
          <li>
            <strong>PostHog</strong> helps us see how people use this website and fix problems.
            See the section below.
          </li>
          <li>
            <strong>Google Fonts</strong> supplies the fonts on this site. When a page loads, your
            browser asks Google for the fonts, so Google receives your IP address and basic
            request and browser details.
          </li>
        </ul>
      </Section>

      <Section title="How we measure use of this website">
        <p>
          We use PostHog to understand how people use this website. When you are signed in,
          PostHog receives your account ID, your email address, and your name when we have it.
        </p>
        <p>It also receives:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>The pages you visit.</li>
          <li>Buttons and links you click on this website, recorded automatically.</li>
          <li>Your browser, device, and similar technical details.</li>
          <li>
            Key actions: signing in, finishing setup, saving your profile, unsubscribing or
            resubscribing, and deleting your account.
          </li>
          <li>Errors that happen on the site.</li>
          <li>
            Details about topic and source suggestion requests: how many were asked for or
            returned, whether they worked, and how long they took. It does not get your role or
            your note about yourself from these requests.
          </li>
        </ul>
        <p>
          PostHog stores an identifier in a cookie and in your browser's local storage, so it can
          link your visits. You can read{" "}
          <a href="https://posthog.com/privacy" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-2">
            PostHog's privacy policy
          </a>
          .
        </p>
        <p>
          This is about using the website. It does not cover links inside your emails.
        </p>
        <p>
          We also use Lovable's visitor analytics. It uses no cookies, stores nothing on your
          device, does not keep IP addresses, and does not identify you. Lovable collects this data
          for us.{" "}
          <a href="https://lovable.dev/privacy" target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-2">
            Lovable's privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <p>
          It records the pages visited, where visitors came from, their country, browser, operating
          system and device type, how long they stay, how fast pages load, errors, and clicks.
          Detailed data is kept for 90 days and daily summaries for a year.
        </p>
        <p>
          We record clicks and other actions for every visitor, unless your browser sends a Global
          Privacy Control signal. We count basic visit statistics for every visitor: pages visited,
          time on page, page speed and errors. This uses no cookies and does not identify you.
        </p>
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you
          load comes from the same version of the site. It holds no information about you and
          expires within 7 days.
        </p>
      </Section>

      <Section title="Your choices">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Stop emails:</strong> use the Unsubscribe link at the bottom of any brief. You
            can also pause in <Link to="/settings" className="text-link underline underline-offset-2">your profile</Link>.
          </li>
          <li>
            <strong>Change your details:</strong> edit your topics, sources, or delivery time in
            your profile at any time.
          </li>
          <li>
            <strong>Delete everything:</strong> use "Delete my account" at the bottom of{" "}
            <Link to="/settings" className="text-link underline underline-offset-2">your profile</Link>. It removes your
            account and all your data from our database right away.
          </li>
          <li>
            <strong>Get a copy:</strong> email us and we will send you the data we hold about you.
          </li>
        </ul>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your account until you delete it. Links from past briefs are deleted after 45
          days. If you unsubscribe, we keep your details so you can turn emails back on. Delete your
          account in your profile if you want them gone too.
        </p>
      </Section>

      <Section title="Keeping it safe">
        <p>
          Your data is stored with access controls, so each person can only see their own account.
          Sign-in uses one-time codes, so there is no password to steal. No system is perfect. If
          something goes wrong that affects you, we will tell you.
        </p>
      </Section>

      <Section title="Who can use NewsForMe">
        <p>NewsForMe is not meant for children under 13. We do not knowingly collect their data.</p>
      </Section>

      <Section title="Changes and contact">
        <p>
          If we change this page in a way that matters, we will tell you by email before it takes
          effect. Questions? Write to{" "}
          <a href={`mailto:${CONTACT}`} className="text-link underline underline-offset-2">
            {CONTACT}
          </a>
          .
        </p>
      </Section>
    </article>
  );
}
