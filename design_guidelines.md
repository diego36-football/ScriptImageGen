# Design Guidelines: Script-to-Image Generation Application

## Design Approach

**Selected Framework**: Material Design 3 (productivity-focused)
**Rationale**: Utility-first application requiring clear information hierarchy, multiple input fields, and efficient workflow management. Material Design provides robust patterns for complex data entry and state management.

**Core Principles**:
- Workflow clarity over visual flair
- Information density with breathing room
- Clear stage progression (Character Setup → Scene Generation)
- Persistent character reference visibility

---

## Typography

**Font Family**: 
- Primary: 'Noto Sans KR' (Korean text)
- Secondary: 'Inter' (English/UI elements)

**Type Scale**:
- Hero/Stage Headers: text-3xl font-bold (30px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base (16px)
- Caption/Meta: text-sm (14px)
- Labels: text-sm font-medium uppercase tracking-wide

---

## Layout System

**Spacing Units**: Tailwind units of 3, 4, 6, 8, 12, 16
- Component padding: p-4, p-6
- Section spacing: space-y-8, space-y-12
- Card gaps: gap-6
- Grid gaps: gap-4

**Container Strategy**:
- Main container: max-w-7xl mx-auto px-6
- Two-column split for character panel: 2/3 main content, 1/3 character sidebar
- Grid layouts: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 for character cards

---

## Component Library

### Navigation
**Top Bar**:
- Fixed header with application title
- Stage indicator showing current workflow step (1: 등장인물 설정 / 2: 장면 생성)
- Progress indicator (linear, subtle)
- Height: h-16

### Stage 1: Character Setup

**Script Input Area**:
- Large textarea: min-h-[400px]
- Monospace font for script readability
- Character count indicator
- "분석 시작" primary button (px-8 py-3)

**Character Grid**:
- 4-column responsive grid
- Each card contains:
  - Character name (text-lg font-semibold)
  - Description excerpt (text-sm, 2 lines, truncated)
  - Generated image placeholder/preview (aspect-square)
  - "이미지 생성" button
  - Status badge (대기중/생성중/완료)

**Character Sidebar** (persistent in Stage 2):
- Compact character list with mini-thumbnails
- Click to expand details
- Visual reference for consistency
- Width: w-80, sticky positioning

### Stage 2: Scene Generation

**Script Input Grid**:
- Accordion-style or tabbed interface for 20 scripts
- Each script panel:
  - Number badge (1-20)
  - Textarea: min-h-[200px]
  - Character counter
  - Auto-save indicator
  - "프롬프트 생성" button
  
**Scene Cards** (generated output):
- Image prompt display (text-sm, p-4, rounded border)
- Character tags showing which characters appear
- "이미지 생성" action button
- Generated image preview area (aspect-video)
- Download button when complete

### Buttons
**Primary Actions**: 
- Solid background with subtle blur effect when over images
- px-6 py-3, rounded-lg
- No hover state changes (component handles internally)

**Secondary Actions**:
- Outlined style, px-4 py-2

### Cards
- Rounded borders (rounded-xl)
- Subtle elevation (shadow-md)
- Padding: p-6
- Borders for organization, not decoration

### Status Indicators
- Inline badges with icons
- Loading spinners for active generation
- Success/error states with clear iconography
- Toast notifications for completion events

---

## Images

**Character Reference Images**:
- Square aspect ratio (aspect-square)
- Thumbnail size in sidebar: w-16 h-16
- Full size in character cards: w-full, max 300px height
- Rounded corners: rounded-lg

**Scene Images**:
- Landscape orientation (aspect-video, 16:9)
- Full width within cards
- Maintain consistent sizing across all 20 scenes

**Placeholders**:
- Light border with dashed style
- Centered icon (image placeholder icon from Heroicons)
- Text: "이미지 생성 대기중"

---

## Workflow & Interactions

**Stage Progression**:
- Stage 1 must complete (minimum 1 character) before Stage 2 unlocks
- Visual lock/unlock states
- Smooth transition between stages

**Real-time Feedback**:
- Generation progress indicators
- Estimated time remaining
- Queue position if multiple generations

**Data Persistence**:
- Auto-save all script inputs
- Cache generated images
- Export/import project functionality

---

## Icons

**Library**: Heroicons (solid & outline variants)

**Key Icons**:
- User icon for characters
- Photo icon for image generation
- Film icon for scenes
- Check/X for status
- Download icon
- Sparkles for AI generation

---

## Accessibility

- High contrast text on all backgrounds
- Clear focus states for keyboard navigation
- Screen reader labels for all interactive elements
- Textarea labels and helpers
- Error messages clearly associated with fields