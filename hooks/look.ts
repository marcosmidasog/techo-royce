import type { ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'

export const SCENE_NAME = 'royce'

// El azul del techo. Si lo cambias, cámbialo también en tools/generar-escena.mjs.
export const BLUE = '#010207'

export function buildLook(): { look: ThemeSetArgs; style: ThemeStyle; problems: string[] } {
  const { theme, problems } = makeColors({
    label: 'Techo Royce',
    only: 'dark',
    roles: { accent: '#a9c4ff', danger: '#f08a78', success: '#86d3a4', warning: '#e8c26a', pro: '#b3a0ee' },
    dark: {
      gray: {
        anchors: {
          'surface-0': BLUE,
          'surface-1': '#02050e',
          'surface-2': '#040814',
          'surface-3': '#070c1b',
          'text-primary': '#f1f5ff',
          'text-secondary': '#c0cbe4',
          'text-muted': '#9fadcb',
        },
      },
    },
  })
  const message = { radius: 14, borderColor: '#ffffff1a', borderWidth: 1, color: '#f1f5ff' } as const

  return {
    look: {
      colors: theme,
      overrideColorScheme: 'dark',
      backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: BLUE, opacity: 0.1 } },
    },
    style: {
      UserMessage: { ...message, backgroundColor: '#0a1128e6', paddingX: 14, paddingY: 9 },
      AssistantMessage: { ...message, backgroundColor: '#010207c7', padding: 14 },
      ToolUse: { color: '#c0cbe4', backgroundColor: '#02050ec7', radius: 8, paddingX: 8 },
    },
    problems,
  }
}
