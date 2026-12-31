import SectionHeader from "@/components/SectionHeader";

interface Game {
  emoji: string;
  title: string;
  description: string;
  color: string;
}

const upcomingGames: Game[] = [
  {
    emoji: "🍹",
    title: "Tony Negroni — Bartender Mode",
    description: "Mix cocktails under pressure. Don't spill.",
    color: "#e63030",
  },
  {
    emoji: "🏃",
    title: "Tortellini Kitchen Runner",
    description: "Infinite runner. Dodge the bad pasta. Collect the good stuff.",
    color: "#ffd700",
  },
  {
    emoji: "🖌️",
    title: "Graffiti Wall Art Maker",
    description: "Design your own GP tag. Show off in the gallery.",
    color: "#ff6b1a",
  },
  {
    emoji: "📱",
    title: "QR Scavenger Hunt",
    description: "Hidden QR codes around the restaurant. Find them all. Win stuff.",
    color: "#ffd700",
  },
];

function GameCard({ game }: { game: Game }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-0.5"
    >
      {/* Locked overlay */}
      <div className="absolute top-3 right-3 flex items-center gap-1">
        <span
          className="text-[10px] font-[family-name:var(--font-oswald)] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
          style={{ background: "rgba(42,42,42,0.9)", color: "#f5f5f5", border: "1px solid #3a3a3a" }}
        >
          🔒 Coming Soon
        </span>
      </div>

      {/* Game icon */}
      <div
        className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
        style={{ background: `${game.color}15`, border: `1px solid ${game.color}30` }}
      >
        {game.emoji}
      </div>

      {/* Info */}
      <div>
        <h3
          className="font-[family-name:var(--font-oswald)] font-bold uppercase tracking-wide text-[#f5f5f5] text-base leading-tight mb-1"
        >
          {game.title}
        </h3>
        <p className="text-[#f5f5f5]/50 text-xs font-[family-name:var(--font-inter)] leading-relaxed">
          {game.description}
        </p>
      </div>

      {/* Locked button */}
      <div
        className="mt-auto py-2 px-4 rounded-full text-center font-[family-name:var(--font-oswald)] font-semibold uppercase tracking-wider text-xs border border-[#2a2a2a] text-[#f5f5f5]/30 cursor-not-allowed select-none"
      >
        Loading...
      </div>

      {/* Color glow */}
      <div
        className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full pointer-events-none opacity-20"
        style={{ background: game.color, filter: "blur(20px)" }}
      />
    </div>
  );
}

// Every live game gets the same card: a 1200x630 picture, a line about it and a button.
interface ArcadeGame {
  href: string;
  image: string;
  title: string;
  description: string;
  action: string;
  badge: string;
  color: string;
}

const arcadeGames: ArcadeGame[] = [
  {
    href: "/games/pasta-bowl",
    image: "/pasta-bowl/card.jpg",
    title: "Build Your Own Pasta Bowl",
    description:
      "Pick your pasta, sauce and toppings. See it, save it, then come in and eat it.",
    action: "Start Building →",
    badge: "NEW",
    color: "#ff6b1a",
  },
  {
    href: "/games/meatball-bash",
    image: "/meatball-bash/card.jpg",
    title: "Meatball Bash",
    description:
      "Toss the meatball. Smack it down the counter. See how far it goes.",
    action: "Play Now →",
    badge: "NEW",
    color: "#3ecf6a",
  },
  {
    href: "/games/tictactoe",
    image: "/images/game-assets/tictac-pasta-card.jpg",
    title: "Tic-Tac Pasta",
    description:
      "A classic game with a pasta twist. Bowtie vs. Ravioli. Challenge the AI or play with a friend.",
    action: "Play Now →",
    badge: "LIVE",
    color: "#ffd700",
  },
  {
    href: "/games/trivia",
    image: "/images/game-assets/pasta-trivia-card.jpg",
    title: "Pasta Trivia",
    description:
      "10 questions. Pasta facts and GP deep cuts. How much do you actually know? Prove it.",
    action: "Play Now →",
    badge: "LIVE",
    color: "#ff5a3c",
  },
];

function ArcadeGameCard({ game }: { game: ArcadeGame }) {
  return (
    <a
      href={game.href}
      className="relative overflow-hidden rounded-2xl border-2 bg-[#1a1a1a] flex flex-col transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      style={{ borderColor: game.color }}
    >
      <img
        src={game.image}
        alt=""
        width={1200}
        height={630}
        loading="lazy"
        className="w-full h-auto"
      />

      {/* Badge */}
      <span
        className="absolute top-3 left-3 text-[10px] font-[family-name:var(--font-oswald)] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
        style={{ background: "#0d0d0d", color: "#f5f5f5", border: `1px solid ${game.color}` }}
      >
        ✨ {game.badge}
      </span>

      <div className="flex-1 flex flex-col gap-3 p-6 text-center">
        <h3 className="font-[family-name:var(--font-oswald)] font-bold uppercase tracking-wide text-[#f5f5f5] text-xl leading-tight">
          {game.title}
        </h3>
        <p className="text-[#f5f5f5]/70 text-sm font-[family-name:var(--font-inter)] leading-relaxed mb-1">
          {game.description}
        </p>

        {/* Play button */}
        <span
          className="mt-auto py-3 px-6 rounded-full font-[family-name:var(--font-oswald)] font-bold uppercase tracking-wider text-sm text-[#0d0d0d]"
          style={{ background: game.color }}
        >
          {game.action}
        </span>
      </div>
    </a>
  );
}

export default function GamesSection() {
  return (
    <section id="games" className="gp-section" style={{ backgroundColor: "#0f0f0f" }}>
      <div className="max-w-5xl mx-auto">
        <SectionHeader
          center
          eyebrow="The Arcade"
          title="Games"
          subtitle="The Pasta Life Arcade is open. Four games live, more incoming."
        />

        {/* Live games — Featured */}
        <div className="mb-8">
          <p className="text-[#f5f5f5]/40 text-xs font-[family-name:var(--font-oswald)] uppercase tracking-widest mb-3">
            ▶ NOW PLAYING
          </p>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-stretch">
            {arcadeGames.map((game) => (
              <ArcadeGameCard key={game.href} game={game} />
            ))}
          </div>
        </div>

        {/* Game cards grid */}
        <div>
          <p className="text-[#f5f5f5]/40 text-xs font-[family-name:var(--font-oswald)] uppercase tracking-widest mb-3">
            COMING SOON
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingGames.map((game) => (
              <GameCard key={game.title} game={game} />
            ))}
          </div>
        </div>

        {/* Coming soon note */}
        <div className="mt-8 text-center">
          <p className="text-[#f5f5f5]/30 text-xs font-[family-name:var(--font-inter)]">
            Earn GPC rewards by playing. Stay tuned.
          </p>
        </div>
      </div>

      <div className="mt-16 h-px max-w-5xl mx-auto" style={{ background: "linear-gradient(90deg, transparent, #2a2a2a, transparent)" }} />
    </section>
  );
}
