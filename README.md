# Techo Royce: un tema animado para Claude

![Estrellas finas sobre una tela azul casi negra, con un resplandor suave a la izquierda](images/techo-royce.png)

Un tema para la pestaña Code de la app de escritorio de Claude, inspirado en los techos de estrellas de fibra óptica: puntos de luz finos y fijos que titilan sobre una tela azul casi negra, con un resplandor suave detrás de la barra lateral.

Es una versión modificada de [starlight-claude-theme](https://github.com/RunelSaetgareev/starlight-claude-theme), de RunelSaetgareev (licencia MIT).

## Instalar

Desde una terminal:

```
claude plugin install techo-royce --marketplace marcosmidasog/techo-royce
```

En la app de escritorio: + junto al cuadro de mensajes, Plugins, Add marketplace con `marcosmidasog/techo-royce` y luego Add plugin.

Solo se ve un tema a la vez, así que desactiva antes los demás:

```
claude plugin disable starlight-ceiling
```

Después abre una sesión nueva.

## Si no se ve o no se mueve (macOS)

En Ajustes del Sistema, Accesibilidad:

- **Reducir transparencia** activado: la app pinta sus paneles opacos y tapa las estrellas.
- **Reducir movimiento** activado: las estrellas se quedan quietas.

## Qué cambia respecto al original

- Fondo azul casi negro, sin cuero ni costuras.
- Trama de tela muy sutil.
- Estrellas fijas, más finas y suaves, para no distraer al leer. Sin estrellas fugaces.
- Bucle exacto de 24 segundos.

### Una nota sobre filtros

En la app de escritorio 20.3155.1, un fondo que contiene `feSpecularLighting`, `feDiffuseLighting` o `feDistantLight` se dibuja quieto, aunque su CSS tenga animaciones. Por eso aquí la tela está hecha con un `<pattern>` de trazos. Hay una prueba que lo vigila en `hooks/register.test.tsx`.

## Modificarlo

La escena se genera con un script:

```
node tools/generar-escena.mjs
claude plugin test .
```

El color de fondo está en `hooks/look.ts` y en `tools/generar-escena.mjs`; cámbialo en los dos.

---

Tema no oficial hecho por aficionados. Sin relación con Rolls-Royce ni con Anthropic.
