import React from "react";
import { Outcome } from "@/types/models";

interface OutcomeSelectorProps {
  outcomes: Outcome[];
  dimensionKey: string | null;
  selectedOutcome: string;
  onSelectOutcome: (key: string) => void;
}

export default function OutcomeSelector({ 
  outcomes, 
  dimensionKey, 
  selectedOutcome, 
  onSelectOutcome 
}: OutcomeSelectorProps) {
  // Sort outcomes based on dimension type
  const sortedOutcomes = React.useMemo(() => {
    const sorted = [...outcomes];
    
    if (dimensionKey === 'dateSlot') {
      // Sort by date/time (outcome keys are ISO strings)
      sorted.sort((a, b) => {
        try {
          return new Date(a.key).getTime() - new Date(b.key).getTime();
        } catch {
          return 0;
        }
      });
    } else if (dimensionKey === 'threshold') {
      // Sort by numeric threshold
      sorted.sort((a, b) => {
        const aNum = parseFloat(a.key.replace(/[^\\d.]/g, ''));
        const bNum = parseFloat(b.key.replace(/[^\\d.]/g, ''));
        return aNum - bNum;
      });
    }
    // For 'team' or null, keep original order
    
    return sorted;
  }, [outcomes, dimensionKey]);

  const getChipStyle = (outcomeKey: string) => ({
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    border: "2px solid",
    borderColor: selectedOutcome === outcomeKey ? "var(--pp-primary)" : "var(--pp-line)",
    background: selectedOutcome === outcomeKey ? "var(--pp-primary)" : "var(--pp-surface)",
    color: selectedOutcome === outcomeKey ? "#fff" : "var(--pp-text)",
    transition: "all 0.2s",
    whiteSpace: "nowrap" as const,
  });

  // Group date slots by day if dimension is dateSlot
  if (dimensionKey === 'dateSlot' && sortedOutcomes.length > 0) {
    const groupedByDay = new Map<string, Outcome[]>();
    
    sortedOutcomes.forEach(outcome => {
      try {
        const date = new Date(outcome.key);
        const dayKey = date.toLocaleDateString();
        if (!groupedByDay.has(dayKey)) {
          groupedByDay.set(dayKey, []);
        }
        groupedByDay.get(dayKey)!.push(outcome);
      } catch {
        // If parsing fails, add to "Other" group
        if (!groupedByDay.has('Other')) {
          groupedByDay.set('Other', []);
        }
        groupedByDay.get('Other')!.push(outcome);
      }
    });

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <label style={{ fontSize: 14, fontWeight: 600, color: "var(--pp-text)" }}>
          Select Time Slot
        </label>
        {Array.from(groupedByDay.entries()).map(([day, dayOutcomes]) => (
          <div key={day} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--pp-text-secondary)" }}>
              {day}
            </div>
            <div style={{ 
              display: "flex", 
              gap: 8, 
              overflowX: "auto", 
              padding: "4px 0",
              flexWrap: "wrap"
            }}>
              {dayOutcomes.map(outcome => (
                <button
                  key={outcome.key}
                  onClick={() => onSelectOutcome(outcome.key)}
                  style={getChipStyle(outcome.key)}
                  onMouseEnter={(e) => {
                    if (selectedOutcome !== outcome.key) {
                      e.currentTarget.style.borderColor = "var(--pp-primary)";
                      e.currentTarget.style.background = "var(--pp-surface-elevated)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedOutcome !== outcome.key) {
                      e.currentTarget.style.borderColor = "var(--pp-line)";
                      e.currentTarget.style.background = "var(--pp-surface)";
                    }
                  }}
                >
                  {outcome.label}
                  <span style={{ 
                    marginLeft: 8, 
                    opacity: 0.7,
                    fontSize: 12 
                  }}>
                    {Math.round(outcome.price * 100)}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Standard chip list for teams, thresholds, or binary outcomes
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label style={{ fontSize: 14, fontWeight: 600, color: "var(--pp-text)" }}>
        {dimensionKey === 'team' ? 'Select Team' : 
         dimensionKey === 'threshold' ? 'Select Target' : 
         'Select Outcome'}
      </label>
      <div style={{ 
        display: "flex", 
        gap: 8, 
        flexWrap: "wrap",
        overflowX: "auto",
        padding: "4px 0"
      }}>
        {sortedOutcomes.map(outcome => (
          <button
            key={outcome.key}
            onClick={() => onSelectOutcome(outcome.key)}
            style={getChipStyle(outcome.key)}
            onMouseEnter={(e) => {
              if (selectedOutcome !== outcome.key) {
                e.currentTarget.style.borderColor = "var(--pp-primary)";
                e.currentTarget.style.background = "var(--pp-surface-elevated)";
              }
            }}
            onMouseLeave={(e) => {
              if (selectedOutcome !== outcome.key) {
                e.currentTarget.style.borderColor = "var(--pp-line)";
                e.currentTarget.style.background = "var(--pp-surface)";
              }
            }}
          >
            {outcome.label}
            <span style={{ 
              marginLeft: 8, 
              opacity: 0.7,
              fontSize: 12 
            }}>
              {Math.round(outcome.price * 100)}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

