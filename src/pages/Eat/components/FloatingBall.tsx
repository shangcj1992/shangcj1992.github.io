export interface FloatingBallItem {
  id: string;
  name: string;
  topPx: number;
  leftPx: number;
  fontSizePx: number;
}

interface FloatingBallProps {
  ball: FloatingBallItem;
}

export function FloatingBall({ ball }: FloatingBallProps) {
  return (
    <div
      className="eat-ball"
      style={{
        top: `${ball.topPx}px`,
        left: `${ball.leftPx}px`,
        fontSize: `${ball.fontSizePx}px`,
      }}
    >
      {ball.name}
    </div>
  );
}
