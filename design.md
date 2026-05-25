---
name: Academic Utility
colors:
  surface: '#f6f9ff'
  surface-dim: '#d4dbe2'
  surface-bright: '#f6f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eef4fc'
  surface-container: '#e8eef6'
  surface-container-high: '#e3e9f1'
  surface-container-highest: '#dde3eb'
  on-surface: '#161c22'
  on-surface-variant: '#43474e'
  inverse-surface: '#2b3137'
  inverse-on-surface: '#ebf1f9'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#455f88'
  primary: '#002045'
  on-primary: '#ffffff'
  primary-container: '#1a365d'
  on-primary-container: '#86a0cd'
  inverse-primary: '#adc7f7'
  secondary: '#545f72'
  on-secondary: '#ffffff'
  secondary-container: '#d5e0f7'
  on-secondary-container: '#586377'
  tertiary: '#002713'
  on-tertiary: '#ffffff'
  tertiary-container: '#003f23'
  on-tertiary-container: '#4bb278'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#adc7f7'
  on-primary-fixed: '#001b3c'
  on-primary-fixed-variant: '#2d476f'
  secondary-fixed: '#d8e3fa'
  secondary-fixed-dim: '#bcc7dd'
  on-secondary-fixed: '#111c2c'
  on-secondary-fixed-variant: '#3c475a'
  tertiary-fixed: '#91f8b8'
  tertiary-fixed-dim: '#74db9d'
  on-tertiary-fixed: '#002110'
  on-tertiary-fixed-variant: '#00522f'
  background: '#f6f9ff'
  on-background: '#161c22'
  surface-variant: '#dde3eb'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  table-data:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '450'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin: 24px
  max-width: 1440px
---

## Brand & Style
The design system is engineered for the high-density informational needs of academic administrators. The brand personality is authoritative, precise, and archival, evoking the silent efficiency of a world-class research library. 

The visual style follows a **Modern Corporate Minimalism** approach. It prioritizes utilitarian efficiency over decorative elements. By utilizing a flat design language with subtle borders and intentional whitespace, the design system ensures that complex data—such as circulation records, ISBN catalogs, and patron histories—remains legible and actionable. The emotional response is one of calm control and professional trust.

## Colors
The palette is grounded in "Oxford Navy" to establish institutional authority. 

- **Primary (#1A365D):** Used for navigation, primary actions, and branding elements to signal stability.
- **Secondary (#4A5568):** A balanced Slate Grey used for metadata, icon outlines, and secondary text to reduce visual noise.
- **Accent/Success (#38A169):** A Sage Green reserved for "Available" statuses and successful bibliographic imports.
- **Accent/Alert (#C53030):** A Crimson red strictly utilized for overdue alerts, lost item flags, and critical system errors.
- **Neutral Scale:** The system relies heavily on a range of cool greys for table borders and zebra-striping to maintain hierarchy in data-heavy views.

## Typography
**Inter** is the exclusive typeface for the design system. Its tall x-height and exceptional legibility at small sizes make it ideal for the high-density requirements of archival tables.

- **Headlines:** Use Semi-Bold weights with slight negative letter-spacing to maintain a compact, modern appearance.
- **Body:** The default size is 14px for standard interfaces, scaling down to 13px for data tables to maximize vertical information density.
- **Labels:** Use uppercase for table headers and section overviews to provide clear structural breaks without needing heavy lines.
- **Numerical Data:** Tabular lining should be enabled for all ISBNs and call numbers to ensure vertical alignment in lists.

## Layout & Spacing
The layout uses a **Fixed Grid** model for the central content area, optimized for 1440px desktop screens, paired with a collapsible sidebar for navigation.

- **8pt Grid System:** All spacing and component sizing must be multiples of 4px/8px to ensure a rigorous mathematical rhythm.
- **High Density:** Table row heights are set to a compact 40px to allow admins to view 15+ records without scrolling.
- **Vertical Rhythm:** Use 24px (lg) spacing between major sections and 8px (sm) between related input fields.
- **Table Layout:** Use a fluid-width model within the fixed container, with specific percentage-based widths for "Title" columns versus fixed-pixel widths for "Status" and "Call Number" columns.

## Elevation & Depth
This design system utilizes **Tonal Layers** and **Low-Contrast Outlines** rather than traditional shadows to maintain a clean, flat aesthetic.

- **Depth through Color:** The lowest level (background) is `#F7FAFC`. Content cards and table containers are `#FFFFFF`. This subtle shift creates focus without visual weight.
- **Borders:** Surfaces are defined by 1px borders in `#E2E8F0`. On hover, interactive elements transition to a `#CBD5E0` border.
- **Zero Shadows:** Shadows are strictly forbidden for standard UI elements. A very soft, 4px blur shadow may only be used on modal dialogs to separate them from the dimmed background overlay.

## Shapes
The design system employs a **Soft** shape language. 

A 4px (`0.25rem`) corner radius is the standard for buttons, input fields, and cards. This provides a subtle modern touch that softens the "clinical" feel of a high-density system while maintaining the professional structure expected of an academic tool. Status badges and tags utilize a slightly more rounded 12px radius to distinguish them from interactive buttons.

## Components
- **Data Tables:** The core component. Use zebra-striping (alternating `#FFFFFF` and `#F7FAFC`) for readability. Headers must be "Sticky" and use `label-caps` typography with a bottom border of 2px `#1A365D`.
- **Buttons:** Primary buttons are solid `#1A365D` with white text. Secondary buttons use a 1px border of `#E2E8F0` with primary color text.
- **Status Badges:** Compact, pill-shaped indicators. Use light background tints (e.g., light green for "Available") with dark foreground text for high contrast and accessibility.
- **Input Fields:** Use 1px `#E2E8F0` borders. Upon focus, the border changes to the primary navy with a subtle 2px outer glow of the same color at 10% opacity.
- **Search Bar:** Large, prominent component at the top of list views with a "Search ISBN, Title, or Author" placeholder.
- **Sidebar:** A dark-themed sidebar using the primary color (`#1A365D`) for high contrast against the light content area, featuring icons from a consistent, thin-stroke library.
