import { definePreset } from '@openng/optimus-ui-themes';
import Aura from '@openng/optimus-ui-themes/aura';

export const CertiFlowPreset = definePreset(Aura, {
  primitive: {
    certiflow: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
      950: '#172554',
    },
  },
  semantic: {
    primary: {
      50: '{certiflow.50}',
      100: '{certiflow.100}',
      200: '{certiflow.200}',
      300: '{certiflow.300}',
      400: '{certiflow.400}',
      500: '{certiflow.500}',
      600: '{certiflow.600}',
      700: '{certiflow.700}',
      800: '{certiflow.800}',
      900: '{certiflow.900}',
      950: '{certiflow.950}',
    },
    colorScheme: {
      light: {
        primary: {
          color: '{certiflow.600}',
          inverseColor: '#ffffff',
          hoverColor: '{certiflow.700}',
          activeColor: '{certiflow.800}',
        },
      },
    },
  },
});
