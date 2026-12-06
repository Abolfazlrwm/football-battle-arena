import type { ReactNode } from "react";
import type {
  BattleCardModel,
  CaptainCardModel,
  CardCrest,
  LeagueCardModel,
  StatLine,
  TeamCardModel,
} from "@/lib/share-card";

/**
 * Social preview cards (1200×630), rendered by next/og. Satori supports a
 * subset of CSS: every element with more than one child must be a flex
 * container, and styles are inline. Content comes from the pure models in
 * src/lib/share-card.ts.
 */

const INK = "#f4f5f7";
const MIST = "#9aa0ac";
const SMOKE = "#5b6170";
const BG = "#07070a";
const LINE = "rgba(244,245,247,0.12)";

function Frame({ glows, children }: { glows: string[]; children: ReactNode }) {
  const [left = "#1e293b", right = left] = glows;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: BG,
        backgroundImage: `radial-gradient(circle at 12% 0%, ${left}55 0%, transparent 55%), radial-gradient(circle at 88% 100%, ${right}55 0%, transparent 55%)`,
        color: INK,
        fontFamily: "Body",
        padding: "56px 72px",
      }}
    >
      <div style={{ display: "flex", flex: 1, flexDirection: "column" }}>{children}</div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1px solid ${LINE}`,
          paddingTop: 22,
          fontSize: 22,
          color: MIST,
        }}
      >
        <span style={{ fontFamily: "Display", letterSpacing: 4, color: INK, fontSize: 26 }}>FOOTBALL BATTLE ARENA</span>
        <span>Simulated from the arena&apos;s own ratings</span>
      </div>
    </div>
  );
}

function Crest({ crest, size }: { crest: CardCrest; size: number }) {
  return (
    <div style={{ display: "flex", position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", top: 0, left: 0 }}>
        <path
          d="M50 4 L92 18 L92 52 C92 76 74 92 50 97 C26 92 8 76 8 52 L8 18 Z"
          fill={crest.fill}
          stroke={crest.stroke}
          strokeWidth="5"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size * 0.94,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Display",
          fontSize: size * 0.3,
          color: crest.ink,
        }}
      >
        {crest.initials}
      </div>
    </div>
  );
}

function Kicker({ children }: { children: ReactNode }) {
  return (
    <span style={{ fontSize: 26, letterSpacing: 5, textTransform: "uppercase", color: MIST }}>{children}</span>
  );
}

function Bars({ stats, accent, columns = 2 }: { stats: StatLine[]; accent: string; columns?: number }) {
  const width = columns === 2 ? 470 : 300;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "22px 40px" }}>
      {stats.map((stat) => (
        <div key={stat.label} style={{ display: "flex", flexDirection: "column", width }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: MIST }}>
            <span>{stat.label}</span>
            <span style={{ color: INK, fontWeight: 600 }}>{stat.value}</span>
          </div>
          <div style={{ display: "flex", height: 12, marginTop: 8, borderRadius: 6, background: "#1a1c22" }}>
            <div
              style={{
                display: "flex",
                width: `${Math.max(0, Math.min(100, stat.value))}%`,
                height: 12,
                borderRadius: 6,
                background: accent,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BattleCard({ model }: { model: BattleCardModel }) {
  const [a, b] = model.sides;
  const side = (s: typeof a) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 400 }}>
      <Crest crest={s.crest} size={190} />
      <span
        style={{
          fontFamily: "Display",
          fontSize: 72,
          marginTop: 18,
          textTransform: "uppercase",
          textAlign: "center",
          lineHeight: 1,
        }}
      >
        {s.name}
      </span>
      <span style={{ fontSize: 24, color: MIST, marginTop: 10 }}>
        {s.league} · Rating {s.overall}
      </span>
    </div>
  );
  return (
    <Frame glows={[a.crest.accent, b.crest.accent]}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Kicker>{model.kicker}</Kicker>
      </div>
      <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between" }}>
        {side(a)}
        <span style={{ fontFamily: "Display", fontSize: 120, color: SMOKE }}>VS</span>
        {side(b)}
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 22, fontSize: 28, color: INK }}>
        {model.verdict}
      </div>
    </Frame>
  );
}

export function TeamCard({ model }: { model: TeamCardModel }) {
  return (
    <Frame glows={[model.crest.accent]}>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <Crest crest={model.crest} size={200} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Kicker>{model.kicker}</Kicker>
          <span style={{ fontFamily: "Display", fontSize: 96, lineHeight: 1, marginTop: 10, textTransform: "uppercase" }}>
            {model.name}
          </span>
          <span style={{ fontSize: 26, color: MIST, marginTop: 12 }}>{model.detail}</span>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, alignItems: "center" }}>
        <Bars stats={model.stats} accent={model.crest.accent} />
      </div>
    </Frame>
  );
}

export function CaptainCard({ model }: { model: CaptainCardModel }) {
  return (
    <Frame glows={[model.crest.accent]}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 820 }}>
          <Kicker>{model.kicker}</Kicker>
          <span style={{ fontFamily: "Display", fontSize: 96, lineHeight: 1, marginTop: 10, textTransform: "uppercase" }}>
            {model.name}
          </span>
          <span style={{ fontSize: 26, color: MIST, marginTop: 12 }}>{model.detail}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Crest crest={model.crest} size={150} />
          <span style={{ fontFamily: "Display", fontSize: 64, marginTop: 8, color: model.crest.accent }}>{model.rating}</span>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1, alignItems: "center" }}>
        <Bars stats={model.stats} accent={model.crest.accent} columns={3} />
      </div>
    </Frame>
  );
}

export function LeagueCard({ model }: { model: LeagueCardModel }) {
  return (
    <Frame glows={model.crests.slice(0, 2).map((c) => c.accent)}>
      <Kicker>{model.kicker}</Kicker>
      <span style={{ fontFamily: "Display", fontSize: 110, lineHeight: 1, marginTop: 10, textTransform: "uppercase" }}>
        {model.name}
      </span>
      <span style={{ fontSize: 30, color: MIST, marginTop: 14 }}>
        {model.tagline} · Avg. rating {model.averageOverall}
      </span>
      <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 36 }}>
        {model.crests.map((crest) => (
          <Crest key={crest.initials + crest.fill} crest={crest} size={150} />
        ))}
      </div>
    </Frame>
  );
}

/** Fallback for an unknown slug — the route never 500s on a bad URL. */
export function GenericCard() {
  return (
    <Frame glows={["#334155", "#1e293b"]}>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "center" }}>
        <Kicker>Choose your team · enter the arena</Kicker>
        <span style={{ fontFamily: "Display", fontSize: 130, lineHeight: 1, marginTop: 16 }}>FOOTBALL BATTLE ARENA</span>
      </div>
    </Frame>
  );
}
