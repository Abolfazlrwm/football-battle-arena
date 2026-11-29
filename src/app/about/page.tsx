import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "What Football Battle Arena is, and what it isn't.",
};

export default function AboutPage() {
  return (
    <main className="py-16 lg:py-24">
      <Container size="narrow">
        <p className="text-label text-arena-mist">Football Battle Arena</p>
        <h1 className="mt-2 text-display-xl">About</h1>

        <div className="mt-8 flex flex-col gap-6 text-body-lg text-arena-mist">
          <p>
            Football Battle Arena presents football clubs as competing teams
            inside an interactive arena. Choose your team, meet its captain, and
            compare it against any other club — stat for stat.
          </p>
          <p>
            Every club is represented by its current captain. Team and captain
            ratings — Attack, Midfield, Defense, and the overall score used
            throughout the site — are the arena&rsquo;s own illustrative
            comparison figures, not an official strength index or a real match
            prediction.
          </p>
          <p>
            Club crests and player photography shown here are placeholders
            generated from each team&rsquo;s real colors, standing in for
            licensed assets. Club names, colors, stadiums, and captains are
            accurate to the best of our sources at the time of writing.
          </p>
          <p>
            This is an independent concept project with no affiliation to any
            football club, league, or federation.
          </p>
        </div>

        <h2 className="mt-14 text-display-md">How the engine works</h2>
        <div className="mt-6 flex flex-col gap-6 text-body-lg text-arena-mist">
          <p>
            Every simulated scoreline starts from expected goals: a side&rsquo;s
            attacking power (attack + half its midfield) goes up against the
            opponent&rsquo;s defensive power, and the gap between them shifts the
            expected-goal rate up or down. Actual goals are then drawn from a
            Poisson distribution around that rate — the same statistical shape
            real expected-goals models use — so a stronger team is favored
            without ever being guaranteed the result.
          </p>
          <p>
            Knockout ties add extra time and, if still level, a shootout where
            the rating edge carries into the penalty odds. Seasons run a full
            home-and-away round-robin; the Arena Cup seeds its bracket so top
            sides can only meet late. Nothing here is a real prediction, and
            every surface that shows a simulated result says so.
          </p>
          <p>
            One guarantee makes it all shareable: each simulation draws from a
            seeded random generator. Open a match, table, or cup link that
            carries a seed and you replay the exact same game — same goals,
            same minutes, same penalty drama — that whoever shared it saw.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/teams" className={buttonStyles({ variant: "primary" })}>
            Browse Teams
          </Link>
          <Link href="/battles" className={buttonStyles({ variant: "secondary" })}>
            Start a Battle
          </Link>
        </div>
      </Container>
    </main>
  );
}
