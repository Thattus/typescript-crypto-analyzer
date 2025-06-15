
import { timeRanges } from "./constants";
import { TimeRange } from "./types";

type TimeRangeSelectorProps = {
  range: TimeRange;
  setRange: (range: TimeRange) => void;
  isFetching: boolean;
};

const TimeRangeSelector = ({ range, setRange, isFetching }: TimeRangeSelectorProps) => {
  return (
    <div className="flex gap-2">
      {timeRanges.map(({ label, value }) => (
        <button
          key={value}
          className={`px-3 py-1 rounded transition-colors text-xs font-medium ${
            range === value
              ? "bg-primary text-white"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          onClick={() => setRange(value as TimeRange)}
          disabled={isFetching && range === value}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default TimeRangeSelector;
