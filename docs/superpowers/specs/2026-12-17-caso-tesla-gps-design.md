# Caso Tesla GPS — diseño

Página a la medida en `/casos-de-exito/tesla-gps`, en el mismo nivel que la de Frigorinoquia. Reemplaza la página genérica que estaba oculta (`_tesla-gps.astro`).

## Idea

No contar el sistema: dejar que el visitante lo use. La pieza central es una orden de servicio que él lleva de principio a fin y cierra con su propia firma.

## Secciones

1. **Hero** (`TeslaHero`): una frase, tres cifras, el panel y el celular del técnico.
2. **Sigue una orden** (`TeslaOrden`): cinco estados sobre una ruta con un pin que avanza.
   - Programada (área comercial) → Pendiente (técnico) → En revisión (soporte) → En proceso (firma del cliente) → Cerrada.
   - A la derecha, el expediente se llena en cada paso. La firma del visitante queda en él.
   - Al cerrar se ve lo que el sistema hace solo: instala el equipo, descuenta bodega, bloquea el cierre y deja listo el comprobante.
   - La firma se dibuja en un canvas local. No se guarda ni se envía. Hay "Usar firma de ejemplo" para quien navega con teclado.
3. **Cada quien ve lo suyo** (`TeslaRoles`): el menú real del sistema, encendido según el rol. Datos tomados de `src/config/permisos.ts` de la app.
4. **El sistema por dentro** (`TeslaSistema`): pantallas reales en cuatro pestañas.
5. **Resultado, stack, siguiente caso y contacto.**

## Fidelidad

- Estados, roles, nombres de botones y efectos del cierre salen del código y de `docs/base-datos.md` de la app.
- WhatsApp se describe como "listo para enviar": en la app lo envía una persona, no es automático.
- No se sugiere rastreo en vivo de vehículos: el sistema administra la operación. La ruta es solo un motivo gráfico.

## Capturas

Son pantallas de la aplicación real con **datos inventados**. Se tomaron de una copia temporal sin su `.env`, conectada a un servidor local falso. No se tocó el repositorio de Tesla GPS ni su base de datos.

## Decisiones abiertas

1. **Publicación:** el caso estaba oculto "hasta que se entregue". Queda con `publicado: true` en el código, pero no sale al público hasta subir a `main`. ¿Tesla GPS ya dio permiso para mostrar su nombre, logo y pantallas?
2. **Home:** por ahora no aparece en "Sistemas que ya están en operación". ¿Ya está en uso? Si lo está, se sube de posición en `casosDeExito.ts`.
3. **Cifras de impacto:** no hay datos reales de antes y después (órdenes por mes, renovaciones recuperadas). Si el cliente los comparte, van en "El resultado".
