import { useId } from "react";
import { isFaceUp, type Card, type CardView, type DeckColor } from "../../../net";
import { CARD_HEIGHT, CARD_WIDTH, isUpsideDown, pipLayout } from "../cards/pipLayout";
import { SuitShape } from "../cards/SuitShape";

interface Props {
  /** A card face up, or only its deck when it is face down. */
  card: CardView;
  small?: boolean;
  showBack?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const ranks: Record<number, string> = { 1: "A", 11: "J", 12: "Q", 13: "K" };
const rankNames: Record<number, string> = { 1: "Ace", 11: "Jack", 12: "Queen", 13: "King" };

function rankLabel(value: number): string {
  return ranks[value] ?? String(value);
}

function isRed(card: Card): boolean {
  return card.suit === "hearts" || card.suit === "diamonds";
}

/** Back colours by deck: the field and the lattice drawn over it. */
const backs: Record<DeckColor, { field: string; lattice: string; frame: string }> = {
  red: { field: "#8a2a24", lattice: "#a8433b", frame: "#e2c27a" },
  blue: { field: "#1f4a7f", lattice: "#3565a3", frame: "#e2c27a" },
  black: { field: "#1d1d20", lattice: "#3b3b41", frame: "#d9b45f" },
  white: { field: "#fdfcf8", lattice: "#d3cdbf", frame: "#9c8a5e" },
};

/** One corner: the rank and, under it, its suit. The bottom corner is the same turned round. */
function CornerIndex({ card }: Readonly<{ card: Card }>) {
  const label = rankLabel(card.value);
  return (
    <>
      <text
        x={7}
        y={12.5}
        textAnchor="middle"
        fontSize={label.length > 1 ? 11 : 13}
        letterSpacing={label.length > 1 ? -1 : 0}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {label}
      </text>
      <SuitShape suit={card.suit} x={7} y={19.5} size={7} />
    </>
  );
}

function Face({ card }: Readonly<{ card: Card }>) {
  const court = card.value >= 11;
  return (
    <g style={{ fill: isRed(card) ? "var(--color-card-red)" : "var(--color-card-black)" }}>
      <rect
        x={0.5}
        y={0.5}
        width={CARD_WIDTH - 1}
        height={CARD_HEIGHT - 1}
        rx={3.5}
        style={{ fill: "var(--color-card-face)", stroke: "rgb(0 0 0 / 0.18)", strokeWidth: 0.6 }}
      />
      <CornerIndex card={card} />
      <g transform={`rotate(180 ${CARD_WIDTH / 2} ${CARD_HEIGHT / 2})`}>
        <CornerIndex card={card} />
      </g>

      {card.value === 1 && <SuitShape suit={card.suit} x={25} y={35} size={20} />}

      {pipLayout(card.value).map((pip, i) => (
        <SuitShape key={i} suit={card.suit} x={pip[0]} y={pip[1]} size={7.5} upsideDown={isUpsideDown(pip)} />
      ))}

      {court && (
        <>
          <rect
            x={14}
            y={13}
            width={22}
            height={44}
            rx={2}
            style={{ fill: isRed(card) ? "#f3e1d3" : "#e9e3d3", stroke: "var(--color-brand-shade)", strokeWidth: 0.7 }}
          />
          <rect
            x={15.8}
            y={14.8}
            width={18.4}
            height={40.4}
            rx={1.2}
            style={{ fill: "none", stroke: "var(--color-brand-shade)", strokeWidth: 0.3 }}
          />
          <text x={25} y={42} textAnchor="middle" fontSize={20} style={{ fontFamily: "var(--font-display)" }}>
            {rankLabel(card.value)}
          </text>
          <SuitShape suit={card.suit} x={25} y={22} size={6.5} />
          <SuitShape suit={card.suit} x={25} y={50} size={6.5} upsideDown />
        </>
      )}
    </g>
  );
}

function Back({ deck }: Readonly<{ deck: DeckColor }>) {
  // Every back has its own pattern, so ids may not clash between the cards on the page.
  const patternId = `lattice-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const colors = backs[deck] ?? backs.red;
  return (
    <>
      <defs>
        <pattern id={patternId} width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H4M0 0V4" style={{ stroke: colors.lattice, strokeWidth: 0.9 }} />
        </pattern>
      </defs>
      <rect
        x={0.5}
        y={0.5}
        width={CARD_WIDTH - 1}
        height={CARD_HEIGHT - 1}
        rx={3.5}
        style={{ fill: colors.field, stroke: "rgb(0 0 0 / 0.25)", strokeWidth: 0.6 }}
      />
      <rect x={4} y={4} width={42} height={62} rx={2} style={{ fill: `url(#${patternId})` }} />
      <rect x={4} y={4} width={42} height={62} rx={2} style={{ fill: "none", stroke: colors.frame, strokeWidth: 0.8 }} />
      <ellipse cx={25} cy={35} rx={9} ry={12} style={{ fill: colors.field, stroke: colors.frame, strokeWidth: 0.8 }} />
      <text
        x={25}
        y={40.5}
        textAnchor="middle"
        fontSize={15}
        style={{ fill: colors.frame, fontFamily: "var(--font-display)" }}
      >
        T
      </text>
    </>
  );
}

/**
 * A playing card, drawn in SVG: no images to download, sharp at every size.
 * The corners carry rank and suit large enough to read when cards overlap.
 */
export default function PlayingCard({ card, small = false, showBack = false, className = "", style }: Readonly<Props>) {
  const face = !showBack && isFaceUp(card) ? card : null;

  const sizeClasses = small
    ? "w-14 sm:w-16 md:w-20" // 56px -> 64px -> 80px
    : "w-16 sm:w-20 md:w-24 lg:w-28"; // 64px -> 80px -> 96px -> 112px

  const label = face ? `${rankNames[face.value] ?? face.value} of ${face.suit}` : `Card back, ${card.deck} deck`;

  return (
    <span
      className={`relative block ${sizeClasses} aspect-[5/7] select-none touch-none drop-shadow-md ${className}`}
      style={style}
      draggable={false}
    >
      <svg
        viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}
        className="pointer-events-none block h-full w-full"
        role="img"
        aria-label={label}
      >
        {face ? <Face card={face} /> : <Back deck={card.deck} />}
      </svg>
    </span>
  );
}
