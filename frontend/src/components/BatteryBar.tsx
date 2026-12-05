interface Props {
  value: number | null;
  showBar?: boolean;
}

function barColor(v: number): string {
  if (v >= 80) return "#06D6A0";
  if (v >= 50) return "#FFC145";
  return "#EF476F";
}

export function BatteryBar({ value, showBar = true }: Props) {
  if (value === null || value === undefined) return null;

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
      {showBar && (
        <span
          style={{
            display: "inline-block",
            width: "48px",
            height: "8px",
            borderRadius: "4px",
            backgroundColor: "#CDD8DB",
            overflow: "hidden",
          }}
        >
          <span
            style={{
              display: "block",
              width: `${value}%`,
              height: "100%",
              backgroundColor: barColor(value),
              borderRadius: "4px",
              transition: "width 0.3s",
            }}
          />
        </span>
      )}
      <span
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "0.8rem",
          color: "#073B4C",
        }}
      >
        {value}%
      </span>
    </span>
  );
}
