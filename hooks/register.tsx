import type { Register } from 'claude-code'

import { buildLook, SCENE_NAME } from './look'
import { SCENE } from './scene'

const PLUGIN = 'techo-royce'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const { look, style } = buildLook()

    try {
      await $.theme.set({ ...look, style })
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set(look)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (
      (e.surface !== 'desktop' && e.surface !== 'mobile') ||
      e.props.plugin !== PLUGIN ||
      e.props.scene !== SCENE_NAME
    ) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Techo azul oscuro con estrellas de fibra óptica que titilan" />
  })
}
