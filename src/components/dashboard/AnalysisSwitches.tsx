
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface SwitchInfo {
    id: string;
    label: string;
    indicator: string;
}

interface AnalysisSwitchesProps {
    term: string;
    title: string;
    switches: SwitchInfo[];
    enabledIndicators: Record<string, boolean>;
    onSwitchChange: (term: string, indicator: string, checked: boolean) => void;
}

const AnalysisSwitches = ({ term, title, switches, enabledIndicators, onSwitchChange }: AnalysisSwitchesProps) => {
    return (
        <div className="pt-4 border-t space-y-2">
            <p className="text-sm font-medium">{title}</p>
            {switches.map(({ id, label, indicator }) => (
                <div key={id} className="flex items-center justify-between">
                    <Label htmlFor={id} className="font-normal">{label}</Label>
                    <Switch
                        id={id}
                        checked={enabledIndicators[indicator]}
                        onCheckedChange={(checked) => onSwitchChange(term, indicator, checked)}
                    />
                </div>
            ))}
        </div>
    );
};

export default AnalysisSwitches;
