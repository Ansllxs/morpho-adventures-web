# Figma reference

Extraction stopped before any design data was returned. Do not treat this file as a visual specification.

## Source

- File: Morpho Adventures · Diseño web
- URL: https://www.figma.com/design/o2ZiWZQlYFkD8scAnuyhd2/Morpho-Adventures-%C2%B7-Dise%C3%B1o-web?node-id=0-1
- File key: `o2ZiWZQlYFkD8scAnuyhd2`
- Node in the shared URL: `0:1`
- Session id: `b4bed95f-c9b2-44e8-862d-d9ff23288853`

## Calls

1. `create_session` succeeded and returned the session id above. It did not return pages, frames, or styles.
2. `get_metadata` for the file, with no node id so the call would list pages, was rejected.

No `get_design_context`, `get_screenshot`, or `download_assets` call was made.

## Rate limit

The metadata call returned:

> You've reached the Figma MCP tool call limit on the Starter plan. Upgrade your plan for more tool calls.

Further Figma MCP requests were stopped, as required. `whoami` was not called.

## Not retrieved

- Page list
- Frame names, ids, and dimensions
- Desktop and mobile screens
- Public website screens
- Administration panel screens
- Components and variants
- Typography, colors, and spacing
- Layout measurements
- Images and other assets
- Navigation, forms, buttons, and interactive states

Nothing in the repository replaces this missing information. The earlier local palette and placeholder screens were not taken from this Figma file and must not be used as the design source.
