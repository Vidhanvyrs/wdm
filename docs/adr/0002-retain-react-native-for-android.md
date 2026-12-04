# Retain React Native for the Android-first product

WDM already uses React Native with Expo. Retain this stack for the Android-first product instead of migrating to Capacitor to obtain mobile packaging. A migration would replace existing UI work without establishing that native SMS access, background behavior, or distribution would improve. Evaluate the native SMS integration within the retained stack and use a development build when custom native code is required.

iOS delivery is outside the initial scope. Native platform permissions and store policies remain constraints regardless of the UI framework.
