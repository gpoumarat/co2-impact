import { defineConfig, presetUno, presetIcons } from 'unocss';

// Exact colors extracted from Agorastore CSS (computed styles + CSS variables)
// --v-primary-base: #2b4d93  (bleu marine — header bottom border absent, nav buttons, badges, footer)
// --v-secondary-base: #fdbf62 (jaune doré — CTA principal, bordure bas header, highlight cards)
// --primary: #e87722          (orange — accent/hover)

export default defineConfig({
  presets: [presetUno(), presetIcons({ scale: 1.2 })],
  theme: {
    colors: {
      agora: {
        // Bleu marine (primary)
        blue:        '#2b4d93',
        blueDark:    '#003779',
        blueLight:   '#e8edf8',

        // Jaune doré (secondary / CTA)
        gold:        '#fdbf62',
        goldDark:    '#dfa448',
        goldLight:   '#fff7e0',

        // Orange (accent CSS --primary)
        orange:      '#e87722',
        orangeLight: '#fef3e0',

        // Neutres
        bg:          '#f5f5f5',
        bgLight:     '#f7f7f7',
        border:      '#e9e9e9',
        dark:        '#222222',
        muted:       '#555555',
        medMuted:    '#858585',
      },
      // CO2 savings levels
      excellent: '#57c677',  // --v-success-base
      good:      '#2b4d93',  // --v-primary-base
      moderate:  '#e87722',  // --primary (orange)
      low:       '#858585',  // --grey-medium-dark
    },
    fontFamily: {
      sans: ['Nunito', 'system-ui', 'sans-serif'],
    },
  },
});
