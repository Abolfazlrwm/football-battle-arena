"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { FastForward, Link2, Play, Shuffle, Trophy } from "lucide-react";
import type { Team } from "@/types";
import {
  buildBracket, champion, nextRoundIndex, playNextRound, roundName, winnerOf,
  type Bracket, type FieldSize, type SeedingMode, type Tie,
} from "@/lib/tournament";
import { buildAccentVars } from "@/lib/color";
import { isSeedValue, mulberry32, randomSeed, type Rng } from "@/lib/rng";
import { useCopyLink } from "@/lib/use-copy-link";
import { TeamLogo } from "@/components/teams/team-logo";
import { buttonStyles } from "@/components/ui/button";
import { cx } from "@/lib/cx";

function scoreLine(tie: Tie, side: "a" | "b") {
  const r = tie.result;
  if (!r) return "";
  const goals = side === "a" ? r.teamAGoals : r.teamBGoals;
  const et = r.extraTime ? (side === "a" ? r.extraTime.a : r.extraTime.b) : 0;
  return String(goals + et);
}

function TieCard({ tie }: { tie: Tie }) {
  const winner = winnerOf(tie);
  const r = tie.result;
  const tag = r?.penalties
    ? `Pens ${r.penalties.a}–${r.penalties.b}`
    : r?.extraTime
      ? "After extra time"
      : null;

  const row = (team: Team | null, side: "a" | "b") => (
    <div
      className={cx(
        "flex items-center gap-2.5 px-3 py-2",
        winner && team && winner.id !== team.id && "opacity-45"
      )}
    >
      {team ? <TeamLogo team={team} size={22} /> : <span className="h-[22px] w-[22px] rounded-full bg-arena-charcoal-raised" />}
      <span className={cx("flex-1 truncate text-body-sm", winner?.id === team?.id ? "font-semibold text-arena-fog" : "text-arena-mist")}>
        {team ? team.shortName : "TBD"}
      </span>
      <span className="w-5 text-right text-body-sm tabular-nums text-arena-fog">{scoreLine(tie, side)}</span>
    </div>
  );

  return (
    <div className="overflow-hidden rounded-md border border-arena-line bg-arena-charcoal">
      {row(tie.a, "a")}
      <div className="border-t border-arena-line" />
      {row(tie.b, "b")}
      {tag && <p className="border-t border-arena-line px-3 py-1 text-caption text-arena-smoke">{tag}</p>}
    </div>
  );
}

/**
 * Single-elimination cup: draw a field, play round by round (or all at
 * once), crown a champion. Every visit draws its own seed, and one RNG
 * stream runs the whole tournament — draw and results alike — so the
 * ?seed= URL of a completed cup replays it exactly, all the way to the
 * same champion.
 */
