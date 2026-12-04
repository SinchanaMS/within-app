import { EnergyLevel, FlowLevel } from "./types";

export const ENERGY_LABELS: Record<EnergyLevel, string> = {
    1: 'Very low',
    2: 'Low',
    3: 'Moderate',
    4: 'High',
    5: 'Very high',
}

export const FLOW_LABELS: Record<FlowLevel, string> = {
    light: 'Light',
    medium: 'Medium',
    heavy: 'Heavy',
}