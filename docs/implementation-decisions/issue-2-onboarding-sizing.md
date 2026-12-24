# Android onboarding sizing

Issue: https://github.com/Vidhanvyrs/wdm/issues/2

## Decision and reason

The emulator screenshots show the welcome artwork and text pushing the next button below the viewport. WelcomeScreen used the shared scrolling Page and a width-driven square illustration. This let the screen grow beyond the available safe-area height.

Use a fixed flex container for all three onboarding steps. Keep the header, copy and navigation in the layout; let the illustration consume and shrink within the remaining height using contain scaling. The second step reserves its content sheet and lets its artwork shrink. Existing root safe-area handling supplies the usable bounds.

Disabling scroll on the original container alone would hide the overflow. Reducing the artwork to one fixed pixel height would fit only a subset of phones. Flexible illustration height addresses the cause without changing shared financial screens.

## Implementation and evidence

Changed frontend/src/preview/WelcomeScreen.jsx. No financial, authentication, storage or backend behavior changed. Smaller gaps in the second step preserve space for its choices and navigation.

The user's emulator screenshots establish the original failure. Formatting and lint checks cover the source change; live emulator appearance has not been inspected by the agent. Extremely small windows and large accessibility font settings still need visual qualification. This fix does not close the full Android baseline issue.

## Follow-up: balance the second step

The next emulator screenshot shows the panel pinned too low and a capped illustration leaving unused upper space. Remove the second illustration's 320-point cap and give the panel a 45% flex basis with room to grow. Its content remains the minimum required height; remaining upper space belongs to the illustration. This brings the panel upward on tall screens without positioning either section with absolute coordinates. The first and third steps retain their existing layout.

Source lint passed. Visual balance still needs confirmation on the running emulator and smaller device sizes.

## Owner correction: restore panel position

The owner rejected the larger panel share. Restore its content-sized layout and earlier position. Keep the illustration uncapped and enlarge its rendered size by 20% without changing the panel's layout allocation. This preserves the approved panel and targets the illustration alone. The artwork may extend into surrounding whitespace; check its edges on the emulator.
