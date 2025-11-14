import { Button } from "@/components/ui/button";

export type DateRange = "7d" | "30d" | "90d" | "all";

interface DateRangeFilterProps {
  selected: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangeFilter({ selected, onChange }: DateRangeFilterProps) {
  const ranges: { value: DateRange; label: string }[] = [
    { value: "7d", label: "7D" },
    { value: "30d", label: "30D" },
    { value: "90d", label: "90D" },
    { value: "all", label: "All" },
  ];

  return (
    <div style={{ display: "flex", gap: 8 }}>
      {ranges.map((range) => (
        <Button
          key={range.value}
          variant={selected === range.value ? "default" : "outline"}
          size="sm"
          onClick={() => onChange(range.value)}
          style={{
            minWidth: 60,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {range.label}
        </Button>
      ))}
    </div>
  );
}
