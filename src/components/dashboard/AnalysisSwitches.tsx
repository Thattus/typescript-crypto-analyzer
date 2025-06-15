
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

// Validación de props
const validateProps = (props: AnalysisSwitchesProps): boolean => {
    const { term, title, switches, enabledIndicators, onSwitchChange } = props;
    
    if (!term || typeof term !== 'string') return false;
    if (!title || typeof title !== 'string') return false;
    if (!Array.isArray(switches)) return false;
    if (!enabledIndicators || typeof enabledIndicators !== 'object') return false;
    if (typeof onSwitchChange !== 'function') return false;
    
    // Validar estructura de switches
    return switches.every(sw => 
        sw && 
        typeof sw.id === 'string' && 
        typeof sw.label === 'string' && 
        typeof sw.indicator === 'string' &&
        sw.id.trim().length > 0 &&
        sw.label.trim().length > 0 &&
        sw.indicator.trim().length > 0
    );
};

const AnalysisSwitches = ({ term, title, switches, enabledIndicators, onSwitchChange }: AnalysisSwitchesProps) => {
    // Validación temprana de props
    if (!validateProps({ term, title, switches, enabledIndicators, onSwitchChange })) {
        console.error('AnalysisSwitches: props inválidas', { term, title, switches, enabledIndicators });
        return (
            <div className="pt-4 border-t">
                <p className="text-sm text-destructive">Error: Configuración inválida</p>
            </div>
        );
    }

    // Función optimizada para manejar cambios de switch
    const handleSwitchChange = (indicator: string, checked: boolean) => {
        // Validaciones adicionales
        if (!indicator || typeof indicator !== 'string') {
            console.error('Indicador inválido:', indicator);
            return;
        }
        
        if (typeof checked !== 'boolean') {
            console.error('Valor checked inválido:', checked);
            return;
        }

        // Verificar que el indicador existe en enabledIndicators
        if (!(indicator in enabledIndicators)) {
            console.warn(`Indicador ${indicator} no encontrado en enabledIndicators`);
        }

        try {
            onSwitchChange(term, indicator, checked);
        } catch (error) {
            console.error('Error al ejecutar onSwitchChange:', error);
        }
    };

    return (
        <div className="pt-4 border-t space-y-2" role="group" aria-labelledby={`${term}-switches-title`}>
            <p id={`${term}-switches-title`} className="text-sm font-medium">{title}</p>
            {switches.map(({ id, label, indicator }) => {
                // Verificar si el indicador está habilitado (con fallback a false)
                const isChecked = Boolean(enabledIndicators[indicator]);
                
                return (
                    <div key={id} className="flex items-center justify-between">
                        <Label 
                            htmlFor={id} 
                            className="font-normal cursor-pointer"
                            title={`Toggle ${label} analysis`}
                        >
                            {label}
                        </Label>
                        <Switch
                            id={id}
                            checked={isChecked}
                            onCheckedChange={(checked) => handleSwitchChange(indicator, checked)}
                            aria-label={`Toggle ${label} for ${term} term analysis`}
                        />
                    </div>
                );
            })}
        </div>
    );
};

export default AnalysisSwitches;
