"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowRight, Check, Link2 } from "lucide-react";
import type { Captain, Team } from "@/types";
import { leagues } from "@/data/leagues";
import { battles } from "@/data/battles";
import { getCaptainByTeamId } from "@/data/captains";
import { buildAccentVars } from "@/lib/color";
import { RADAR_AXES, radarValues } from "@/lib/league";
import { findCuratedBattle, matchupPath, resolveMatchup } from "@/lib/matchup";
import { useCopyLink } from "@/lib/use-copy-link";
import { cx } from "@/lib/cx";
import { buttonStyles } from "@/components/ui/button";
import { TeamLogo } from "@/components/teams/team-logo";
import { ComparisonRow } from "./comparison-row";
import { VerdictBanner } from "./verdict-banner";
import { MatchSimulator } from "./match-simulator";
import { OddsPanel } from "./odds-panel";
import { RadarChart } from "./radar-chart";

function TeamPicker({
  teams, value, exclude, onChange, label,
}: {
  teams: Team[];
  value: string;
  exclude: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <label className="block">
      <span className="text-label text-arena-mist">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-11 w-full rounded-sm border border-arena-line bg-arena-charcoal px-3 text-body-sm text-arena-fog focus-visible:border-accent"
      >
        {leagues.map((league) => {
          const options = teams.filter((t) => t.league === league.name && t.id !== exclude);
          if (options.length === 0) return null;
          return (
            <optgroup key={league.id} label={league.name}>
              {options.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </optgroup>
          );
        })}
      </select>
    </label>
  );
}

function TeamSummary({ team, captain, align }: { team: Team; captain?: Captain; align: "left" | "right" }) {
  return (
    <div className={cx("flex flex-col gap-2", align === "right" ? "items-end text-right" : "items-start text-left")}>
      <div className={cx("flex items-center gap-3", align === "right" && "flex-row-reverse")}>
        <TeamLogo team={team} size={40} />
        <p className="text-display-sm uppercase">{team.shortName}</p>
      </div>
      {captain && <p className="text-body-sm text-arena-mist">{captain.name}</p>}
      <p className="text-caption text-arena-smoke">Formation {team.formation}</p>
    </div>
  );
}

/** Freeform Team A vs Team B comparator — pick any two clubs; the URL is shareable. */
export function BattleComparator({
  teams, defaultAId, defaultBId,
}: {
  teams: Team[];
  defaultAId?: string;
  defaultBId?: string;
}) {
  // resolveMatchup guarantees two distinct, known clubs whatever props arrive.
  const initial = resolveMatchup(teams, defaultAId, defaultBId);
  const [aId, setAId] = useState(initial?.aId ?? "");
  const [bId, setBId] = useState(initial?.bId ?? "");
  // A ?seed= in the URL belongs to the pairing the page was opened with;
  // once the user picks a different pair it must not replay.
  const [pairingChanged, setPairingChanged] = useState(false);
  const { copied, copy } = useCopyLink();

  const teamA = teams.find((t) => t.id === aId) ?? teams[0];
  const teamB = teams.find((t) => t.id === bId) ?? teams[1];
  const captainA = getCaptainByTeamId(teamA.id);
  const captainB = getCaptainByTeamId(teamB.id);
  const accentA = buildAccentVars(teamA.colors)["--accent"];
  const accentB = buildAccentVars(teamB.colors)["--accent"];
  const sharePath = matchupPath({ aId: teamA.id, bId: teamB.id });
  const curated = findCuratedBattle(battles, { aId: teamA.id, bId: teamB.id });

  /** Commit a new pairing to state and to the address bar (a fresh pairing drops any old seed). */
  const commit = (nextA: string, nextB: string) => {
    setAId(nextA);
    setBId(nextB);
    setPairingChanged(true);
    window.history.replaceState(null, "", matchupPath({ aId: nextA, bId: nextB }));
  };

  const select = (side: "a" | "b", id: string) =>
    side === "a" ? commit(id, teamB.id) : commit(teamA.id, id);

  const swap = () => commit(teamB.id, teamA.id);

  const share = () => copy(`${window.location.origin}${sharePath}`);

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:gap-8">
        <TeamPicker teams={teams} value={teamA.id} exclude={teamB.id} onChange={(id) => select("a", id)} label="Team A" />
        <TeamPicker teams={teams} value={teamB.id} exclude={teamA.id} onChange={(id) => select("b", id)} label="Team B" />
      </div>

      <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-8">
        <TeamSummary team={teamA} captain={captainA} align="right" />
        <span className="text-display-sm text-arena-smoke">VS</span>
        <TeamSummary team={teamB} captain={captainB} align="left" />
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={swap} className={cx(buttonStyles({ variant: "ghost", size: "sm" }), "gap-2")}>
          <ArrowLeftRight size={16} aria-hidden="true" />
          Swap sides
        </button>
        <button type="button" onClick={share} className={cx(buttonStyles({ variant: "ghost", size: "sm" }), "gap-2")}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Link copied" : "Copy link to this matchup"}</span>
        </button>
        {curated && (
          <Link href={`/battles/${curated.slug}`} className={cx(buttonStyles({ variant: "ghost", size: "sm" }), "gap-2")}>
            {curated.tagline}: full page
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="mt-6">
        <VerdictBanner teamA={teamA} teamB={teamB} accentA={accentA} accentB={accentB} />
      </div>

      <div className="mt-8">
        <Suspense fallback={null}>
          <MatchSimulator
            key={`${teamA.id}-${teamB.id}`}
            teamA={teamA}
            teamB={teamB}
            accentA={accentA}
            accentB={accentB}
            sharePath={sharePath}
            replayFromUrl={!pairingChanged}
          />
        </Suspense>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-md border border-arena-line bg-arena-charcoal p-6">
          <p className="text-label text-arena-mist">Shape of the matchup</p>
          <div className="mt-3">
            <RadarChart
              axes={RADAR_AXES}
              series={[
                { label: teamA.shortName, color: accentA, values: radarValues(teamA) },
                { label: teamB.shortName, color: accentB, values: radarValues(teamB) },
              ]}
            />
          </div>
          <div className="mt-2 flex justify-center gap-5 text-caption text-arena-mist">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentA }} />{teamA.shortName}</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentB }} />{teamB.shortName}</span>
          </div>
        </div>
        <OddsPanel key={`odds-${teamA.id}-${teamB.id}`} teamA={teamA} teamB={teamB} accentA={accentA} accentB={accentB} />
      </div>

      <div className="mt-8 flex flex-col gap-5">
        <ComparisonRow label="Overall" aValue={teamA.stats.overall} bValue={teamB.stats.overall} accentA={accentA} accentB={accentB} />
        <ComparisonRow label="Attack" aValue={teamA.stats.attack} bValue={teamB.stats.attack} accentA={accentA} accentB={accentB} />
        <ComparisonRow label="Midfield" aValue={teamA.stats.midfield} bValue={teamB.stats.midfield} accentA={accentA} accentB={accentB} />
        <ComparisonRow label="Defense" aValue={teamA.stats.defense} bValue={teamB.stats.defense} accentA={accentA} accentB={accentB} />
        <ComparisonRow
          label="Trophies"
          aValue={teamA.trophies}
          bValue={teamB.trophies}
          max={Math.max(teamA.trophies, teamB.trophies, 1)}
          accentA={accentA}
          accentB={accentB}
        />
      </div>
    </div>
  );
}
