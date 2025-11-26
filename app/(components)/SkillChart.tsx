'use client';

import { ResponsiveLine } from "@nivo/line";

type Point = {
  name: string;
  exp: number;
};

type Props = {
  points: Point[];
};

export default function SkillChart({ points }: Props) {
  if (!points.length) return null;
  const data = [
    {
      id: "xp",
      data: points.map((point) => ({ x: point.name, y: Math.round(point.exp) })),
    },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveLine
        data={data}
        margin={{ top: 10, right: 20, bottom: 50, left: 60 }}
        xScale={{ type: "point" }}
        yScale={{ type: "linear", stacked: false }}
        axisBottom={{ tickRotation: -35, tickSize: 0 }}
        enablePoints={false}
        colors={["#7dd3fc"]}
        curve="monotoneX"
        theme={{
          textColor: "#e2e8f0",
          grid: { line: { stroke: "rgba(255,255,255,0.08)" } },
        }}
        useMesh
      />
    </div>
  );
}
