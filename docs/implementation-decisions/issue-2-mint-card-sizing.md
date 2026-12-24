# Mint card sizing on Android

Issue: https://github.com/Vidhanvyrs/wdm/issues/2

The owner supplied an emulator screenshot showing the SVG background stopping short of the logo/account text and white seams between capsule panels.

Move horizontal content padding from the MintCard root into an inner content View. The absolute SVG now fills an unpadded frame, while the text retains its 20-point inset. The shared aspect ratio and SVG viewBox scale the artwork consistently across available phone widths. No device-specific offsets or screen-width assumptions are introduced.

Restore matching 60-unit capsule radii and increase overlap to eight SVG units to cover edge seams. Keep the single gradient and glow clipped across the entire card for consistent color. Preserve existing amount auto-sizing and account labels.

Changed frontend/src/ui/MintCard.jsx. Source lint passed. Live native rendering across different device widths remains to be visually checked; the screenshot establishes the prior defect, not verification of this revision. No financial logic changes. The full Android issue remains open.

## Follow-up: eliminate overlap holes

The next screenshot proves that increasing rectangle overlap did not remove the white strips. The gaps follow the overlapping regions of the clip geometry. Replace the three overlapping clip rectangles with one continuous outline tracing their outer silhouette. A single closed path has no overlapping subpaths for the native clipping renderer to cancel. Keep the existing shared gradient, dimensions and content layout. Source lint passed; native visual confirmation remains pending.

## Editable corner radius

The owner requested one editable number instead of SVG path coordinates. Added cornerRadius near the top of MintCard.jsx, defaulting to 45 for less rounded corners. The outline generator recalculates arc endpoints and intersections for the existing eight-unit overlap. Radius is limited to 0–64, matching half the narrowest panel width. Values at or below four merge into a straight silhouette. One continuous outline preserves the fix for overlap holes. This replaces the manually adjusted asymmetric arc values found in the working file with the requested shared control.

Source lint passed. The range endpoints and geometry were checked algebraically; live emulator appearance remains for the owner to preview.

## Trial ticket border

At the owner's request, add a thin black dashed stroke along the generated mint silhouette, closing the visible left/right cut edges. Reuse the outline so changing cornerRadius updates the border as well. The showTicketBorder flag allows quick removal. Source lint passed; aesthetic approval is pending the owner's emulator preview.

## Ticket border refinement

The owner approved the dashed border and requested removal of its vertical left/right cut-edge lines. Remove only those closing strokes; retain the dashed generated silhouette.
