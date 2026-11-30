# Responsive adaptations

The approved references are desktop frames only. Desktop is the primary layout. Tablet and phone layouts are adaptations of those frames, not separate designs.

There are no approved mobile or tablet frames. Nothing below was taken from a mobile mockup.

## Approach

- From 1024px upward, public pages and the administration panel use the desktop composition: horizontal navigation, side-by-side heroes, the five category cards, the two-column catalog, and the fixed admin sidebar.
- Below 1024px, regions stack or move into a menu only when the desktop composition no longer fits.
- Type, color, and spacing stay on the desktop scale. Headings step down one size below 768px so a line does not overflow. They do not change the desktop type size.
- Copy, photography, and empty photo slots stay the same at every width.

Tailwind’s default breakpoints are minimum widths. The unprefixed styles cover the narrow screen, and `md` / `lg` restore the desktop frame. That does not make the desktop layout a reduced version of the phone layout.

## Breakpoints

| Width | Role |
| --- | --- |
| 1280px and up | Desktop frame, including the wide hero and five category cards |
| 1024–1279px | Same desktop composition inside the centered content column |
| 768–1023px | Tablet adaptation: stacked heroes, two category cards, desktop tables kept where they still fit |
| Below 768px | Phone adaptation: one column, 2×2 photo grid, stacked admin records |

The public content column is `max-w-[1600px]`, centered, with fluid side padding from 20px to 56px. That keeps the desktop composition wide on a 1440px or 1920px screen. Full-bleed bands, such as the home closing photograph and the admin sidebar, stay outside that column. The closing headline uses the same left inset as the content column.

## Public site

- **Header.** At 1024px and up: the full stacked logo, the five links, and “Book on WhatsApp” on one row. The logo is the complete mark, tall enough to stay readable. Below 1024px those links move into a Menu control. The desktop row is not compressed to keep the phone menu visible.
- **Home hero.** At 1024px and up the text sits beside three tall, rounded photographs. From 640px the same three-across row is used; below that, one photograph fills the width so the crop stays readable. The title keeps the three desktop lines at every width and grows at large desktop sizes. Below 1024px the text and photographs stack. The row advances one photograph at a time with a slow slide. There are no dots and no pause control.
- **Category row.** The desktop frame shows five cards in one row. That row is used from 1024px. From 768px to 1023px the cards are two per row. Below 768px they are one per row. Cultural Experiences stays an empty photo slot.
- **“More than tours” and the closing band.** Two columns from 1024px, stacked below that. The lodge photograph is still an empty slot. The closing photograph stays the Arenal forest image.
- **Catalog.** Two cards per row from 1024px, one column below. Category chips wrap only if the row runs out of room. Search, counts, and the inactive WhatsApp buttons stay in place.
- **Travel Planning, About, and Contact.** The desktop card rows (three, two, and three) start at 768px. Below that, cards stack. Pending photographs stay pending.

## Administration

- **Sidebar.** From 1024px the forest sidebar is a fixed 240px column and the links are always visible. Below 1024px the same links sit under Menú so the desktop sidebar is not squeezed into a narrow column.
- **Access and password recovery.** The split screen, with the pending photograph on the left, is the desktop layout from 1024px. Below that, only the form is shown.
- **Tour list.** The desktop table is used from 768px. Below 768px each tour is a stacked card with the same fields and actions. Filters stay usable. Eliminar opens the dialog and does not remove the row.
- **Category list.** Name, count, and actions share one row from 768px and stack below that.
- **Forms, dialogs, and the editor.** Field order, labels, and the Ficha / Fotos / Publicación sections match the desktop frames at every width. The column is limited to the desktop form width (`max-w-3xl` or `max-w-xl`), not stretched to fill a phone.

## What stays desktop

These choices belong to the approved frames and are not altered for small screens:

- Forest, olive, gold, ivory, and charcoal.
- Cormorant Garamond for headings and the summary figures. Manrope for body text.
- English on the public site and Spanish in the panel.
- Photo carousel, category order, tour order, prices, and draft status.
- Empty photo slots where a frame shows a photograph that is not in `docs/design/fotos-del-mockup.csv`.
