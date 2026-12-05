interface Props {
  grade: string;
}

const GRADE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  A: { bg: "#06D6A0", text: "#073B4C", label: "A — Like new" },
  B: { bg: "#FFC145", text: "#073B4C", label: "B — Light wear" },
  C: { bg: "#F78C6B", text: "#073B4C", label: "C — Visible wear" },
  Parts: { bg: "#EF476F", text: "#fff", label: "Parts — For parts" },
};

export function GradeBadge({ grade }: Props) {
  const style = GRADE_COLORS[grade] ?? {
    bg: "#CDD8DB",
    text: "#073B4C",
    label: grade,
  };
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 10px",
        borderRadius: "999px",
        backgroundColor: style.bg,
        color: style.text,
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "0.75rem",
        fontWeight: 600,
        letterSpacing: "0.03em",
        whiteSpace: "nowrap",
      }}
      title={style.label}
    >
      {grade}
    </span>
  );
}

export function gradeLabel(grade: string): string {
  return GRADE_COLORS[grade]?.label ?? grade;
}
