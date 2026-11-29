"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Link2, Play, RotateCcw, Trophy } from "lucide-react";
import type { Team } from "@/types";
import { simulateSeason, type TableRow } from "@/lib/league";
import { isSeedValue, mulberry32, randomSeed } from "@/lib/rng";
import { useCopyLink } from "@/lib/use-copy-link";
import { TeamLogo } from "@/components/teams/team-logo";
import { buttonStyles } from "@/components/ui/button";
import { cx } from "@/lib/cx";

/**
 * Plays a full home-and-away season between the league's clubs and shows
 * the table. Every run draws from a seeded stream (a fresh seed per visit,
 * or the ?seed= from a shared link), so a finished table is reproducible:
 * the copy-link URL replays the exact same season.
 */
export function SeasonSimulator({
  teams,
  leagueName,
  sharePath,
}: {
  teams: Team[];
  leagueName: string;
  /** Canonical page of this league — enables the shareable-table link. */
  sharePath?: string;
}) {
  const searchParams = useSearchParams();
  const [seed, setSeed] = useState<number>(() =>
    isSeedValue(searchParams.get("seed")) ? Number(searchParams.get("seed")) : randomSeed()
  );
  const [table, setTable] = useState<TableRow[] | null>(null);
  const rngRef = useRef(mulberry32(seed));
  const { copied, copy } = useCopyLink();
  const champion = table?.[0]?.team;

  function run() {
    rngRef.current = mulberry32(seed);
    setTable(simulateSeason(teams, rngRef.current));
  }

  function rerun() {
    const fresh = randomSeed();
    setSeed(fresh);
    rngRef.current = mulberry32(fresh);
    setTable(simulateSeason(teams, rngRef.current));
  }

  const copyTableLink = () =>
    copy(`${window.location.origin}${sharePath ?? ""}?seed=${seed}`);

  return (
    <div className="rounded-md border border-arena-line bg-arena-charcoal p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-label text-arena-mist">Season Simulator</p>
          <p className="mt-1 text-body-sm text-arena-mist">
            A home-and-away season between these {teams.length} clubs ({teams.length * (teams.length - 1)} matches).
          </p>
        </div>
        <button
          type="button"
          onClick={() => (table ? rerun() : run())}
          className={cx(buttonStyles({ variant: "primary" }), "gap-2")}
        >
          {table ? <RotateCcw size={18} /> : <Play size={18} />}
          {table ? "Simulate Again" : "Simulate Season"}
        </button>
      </div>

      {table && champion && (
        <>
          <div className="mt-5 flex items-center gap-3 rounded-md bg-arena-charcoal-raised px-4 py-3">
            <Trophy size={20} className="text-arena-fog" aria-hidden="true" />
            <TeamLogo team={champion} size={32} />
            <p className="text-body font-semibold text-arena-fog">{champion.name}</p>
            <p className="text-body-sm text-arena-mist">{leagueName} champions</p>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left">
              <thead>
                <tr className="border-b border-arena-line text-label text-arena-mist">
                  {["#", "Team", "P", "W", "D", "L", "GD", "Pts"].map((h) => (
                    <th key={h} className="py-2 pr-3 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.map((row, i) => (
                  <tr key={row.team.id} className="border-b border-arena-line last:border-b-0">
                    <td className="py-2.5 pr-3 text-body-sm text-arena-mist">{i + 1}</td>
                    <td className="py-2.5 pr-3">
                      <span className="flex items-center gap-2.5 text-body-sm text-arena-fog">
                        <TeamLogo team={row.team} size={22} />
                        {row.team.shortName}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-body-sm text-arena-mist">{row.played}</td>
                    <td className="py-2.5 pr-3 text-body-sm text-arena-mist">{row.won}</td>
                    <td className="py-2.5 pr-3 text-body-sm text-arena-mist">{row.drawn}</td>
                    <td className="py-2.5 pr-3 text-body-sm text-arena-mist">{row.lost}</td>
                    <td className="py-2.5 pr-3 text-body-sm text-arena-mist">
                      {row.gf - row.ga > 0 ? "+" : ""}
                      {row.gf - row.ga}
                    </td>
                    <td className="py-2.5 pr-3 text-body-sm font-semibold text-arena-fog">{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {sharePath && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={copyTableLink}
                className="flex items-center gap-1.5 text-caption text-arena-mist underline decoration-arena-line-strong underline-offset-4 transition-colors hover:text-arena-fog"
              >
                <Link2 size={14} aria-hidden="true" />
                {copied ? "Link copied — anyone can replay this season" : `Copy table link (season #${seed})`}
              </button>
            </div>
          )}
        </>
      )}
      <p className="mt-4 text-caption text-arena-smoke">
        A simulated season from the arena&rsquo;s ratings — not a real fixture list or table.
      </p>
    </div>
  );
}
