import React, { useEffect, useRef, useState } from "react";
import { Box, VStack, Text, HStack, Tooltip } from "@chakra-ui/react";

interface EmotionStats {
  happy: number;
  sad: number;
  angry: number;
  surprised: number;
  disappointed: number;
  total: number;
}

interface Props {
  stats: EmotionStats;
  compact?: boolean;
  height?: number;
  title?: string;
  showCounts?: boolean;
  containerWidth?: number;   // ⭐ NEW PROP
}

const EMOTIONS = ["happy", "surprised", "sad", "disappointed", "angry"] as const;

const EMOJI: Record<string, string> = {
  happy: "😄",
  sad: "😢",
  angry: "😡",
  surprised: "😲",
  disappointed: "😞",
};

const GRADIENT: Record<string, string> = {
  happy: "linear-gradient(180deg, #9AE6B4, #38A169)",
  sad: "linear-gradient(180deg, #B794F4, #553C9A)",
  angry: "linear-gradient(180deg, #FEB2B2, #E53E3E)",
  surprised: "linear-gradient(180deg, #90CDF4, #3182CE)",
  disappointed: "linear-gradient(180deg, #F6E05E, #D69E2E)",
};

const EmotionGraph: React.FC<Props> = ({
  stats,
  compact,
  height,
  title,
  showCounts = true,
  containerWidth,
}) => {
  const waterRefs = useRef<HTMLDivElement[]>([]);
  const [prevStats, setPrevStats] = useState(stats);
  const [maxEmotion, setMaxEmotion] = useState<string>("happy");

  const maxValue = Math.max(
    stats.happy,
    stats.sad,
    stats.angry,
    stats.surprised,
    stats.disappointed,
    1
  );

  useEffect(() => {
    const max = EMOTIONS.reduce((m, e) => (stats[e] > stats[m] ? e : m));
    setMaxEmotion(max);
  }, [stats]);

  const waterHeight = height ?? (compact ? 65 : 120);
  const stackHeight = compact ? "150px" : "240px";
  const emojiSize = compact ? 22 : 28;

  const doSplash = (i: number) => {
    const fill = waterRefs.current[i];
    if (!fill) return;

    const drop = document.createElement("div");
    drop.className = "splash";
    fill.appendChild(drop);
    setTimeout(() => drop.remove(), 700);
  };

  useEffect(() => {
    EMOTIONS.forEach((e, i) => {
      if (prevStats[e] !== stats[e]) doSplash(i);
    });

    setPrevStats({ ...stats });

    EMOTIONS.forEach((e, i) => {
      const el = waterRefs.current[i];
      if (!el) return;

      const percent = (stats[e] / maxValue) * 100;
      el.style.height = `${percent}%`;
    });
  }, [stats]);

  return (
    <Box
      position="relative"
      bg="white"
      p={compact ? 2 : 5}
      borderRadius="lg"
      border="1px solid #E2E8F0"
      boxShadow="sm"
      overflow="hidden"
      w="100%"
      sx={{
        backgroundImage: `
          linear-gradient(to top, rgba(0,0,0,0.10) 1px, transparent 1px),
          linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px)
        `,
        backgroundSize: "100% 28px, 42px 100%",
      }}
    >
      <style>
        {`
        .water-container {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 14px;
          border: 2.5px solid rgba(0,0,0,0.28);
          box-shadow: inset 0 0 6px rgba(0,0,0,0.15);
          overflow: hidden;
          background: transparent;
        }
        .water-container.disappointed-border {
          border: 3.5px solid rgba(0,0,0,0.38) !important;
          }
        .water-fill {
          position: absolute;
          bottom: 0;
          width: 100%;
          transition: height 1.2s ease-in-out;
        }

        /* Waves */
        .wave {
          position: absolute;
          top: -10px;
          width: 300%;
          height: 35px;
          opacity: 0.25;
          animation: waveMove 3.5s infinite linear;
        }
        .wave2 {
          opacity: 0.18;
          animation-duration: 5s;
          transform: rotate(180deg);
        }

        @keyframes waveMove {
          0% { transform: translateX(0); }
          100% { transform: translateX(-66%); }
        }

        /* Splash */
        .splash {
          position: absolute;
          top: -12px;
          width: 15px;
          height: 15px;
          background: rgba(255,255,255,0.85);
          border-radius: 50%;
          animation: splashAnim .7s ease-out forwards;
        }
        @keyframes splashAnim {
          0% { transform: scale(.3) translateY(0); opacity: 1; }
          100% { transform: scale(1.8) translateY(-24px); opacity: 0; }
        }

        /* Glow */
        .glow {
          filter: drop-shadow(0 0 10px rgba(255,200,0,0.7));
        }
      `}
      </style>

      {!compact && (
        <Text fontWeight="bold" fontSize="lg" textAlign="center" mb={3}>
          {title || "Emotion Analytics"}
        </Text>
      )}

      <HStack spacing={4} align="end" h={stackHeight}>
        {EMOTIONS.map((emotion, i) => (
         <VStack 
          key={emotion} 
          spacing={1}
          w={containerWidth ? `${containerWidth}px` : "auto"} 
          align="center">
            <Text fontSize={`${emojiSize}px`}>
              {EMOJI[emotion]}
            </Text>

            <Box w="100%" className={maxEmotion === emotion ? "glow" : ""}>
              <Tooltip label={`${stats[emotion]} comments`}>
               <Box
              className={`water-container ${emotion === "disappointed" ? "disappointed-border" : ""}`}
                style={{
                 height: `${waterHeight}px`,
                     }}
                      >
                  <Box
                    ref={(el) => (waterRefs.current[i] = el!)}
                    className="water-fill"
                    style={{
                      background: GRADIENT[emotion],
                    }}
                  >
                    <Box
                      className="wave"
                      style={{
                        backgroundImage: `
                          url("data:image/svg+xml;utf8,
                          <svg width='300' height='30' xmlns='http://www.w3.org/2000/svg'>
                            <path d='M0 15 Q40 0 80 15 T160 15 T240 15 T320 15'
                            stroke='white' stroke-width='3' fill='none'/>
                          </svg>")
                        `,
                      }}
                    />
                    <Box
                      className="wave wave2"
                      style={{
                        backgroundImage: `
                          url("data:image/svg+xml;utf8,
                          <svg width='300' height='30' xmlns='http://www.w3.org/2000/svg'>
                            <path d='M0 15 Q40 0 80 15 T160 15 T240 15 T320 15'
                            stroke='white' stroke-width='2' fill='none'/>
                          </svg>")
                        `,
                      }}
                    />
                  </Box>
                </Box>
              </Tooltip>
            </Box>

            {showCounts && (
              <Text fontSize="md" fontWeight="bold">
                {stats[emotion]}
              </Text>
            )}

            <Text fontSize="xs" color="gray.600">
              {emotion}
            </Text>
          </VStack>
        ))}
      </HStack>

      {showCounts && (
        <Text textAlign="center" fontSize="sm" color="gray.600" mt={2}>
          Total comments: {stats.total}
        </Text>
      )}
    </Box>
  );
};

export default EmotionGraph;
