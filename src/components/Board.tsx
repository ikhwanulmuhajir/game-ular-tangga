import { BoardConfig, Player } from '../types';
import { getTileCoordinates } from '../utils/boardConfig';
import { getTileIllustration } from '../utils/tileIllustrations';
import { Compass, Sparkles, Trophy, Flag, HelpCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface BoardProps {
  config: BoardConfig;
  players: Player[];
  activePlayerIndex: number;
  highlightedTile?: number | null;
}

export const Board: React.FC<BoardProps> = ({
  config,
  players,
  activePlayerIndex,
  highlightedTile,
}) => {
  const { totalTiles, columns, rows, ladders, snakes, questionTiles } = config;

  // Build tile mapping
  const ladderStartMap = new Map<number, number>();
  ladders.forEach((l) => ladderStartMap.set(l.start, l.end));

  const snakeStartMap = new Map<number, number>();
  snakes.forEach((s) => snakeStartMap.set(s.start, s.end));

  const questionSet = new Set(questionTiles);

  // Group players by current position for offset
  const playersByTile = new Map<number, Player[]>();
  players.forEach((p) => {
    const list = playersByTile.get(p.position) || [];
    list.push(p);
    playersByTile.set(p.position, list);
  });

  // Generate array of tiles 1..totalTiles
  const tiles = Array.from({ length: totalTiles }, (_, i) => i + 1);

  return (
    <div className="relative w-full aspect-square max-w-[720px] mx-auto select-none rounded-2xl p-2.5 sm:p-3.5 bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden">
      {/* Background Cartography Contour Lines Effect */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, #38bdf8 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Grid container */}
      <div
        className="w-full h-full grid gap-1 sm:gap-1.5 relative z-10"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: rows }).map((_, rIdx) => {
          // rIdx 0 is top row
          const rowFromBottom = rows - 1 - rIdx;
          const isRowEvenFromBottom = rowFromBottom % 2 === 0;

          return Array.from({ length: columns }).map((_, cIdx) => {
            const colIndex = isRowEvenFromBottom ? cIdx : columns - 1 - cIdx;
            const tileNum = rowFromBottom * columns + colIndex + 1;

            const isLadderStart = ladderStartMap.has(tileNum);
            const isSnakeStart = snakeStartMap.has(tileNum);
            const isQuestion = questionSet.has(tileNum);
            const isFinish = tileNum === totalTiles;
            const isStart = tileNum === 1;
            const isHighlighted = highlightedTile === tileNum;

            // Tile background nuance
            const isEvenTile = (rowFromBottom + colIndex) % 2 === 0;

            let tileBg = isEvenTile ? 'bg-slate-900/90' : 'bg-slate-850/80';
            let borderColor = 'border-slate-800/80';

            if (isFinish) {
              tileBg = 'bg-gradient-to-br from-amber-600/30 to-amber-900/50';
              borderColor = 'border-amber-500/80';
            } else if (isStart) {
              tileBg = 'bg-gradient-to-br from-emerald-950/40 to-slate-900';
              borderColor = 'border-emerald-600/60';
            } else if (isLadderStart) {
              tileBg = 'bg-gradient-to-br from-emerald-950/30 to-slate-900';
              borderColor = 'border-emerald-500/50';
            } else if (isSnakeStart) {
              tileBg = 'bg-gradient-to-br from-rose-950/30 to-slate-900';
              borderColor = 'border-rose-500/50';
            } else if (isQuestion) {
              tileBg = 'bg-gradient-to-br from-sky-950/30 to-slate-900';
              borderColor = 'border-sky-500/40';
            }

            if (isHighlighted) {
              borderColor = 'border-amber-400 ring-2 ring-amber-400/50';
            }

            const illustration = getTileIllustration(tileNum, isLadderStart, isSnakeStart, isQuestion);

            return (
              <div
                key={tileNum}
                data-tile={tileNum}
                className={`relative group flex flex-col justify-between p-1 sm:p-1.5 rounded-lg border transition-all duration-300 ${tileBg} ${borderColor}`}
              >
                {/* Header: Tile number + subtle badge */}
                <div className="flex items-center justify-between w-full leading-none z-10">
                  <span
                    className={`text-[9px] sm:text-xs font-bold font-mono ${
                      isFinish
                        ? 'text-amber-400'
                        : isStart
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {tileNum}
                  </span>

                  {isFinish && (
                    <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 animate-pulse" />
                  )}
                  {isStart && (
                    <Flag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                  )}
                  {isQuestion && !isFinish && !isStart && (
                    <span className="flex items-center gap-0.5 text-[8px] text-sky-400 font-semibold" title="Kotak Soal Geografi">
                      <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </span>
                  )}
                </div>

                {/* Center: Minimalist Geography Illustration & Micro-Label */}
                <div className="flex flex-col items-center justify-center my-auto z-10 text-center select-none overflow-hidden">
                  <div className="transition-transform duration-200 group-hover:scale-110 text-slate-300/80">
                    {illustration.icon}
                  </div>
                  <span className="text-[7px] sm:text-[8px] font-medium tracking-tight text-slate-400/80 leading-none mt-0.5 truncate max-w-full">
                    {illustration.label}
                  </span>
                </div>

                {/* Bottom: Special ladder / snake indicators */}
                <div className="flex items-center justify-center z-10">
                  {isLadderStart && (
                    <div className="flex items-center gap-0.5 text-[7px] sm:text-[9px] font-bold text-emerald-400 bg-emerald-950/90 px-1 py-0.5 rounded border border-emerald-850">
                      <ArrowUpRight className="w-2.5 h-2.5" />
                      <span>Ke {ladderStartMap.get(tileNum)}</span>
                    </div>
                  )}

                  {isSnakeStart && (
                    <div className="flex items-center gap-0.5 text-[7px] sm:text-[9px] font-bold text-rose-400 bg-rose-950/90 px-1 py-0.5 rounded border border-rose-850">
                      <ArrowDownRight className="w-2.5 h-2.5" />
                      <span>Ke {snakeStartMap.get(tileNum)}</span>
                    </div>
                  )}

                  {isFinish && (
                    <span className="text-[7px] sm:text-[9px] font-black uppercase text-amber-300 tracking-wider">
                      FINISH
                    </span>
                  )}
                </div>
              </div>
            );

          });
        })}
      </div>

      {/* SVG Overlay for Ladders and Snakes */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-20 p-2.5 sm:p-3.5"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="ladderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="snakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="50%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glowRed" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Draw Ladders */}
        {ladders.map((ladder, idx) => {
          const from = getTileCoordinates(ladder.start, totalTiles, columns);
          const to = getTileCoordinates(ladder.end, totalTiles, columns);

          // Vector math for parallel ladder rails
          const dx = to.xPercent - from.xPercent;
          const dy = to.yPercent - from.yPercent;
          const len = Math.sqrt(dx * dx + dy * dy);
          if (len === 0) return null;

          const railOffset = 1.2; // separation distance
          const px = (-dy / len) * railOffset;
          const py = (dx / len) * railOffset;

          const numRungs = Math.max(3, Math.floor(len / 4.5));

          return (
            <g key={`ladder-${idx}`} opacity="0.88">
              {/* Left Rail */}
              <line
                x1={from.xPercent + px}
                y1={from.yPercent + py}
                x2={to.xPercent + px}
                y2={to.yPercent + py}
                stroke="#34d399"
                strokeWidth="0.8"
                strokeLinecap="round"
              />
              {/* Right Rail */}
              <line
                x1={from.xPercent - px}
                y1={from.yPercent - py}
                x2={to.xPercent - px}
                y2={to.yPercent - py}
                stroke="#34d399"
                strokeWidth="0.8"
                strokeLinecap="round"
              />

              {/* Rungs */}
              {Array.from({ length: numRungs }).map((_, rIdx) => {
                const t = (rIdx + 1) / (numRungs + 1);
                const rx = from.xPercent + dx * t;
                const ry = from.yPercent + dy * t;
                return (
                  <line
                    key={`rung-${rIdx}`}
                    x1={rx + px}
                    y1={ry + py}
                    x2={rx - px}
                    y2={ry - py}
                    stroke="#a7f3d0"
                    strokeWidth="0.7"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          );
        })}

        {/* Draw Snakes */}
        {snakes.map((snake, idx) => {
          const head = getTileCoordinates(snake.start, totalTiles, columns);
          const tail = getTileCoordinates(snake.end, totalTiles, columns);

          // Curve points for sinuous snake body
          const midX = (head.xPercent + tail.xPercent) / 2;
          const midY = (head.yPercent + tail.yPercent) / 2;
          const offset = (idx % 2 === 0 ? 1 : -1) * 6;

          const pathD = `M ${head.xPercent} ${head.yPercent} Q ${midX + offset} ${midY - offset} ${tail.xPercent} ${tail.yPercent}`;

          return (
            <g key={`snake-${idx}`}>
              {/* Snake Body Outline for Contrast */}
              <path
                d={pathD}
                fill="none"
                stroke="#450a0a"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Snake Gradient Body */}
              <path
                d={pathD}
                fill="none"
                stroke="url(#snakeGrad)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray="1.5 0.8"
                opacity="0.95"
              />
              {/* Snake Head Dot */}
              <circle
                cx={head.xPercent}
                cy={head.yPercent}
                r="1.6"
                fill="#dc2626"
                stroke="#fef08a"
                strokeWidth="0.4"
              />
              {/* Snake Tail Dot */}
              <circle
                cx={tail.xPercent}
                cy={tail.yPercent}
                r="0.8"
                fill="#f97316"
              />
            </g>
          );
        })}
      </svg>

      {/* Players Pawns Overlay */}
      <div className="absolute inset-0 pointer-events-none z-30 p-2.5 sm:p-3.5">
        {players.map((player, pIdx) => {
          const coords = getTileCoordinates(player.position, totalTiles, columns);
          const sameTilePlayers = playersByTile.get(player.position) || [];
          const playerIdxInTile = sameTilePlayers.findIndex((p) => p.id === player.id);

          // Offset slightly if multiple players occupy same tile
          const totalInTile = sameTilePlayers.length;
          const offsetX = totalInTile > 1 ? (playerIdxInTile - (totalInTile - 1) / 2) * 1.8 : 0;
          const offsetY = totalInTile > 1 ? (playerIdxInTile % 2 === 0 ? -1.2 : 1.2) : 0;

          const isActive = pIdx === activePlayerIndex;

          return (
            <div
              key={player.id}
              className="absolute transition-all duration-500 ease-out flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${coords.xPercent + offsetX}%`,
                top: `${coords.yPercent + offsetY}%`,
              }}
            >
              <div
                className={`relative flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full shadow-lg border-2 transition-transform duration-300 ${
                  isActive
                    ? 'scale-115 ring-4 ring-amber-400/60 z-20'
                    : 'scale-95 opacity-90 z-10'
                }`}
                style={{
                  backgroundColor: player.color,
                  borderColor: '#ffffff',
                }}
              >
                <span className="text-xs sm:text-sm leading-none drop-shadow">
                  {player.avatarIcon}
                </span>

                {isActive && (
                  <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
