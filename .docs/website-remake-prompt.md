# MindFold Website Theme Remake Prompt

> A comprehensive, LLM-optimized prompt for remaking the MindFold AI Journal website with a calm, intimate, and human-centered design.

---

## 🎯 Objective

Completely remake the MindFold website's visual design to embody a **calm, intimate, safe, human, and softly professional** aesthetic. Transform from the current dark space theme (pure black with green accents) to a warm, light, therapy-office-inspired design that feels welcoming and emotionally supportive.

---

## 📋 Context

**Project Type:** Next.js 15 SaaS Application with Tailwind CSS
**Current State:** Dark theme with pure black backgrounds and neon grass green (#4ade80) accents
**Target State:** Light, warm cream theme with muted forest green accents

**Files to Modify:**
- `app/globals.css` - CSS variables and design tokens
- `components/landing/*` - Landing page components
- `components/dashboard/*` - Dashboard components
- `components/ui/*` - Shared UI components (buttons, cards, inputs, etc.)
- All page files in `app/` directory

---

## 🎨 Design System Specification

### Color Palette

#### Neutrals (Base Colors)
| Token | Hex | Usage |
|-------|-----|-------|
| `--background` | `#F9F7F4` | Light cream - Main background |
| `--card` | `#E9E3DA` | Warm sand - Cards/surfaces |
| `--accent-neutral` | `#D6C7B7` | Clay/soft brown - Accent neutral |
| `--foreground` | `#2F2A25` | Deep warm charcoal - Primary text |
| `--muted-foreground` | `#6B6259` | Muted warm grey - Secondary text |

#### Primary Accent (Growth & Trust)
| Token | Hex | Usage |
|-------|-----|-------|
| `--primary` | `#5C7A5A` | Muted forest green - Primary actions |
| `--primary-hover` | `#4A6449` | Darker green - Hover states |
| `--primary-subtle` | `#88A685` | Light green - Success states |

#### States & Feedback
| Token | Hex | Usage |
|-------|-----|-------|
| `--destructive` | `#CC6A6A` | Soft error text |
| `--destructive-bg` | `#FDECEC` | Soft error background |
| `--warning` | `#C08A3B` | Soft warning text |
| `--warning-bg` | `#FFF7E9` | Soft warning background |
| `--border` | `#D3C7BA` | Borders and dividers |

#### Gradient
```css
/* "Window light" background gradient */
background: linear-gradient(135deg, #F9F7F4 0%, #E9E3DA 100%);
```

---

### Typography

#### Font Families
```css
--font-heading: 'DM Sans', sans-serif;
--font-body: 'Inter', sans-serif;
```

#### Type Scale
| Element | Size | Weight | Color | Line-Height |
|---------|------|--------|-------|-------------|
| H1 | 32-40px | 600 | `#2F2A25` | 1.2 |
| H2 | 24-28px | 600 | `#2F2A25` | 1.3 |
| H3 | 20-22px | 600 | `#2F2A25` | 1.4 |
| Body | 15-16px | 400 | `#2F2A25` | 1.5-1.7 |
| Small/Meta | 13-14px | 400 | `#6B6259` | 1.5 |

#### Typography Rules
- Headings: Slightly increased letter-spacing (0.02em) for uppercase labels
- Body: Comfortable line-height (1.5-1.7) for calm readability
- Never use pure black (#000000) for text

---

### Spacing & Layout

#### Spacing Scale
```css
--space-xs: 4px;
--space-sm: 8px;
--space-md: 12px;
--space-lg: 16px;
--space-xl: 24px;
--space-2xl: 32px;
--space-3xl: 48px;
--space-4xl: 64px;
```

#### Design Principle
Use **generous padding (L-XL)** so everything feels spacious and uncompressed. White space is your friend—let the content breathe.

---

### Border Radius

| Element | Radius |
|---------|--------|
| Cards | `16px` |
| Buttons (pill) | `999px` |
| Buttons (rounded-rect) | `12px` |
| Inputs | `12px` |
| Modals | `20px` |

---

### Shadows

```css
/* Card shadow - very soft, warm */
--shadow-card: 0 16px 40px rgba(15, 9, 0, 0.08);

/* Button hover shadow */
--shadow-button-hover: 0 10px 25px rgba(15, 9, 0, 0.12);

/* Subtle elevation */
--shadow-subtle: 0 4px 12px rgba(15, 9, 0, 0.05);
```

**Rule:** Shadows should be warm (use rgba(15, 9, 0, x) not black) and very soft—never harsh or prominent.

---

## 🧩 Component Specifications

### Buttons

#### Primary Button
```css
.btn-primary {
  background: #5C7A5A;
  color: #F9F7F4;
  border-radius: 999px; /* pill shape */
  padding: 12px 24px;
  font-weight: 500;
  transition: all 180ms cubic-bezier(0.22, 0.61, 0.36, 1);
}

.btn-primary:hover {
  background: #4A6449;
  box-shadow: 0 10px 25px rgba(15, 9, 0, 0.12);
  transform: translateY(-1px);
}
```

#### Secondary Button
```css
.btn-secondary {
  background: #E9E3DA;
  color: #2F2A25;
  border: 1px solid #D3C7BA;
  border-radius: 999px;
  padding: 12px 24px;
  font-weight: 500;
}

.btn-secondary:hover {
  background: #D6C7B7;
}
```

### Inputs & Textareas
```css
.input {
  background: #F9F7F4;
  border: 1px solid #D3C7BA;
  border-radius: 12px;
  padding: 12px 16px;
  color: #2F2A25;
}

.input::placeholder {
  color: #9A8F82;
}

.input:focus {
  border-color: #5C7A5A;
  outline: none;
  box-shadow: 0 0 0 3px rgba(92, 122, 90, 0.1);
}
```

### Cards
```css
.card {
  background: #E9E3DA;
  border: 1px solid #D3C7BA;
  border-radius: 16px;
  padding: 24px; /* or 32px for larger cards */
  box-shadow: 0 16px 40px rgba(15, 9, 0, 0.08);
}
```

---

## 🌿 Visual Motifs & Decorative Elements

### Abstract Armchair Silhouette
- Low-opacity shape in background sections
- Never overpowering, very subtle
- Evokes therapy/comfort/safety

### Plants/Leaves
- Simple line or filled icons in muted green
- Use as section dividers or empty states
- Keep minimal and elegant

### Light Effect
- Use soft radial gradients to imply daylight from one side
- "Window light" gradient from top-left to bottom-right
- Creates warm, inviting atmosphere

---

## ✨ Motion & Transitions

```css
/* Standard transition */
transition: all 180ms cubic-bezier(0.22, 0.61, 0.36, 1);
```

### Animation Principles
| Property | Duration | Easing |
|----------|----------|--------|
| hover | 150-220ms | `cubic-bezier(0.22, 0.61, 0.36, 1)` |
| focus | 150ms | `ease-out` |
| modal/page | 250-300ms | `cubic-bezier(0.22, 0.61, 0.36, 1)` |

### What to Animate
- ✅ Opacity changes
- ✅ Subtle translateY (1-4px max)
- ✅ Shadow depth changes
- ✅ Background color
- ❌ No scale transforms on text
- ❌ No bouncing or elastic animations
- ❌ No 3D transforms

---

## 🚫 Strict Avoidances

**DO NOT use:**
- Pure black (`#000000`) backgrounds
- Neon or bright accents (no `#4ade80`)
- Sharp/square corners everywhere
- Heavy gradients with high contrast
- Sci-fi, space, or tech-forward visuals
- Dark mode (light theme only)
- Cold blue-greys
- Stark white (`#FFFFFF`) backgrounds
- Harsh drop shadows
- Aggressive animations

---

## 📁 Implementation Checklist

### Phase 1: Design Tokens (globals.css)
- [ ] Update all CSS custom properties to new color palette
- [ ] Add font imports for DM Sans and Inter
- [ ] Define new spacing scale variables
- [ ] Update shadow variables
- [ ] Remove dark mode theme variables
- [ ] Add "window light" gradient utility class

### Phase 2: Core UI Components
- [ ] Update `Button` component styles
- [ ] Update `Card` component styles
- [ ] Update `Input` and `Textarea` styles
- [ ] Update `Dialog/Modal` styles
- [ ] Update `Sidebar` styles
- [ ] Update `Navigation` styles

### Phase 3: Landing Page
- [ ] Remake Hero section with warm aesthetics
- [ ] Update Feature cards
- [ ] Restyle Testimonials section
- [ ] Update CTA sections
- [ ] Add subtle plant/nature decorative elements
- [ ] Implement "window light" gradient backgrounds

### Phase 4: Dashboard
- [ ] Update dashboard layout background
- [ ] Restyle journal entry cards
- [ ] Update calendar component colors
- [ ] Restyle chat/AI conversation interface
- [ ] Update all data visualizations to warm palette

### Phase 5: Polish & Details
- [ ] Ensure all hover states feel natural
- [ ] Verify focus states for accessibility
- [ ] Add subtle micro-interactions
- [ ] Test responsive design
- [ ] Verify typography hierarchy

---

## 💡 Additional Guidelines

1. **Emotional Impact:** Every design decision should reinforce feelings of calm, safety, and trust. Users are journaling about personal feelings—the interface should feel like a warm, private space.

2. **Accessibility:** Maintain WCAG AA contrast ratios despite the softer palette. The muted forest green (#5C7A5A) on cream provides sufficient contrast.

3. **Consistency:** Use the design tokens everywhere—no one-off colors or ad-hoc values.

4. **Performance:** Keep animations at 60fps by only animating transform and opacity when possible.

5. **Progressive Enhancement:** Ensure the site works without animations for users with reduced motion preferences.

---

## 🔧 Example: globals.css Transformation

```css
@import "tailwindcss";
@import "tw-animate-css";

/* Import fonts */
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');

@theme inline {
  --font-sans: 'Inter', var(--font-geist-sans);
  --font-heading: 'DM Sans', var(--font-geist-sans);
  /* ... other theme mappings */
}

:root {
  --radius: 0.75rem;

  /* Warm Cream Theme */
  --background: #F9F7F4;
  --foreground: #2F2A25;

  --card: #E9E3DA;
  --card-foreground: #2F2A25;

  --popover: #F9F7F4;
  --popover-foreground: #2F2A25;

  --primary: #5C7A5A;
  --primary-foreground: #F9F7F4;

  --secondary: #E9E3DA;
  --secondary-foreground: #2F2A25;

  --muted: #E9E3DA;
  --muted-foreground: #6B6259;

  --accent: #D6C7B7;
  --accent-foreground: #2F2A25;

  --destructive: #CC6A6A;
  --destructive-foreground: #FDECEC;

  --border: #D3C7BA;
  --input: #D3C7BA;
  --ring: #5C7A5A;

  /* Charts - Warm palette */
  --chart-1: #5C7A5A;
  --chart-2: #88A685;
  --chart-3: #C08A3B;
  --chart-4: #D6C7B7;
  --chart-5: #8B7355;

  /* Sidebar - Warm Sand */
  --sidebar: #E9E3DA;
  --sidebar-foreground: #2F2A25;
  --sidebar-primary: #5C7A5A;
  --sidebar-primary-foreground: #F9F7F4;
  --sidebar-accent: #D6C7B7;
  --sidebar-accent-foreground: #2F2A25;
  --sidebar-border: #D3C7BA;
  --sidebar-ring: #5C7A5A;
}

/* Utility: Window Light Gradient Background */
.bg-window-light {
  background: linear-gradient(135deg, #F9F7F4 0%, #E9E3DA 100%);
}

/* Card shadow - warm and soft */
.card-elevated {
  box-shadow: 0 16px 40px rgba(15, 9, 0, 0.08);
}

/* Smooth natural transitions */
.transition-natural {
  transition: all 180ms cubic-bezier(0.22, 0.61, 0.36, 1);
}
```

---

## 📝 Execution Instructions

When implementing this theme remake:

1. **Start with `globals.css`** - Update all design tokens first
2. **Work component by component** - Don't try to change everything at once
3. **Test each section** - Ensure visual consistency before moving on
4. **Use the browser dev tools** - Verify colors match the spec exactly
5. **Check contrast ratios** - Especially for text on cards
6. **Commit frequently** - Make small, reversible changes

---

*This prompt follows LLM best practices: clear structure, explicit specifications, concrete examples, actionable checklists, and explicit constraints. Use this as the complete reference for the MindFold theme transformation.*