export function ArenaCup({ teams }: { teams: Team[] }) {
  const searchParams = useSearchParams();
  const [seed, setSeed] = useState<number>(() =>
    isSeedValue(searchParams.get("seed")) ? Number(searchParams.get("seed")) : randomSeed()
  );
  const [size, setSize] = useState<FieldSize>(() => (searchParams.get("field") === "8" ? 8 : 16));
  const [mode, setMode] = useState<SeedingMode>(() =>
    searchParams.get("draw") === "random" ? "random" : "rating"
  );
  // One stream per cup run: draw + every round advance draws from it.
  // The generator itself is state — reading/writing it during render
  // would break the refs rules, and it's only ever touched in handlers.
  const [rng, setRng] = useState<Rng>(() => mulberry32(seed));
  const [bracket, setBracket] = useState<Bracket>(() => buildBracket(teams, size, mode, mulberry32(seed)));
  const { copied, copy } = useCopyLink();

  /** Re-draw the field from the current seed (fresh stream, same seed). */
  const redraw = (nextSize = size, nextMode = mode) => {
    const fresh = mulberry32(seed);
    setSize(nextSize);
    setMode(nextMode);
    setRng(fresh);
    setBracket(buildBracket(teams, nextSize, nextMode, mulberry32(seed)));
  };

  const newDraw = () => {
    const nextSeed = randomSeed();
    setSeed(nextSeed);
    setRng(mulberry32(nextSeed));
    setBracket(buildBracket(teams, size, mode, mulberry32(nextSeed)));
  };

  const upcoming = nextRoundIndex(bracket);
  const winner = champion(bracket);
  const accent = winner ? buildAccentVars(winner.colors)["--accent"] : undefined;

  const playAll = () => {
    let b = bracket;
    while (nextRoundIndex(b) !== -1) b = playNextRound(b, rng);
    setBracket(b);
  };

  const copyCupLink = () =>
    copy(`${window.location.origin}/tournament?seed=${seed}&field=${size}&draw=${mode}`);

  const chip = (active: boolean) =>
    cx("rounded-sm border px-3.5 py-2 text-body-sm transition-colors", active
      ? "border-accent bg-arena-charcoal-raised text-arena-fog"
      : "border-arena-line text-arena-mist hover:text-arena-fog");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2" role="group" aria-label="Field size">
          {([8, 16] as FieldSize[]).map((n) => (
            <button key={n} type="button" className={chip(size === n)} onClick={() => redraw(n, mode)}>
              {n} teams
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Seeding">
          <button type="button" className={chip(mode === "rating")} onClick={() => redraw(size, "rating")}>
            Seeded by rating
          </button>
          <button type="button" className={chip(mode === "random")} onClick={() => redraw(size, "random")}>
            Random draw
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" disabled={upcoming === -1} onClick={() => setBracket(playNextRound(bracket, rng))} className={cx(buttonStyles({ variant: "primary" }), "gap-2")}>
          <Play size={18} />
          {upcoming === -1 ? "Cup complete" : `Play ${roundName(bracket[upcoming].length * 2)}`}
        </button>
        <button type="button" disabled={upcoming === -1} onClick={playAll} className={cx(buttonStyles({ variant: "secondary" }), "gap-2")}>
          <FastForward size={18} /> Play all
        </button>
        <button type="button" onClick={newDraw} className={cx(buttonStyles({ variant: "ghost" }), "gap-2")}>
          <Shuffle size={18} /> New draw
        </button>
      </div>

      {winner && (
        <div
          className="mt-6 flex flex-col items-center gap-2 rounded-lg border border-arena-line bg-arena-charcoal px-6 py-8 text-center"
          style={{ boxShadow: `0 0 60px -20px ${accent}` }}
        >
          <Trophy size={26} className="text-arena-fog" aria-hidden="true" />
          <TeamLogo team={winner} size={96} className="drop-shadow-[0_8px_24px_rgba(0,0,0,0.6)]" />
          <p className="text-label text-arena-mist">Arena Cup champions</p>
          <p className="text-display-lg uppercase">{winner.name}</p>
        </div>
      )}

      {winner && (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={copyCupLink}
            className="flex items-center gap-1.5 text-caption text-arena-mist underline decoration-arena-line-strong underline-offset-4 transition-colors hover:text-arena-fog"
          >
            <Link2 size={14} aria-hidden="true" />
            {copied ? "Link copied — anyone can replay this cup" : `Copy cup link (draw #${seed})`}
          </button>
        </div>
      )}

      <div className="mt-8 overflow-x-auto pb-4">
        <div className="flex min-w-max gap-6">
          {bracket.map((round, r) => (
            <section key={r} aria-label={roundName(round.length * 2)} className="flex w-56 flex-col">
              <h3 className="mb-3 text-label text-arena-mist">{roundName(round.length * 2)}</h3>
              <div className="flex flex-1 flex-col justify-around gap-3">
                {round.map((tie) => (
                  <TieCard key={tie.id} tie={tie} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <p className="mt-2 text-caption text-arena-smoke">
        Every match is simulated from the arena&rsquo;s own ratings, with extra time and penalties if level — not real fixtures or results.
      </p>
    </div>
  );
}
