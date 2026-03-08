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
  shortcuts: {
    // Buttons
    'btn':           'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded font-semibold cursor-pointer transition-all duration-150 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2',
    // Gold CTA — comme "Vendre un bien" sur Agorastore
    'btn-primary':   'btn bg-agora-gold text-agora-dark hover:bg-agora-goldDark focus:ring-agora-gold disabled:opacity-50 disabled:cursor-not-allowed',
    // Blue — comme les boutons nav "Vendre"
    'btn-blue':      'btn bg-agora-blue text-white hover:bg-agora-blueDark focus:ring-agora-blue',
    'btn-outline':   'btn border border-agora-border text-agora-dark hover:bg-agora-bg focus:ring-agora-blue',

    // Form
    'label':         'block text-xs font-semibold text-agora-dark uppercase tracking-wide mb-1.5',
    'input':         'w-full border border-agora-border rounded px-3 py-2.5 text-sm text-agora-dark bg-white placeholder-agora-medMuted focus:outline-none focus:ring-2 focus:ring-agora-blue focus:border-transparent transition-colors',

    // Cards
    'card':          'bg-white rounded border border-agora-border shadow-sm p-6',
    'card-sm':       'bg-white rounded border border-agora-border shadow-sm p-4',
    'card-hover':    'card hover:shadow-md hover:border-agora-blue/30 transition-all cursor-pointer',

    // Badges
    'badge':         'inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wide',
    // Badge bleu — "Vente courtage" Agorastore
    'badge-blue':    'badge bg-agora-blue text-white',
    // Badge doré
    'badge-gold':    'badge bg-agora-gold text-agora-dark',
    // Badge orange
    'badge-orange':  'badge bg-agora-orangeLight text-agora-orange border border-agora-orange/20',
    // Badge succès
    'badge-green':   'badge bg-green-100 text-green-700',
    'badge-gray':    'badge bg-gray-100 text-gray-600',

    // Layout
    'page-container': 'max-w-6xl mx-auto px-4 sm:px-6',
    'section-title':  'text-xs font-bold uppercase tracking-widest text-agora-muted mb-3',

    // Sidebar
    'sidebar':             'w-56 shrink-0 bg-white border-r border-agora-border flex flex-col py-6 px-4 min-h-screen',
    'sidebar-logo':        'flex items-center gap-2 mb-8 px-3 text-agora-blue font-bold text-lg',
    'sidebar-nav':         'flex flex-col gap-1 flex-1',
    'sidebar-link':        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-agora-muted hover:bg-agora-blueLight hover:text-agora-blue transition-colors w-full text-left',
    'sidebar-link-active': 'sidebar-link font-semibold text-agora-blue bg-agora-blueLight',
    'sidebar-footer':      'mt-auto pt-4 border-t border-agora-border',
    'app-content':         'flex-1 min-h-screen bg-agora-bg py-8 px-8 overflow-y-auto',
  },
});
