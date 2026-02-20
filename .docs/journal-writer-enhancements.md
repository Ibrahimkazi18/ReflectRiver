# Journal Writer Enhancements

## Overview
This document outlines the finishing touches and enhancements for the MindFold journal writer feature to create a more engaging, interactive, and therapeutic user experience.

---

## 1. Character Limit Implementation

**Requirement:** Implement a strict 1500-character limit per journal entry.

**Details:**
- Users should not be able to type beyond 1500 characters
- The input field should prevent additional character input once the limit is reached
- Display a character counter to help users track their progress

---

## 2. Interactive Typing Animation

**Requirement:** Create a visually engaging word-drop animation that connects typing to the character limit progress bar.

**Details:**
- When the user types any word, create a hollow/silhouette version of that word
- Animate the word falling from its typing position down to the character limit progress bar at the bottom of the journal entry writer
- As the word reaches the progress bar, increment the progress bar proportionally
- The animation should continue until the 1500-character limit is reached
- Ensure smooth, calming animations that align with the space/wave theme of the app

---

## 3. Animated Cat Companion

**Requirement:** Add an interactive cat character to enhance user engagement and create a friendly writing companion.

**Details:**
- Position: Top-left corner of the journal entry writer
- Pose: Cat hanging by one paw, sitting at the edge
- Interaction: Cat's eyes should follow the user's cursor movement
- Alternative interaction: When the user types, the cat's eyes should track the typing activity
- Style: Should match the overall space/calming aesthetic of MindFold
- The cat should feel like a gentle, observant companion during the journaling process

---

## 4. AI Reflection Enhancement

**Requirement:** Refine the AI-generated reflection to provide therapeutic value with appropriate length.

**Details:**
- **Perspective:** Generate AI reflections from a therapist's point of view
  - Use empathetic, supportive language
  - Provide gentle insights and observations
  - Avoid being prescriptive; focus on reflection and validation
- **Length:** Reduce the current AI reflection length by 50 characters
- **Tone:** Maintain a warm, professional, and non-judgmental therapeutic voice
- **Content:** Focus on emotional validation, pattern recognition, and gentle prompts for self-reflection

---

## 5. Streak Badge Repositioning

**Requirement:** Improve the visual hierarchy and placement of the streak badge.

**Details:**
- Location: Position the streak badge in the top-right corner of the page
- Alignment: Place it next to the "How you are" title (title on left, badge on right)
- The badge should be prominently visible to encourage daily journaling habits
- Ensure the badge design complements the space-themed UI

---

## Design Principles

All enhancements should adhere to MindFold's core design principles:
- **Calming aesthetic:** Space-themed with wave elements
- **Smooth animations:** Gentle, non-intrusive movements
- **User engagement:** Interactive elements that encourage regular journaling
- **Therapeutic focus:** Features that support mental wellness and self-reflection