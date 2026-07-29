# PDF Fuzz frontend design contract

## 1. Atmosphere

Operational document-search workspace. Quiet, monochrome surfaces keep uploaded PDFs and search state primary. Destructive actions are explicit, compact, and confirmed before execution.

## 2. Color

Use existing shadcn semantic tokens from `src/index.css`: `background`, `foreground`, `card`, `muted`, `border`, `primary`, and `destructive`. Light mode is white/near-black; dark mode is charcoal/near-white. Never introduce raw colors for product controls; destructive actions use the existing `destructive` token.

## 3. Typography

`Inter Variable` is the sole UI font. Headings use `font-heading` at medium weight; supporting copy is `text-sm` or `text-xs` with `text-muted-foreground`. File names may wrap using `break-all`.

## 4. Spacing and layout

The app has a padded full-viewport shell (`p-4`, `md:p-6`) and a centered `max-w-7xl` workspace. Sidebar is a fixed-width responsive card (`max-w-xs`); controls use `gap-1` or `gap-2`; panel content uses `space-y-3`. Dialogs preserve the existing rounded `rounded-4xl` profile.

## 5. Components

Use existing shadcn primitives only. Sidebar actions are small `Button` controls. Confirmation uses the controlled `Dialog` primitive with a title, explanatory copy, Cancel, and a `variant="destructive"` submit action. Empty or disabled destructive actions must remain unavailable until a selection exists.

## 6. Motion

Reuse dialog overlay/content opacity and transform transitions supplied by the dialog primitive. Do not add decorative motion. Loading feedback is limited to existing spinner/icon states.

## 7. Depth

Cards use existing borders; dialogs use the established popover surface, subtle ring, blur overlay, and `shadow-xl`. Avoid new gradients, bespoke shadows, or elevated visual language.

## 8. Accessibility and accepted debt

Destructive controls require visible, explicit labels and a confirmation dialog describing permanent removal of indexed content, derived images, original storage, and metadata. Buttons remain keyboard reachable and use semantic button/dialog elements. Existing folder-input TypeScript suppression is pre-existing accepted debt and is outside this feature.
