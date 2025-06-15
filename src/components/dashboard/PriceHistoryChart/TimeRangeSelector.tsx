
import { memo } from "react";
import { CHART_TIME_RANGE_OPTIONS } from "./constants";
import { ChartTimeRange, TimeRangeControllerProps, isValidTimeRange } from "./types";

const TimeRangeController = memo(({ 
  currentSelectedRange, 
  onTimeRangeSelection, 
  isDataLoading 
}: TimeRangeControllerProps) => {
  
  const handleRangeButtonClick = (rangeValue: string) => {
    if (!isValidTimeRange(rangeValue)) {
      console.error(`Invalid time range selection: ${rangeValue}`);
      return;
    }
    onTimeRangeSelection(rangeValue as ChartTimeRange);
  };

  return (
    <div className="flex gap-2">
      {CHART_TIME_RANGE_OPTIONS.map(({ displayLabel, rangeValue }) => (
        <button
          key={rangeValue}
          className={`px-3 py-1 rounded transition-colors text-xs font-medium ${
            currentSelectedRange === rangeValue
              ? "bg-primary text-white"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          onClick={() => handleRangeButtonClick(rangeValue)}
          disabled={isDataLoading && currentSelectedRange === rangeValue}
          aria-label={`Seleccionar rango de tiempo: ${displayLabel}`}
        >
          {displayLabel}
        </button>
      ))}
    </div>
  );
});

TimeRangeController.displayName = "TimeRangeController";

export default TimeRangeController;
