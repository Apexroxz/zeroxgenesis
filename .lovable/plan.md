

## Plan: Add Back Mobile Hamburger Menu (Properly Aligned)

**Problem**: The hamburger menu was removed from the mobile navbar. The user wants it back, but properly aligned and premium-looking.

**Approach**: Add a hamburger icon button on mobile that opens a `Sheet` (slide-out drawer) from the right. The drawer will contain navigation links, wallet connection, theme toggle, and auth actions — all styled consistently.

### Changes to `src/components/Navbar.tsx`

1. **Add hamburger button** to the mobile section (right side of navbar, after the Connect button)
   - Animated 3-line icon using CSS transitions
   - Opens a `Sheet` from the right side

2. **Sheet content** will include:
   - Navigation links (Dashboard, Invest, Earn, Market, Send, Swap) with active state highlighting
   - Network status indicator + wallet connect button
   - Theme toggle
   - If authenticated: profile link + sign out button
   - If not authenticated: sign in link
   - Auto-close sheet on navigation (via `setOpen(false)` on link click)

3. **Styling**:
   - Sheet background with `bg-background/98 backdrop-blur-xl`
   - Nav items as full-width rounded buttons with left accent bar on active
   - Consistent spacing, uppercase mono labels, primary color accents
   - Proper z-index so it layers above bottom tabs

The bottom tabs remain for quick access; the hamburger provides full navigation + account actions.

