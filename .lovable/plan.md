

## Add Crypto Search Bar to Market Page

Add a search/filter bar at the top of the Market page that lets users quickly find tokens by name or symbol.

### Implementation

1. **MarketPage.tsx** - Add a search input with state:
   - Text input styled with the existing mono/terminal aesthetic
   - Filter `TOKENS` array by matching `sym` or `name` against the search query (case-insensitive)
   - Show "No results" state when filter returns empty

2. **UI Details**:
   - Search icon + input placed between the page header and the token grid
   - Matches existing design language (mono font, muted colors, border styling)
   - Instant filtering as user types (no debounce needed for 10 items)

### Scope
- Single file change: `src/pages/MarketPage.tsx`
- No new dependencies needed

