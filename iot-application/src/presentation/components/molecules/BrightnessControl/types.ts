export interface BrightnessControlProps {
  value: number;
  min?: number;
  max?: number;
  presets?: number[];
  onChange: (value: number) => void;
}
