
import { memo } from "react";
import { timeRanges } from "./constants";
import { TimeRange } from "./types";

type TimeRangeSelectorProps = {
  selectedRange: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  isLoading: boolean;
};

const TimeRangeSelector = memo(({ 
  selectedRange, 
  onRangeChange, 
  isLoading 
}: TimeRangeSelectorProps) => {
  return (
    <div className="flex gap-2">
      {timeRanges.map(({ label, value }) => (
        <button
          key={value}
          className={`px-3 py-1 rounded transition-colors text-xs font-medium ${
            selectedRange === value
              ? "bg-primary text-white"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          onClick={() => onRangeChange(value as TimeRange)}
          disabled={isLoading && selectedRange === value}
        >
          {label}
        </button>
      ))}
    </div>
  );
});

TimeRangeSelector.displayName = "TimeRangeSelector";

export default TimeRangeSelector;
