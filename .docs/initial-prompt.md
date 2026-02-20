## MINDFOLD - AI Journal, which reflects on your life and helps you know about yourslef better

so mindfold is an ai journal, which reflects on your life and helps you know about yourslef better, it does this by:
1. Giving you insights about your mental state by analyzing your journal entries and giving you scores on parameters like mental health(0-100), stress(0-100), happiness(0-100), accountability(0-100), burnout-risk(percentage).
2. Analyzing your journal entries and giving you insights about your day, how was you day and what can you improve.
3. You can ask the journal about your life, it will give you insights about your life, and help you understand your life better.

So these are the main core saas featuers we need to implement, and apart from these we will need to implement some features which are standard for all saas like payment, auth, etc.

## Tech Stack

- Next.js
- Supabase
- Gemini Flash 2.0 (for now free api - temporary)
- TailwindCSS
- Shadcn UI

## UI Guidelines

- The app should be modern and minimalistic
- The app should be responsive on all devices
- The app should been in dark mode by default
- The app should have a light mode option, and make it complementory to dark mode

## Theme Colors

- Primary: #050816
- Accent: #74C5FF
- Support: #F5F2EC

## Typography

Headings: Geometric sans (e.g., Poppins / Plus Jakarta Sans style) for modern SaaS feel.

Body: Humanist sans (Inter / SF Pro–style) for journal entries and reflections readability.

## Website Structure

- Home
- About
- Pricing
- Docs
- Login
- Signup
- Dashboard
- - How You Are 
- - Journal
- - Ask Journal
- - Manage Billing
- - Settings

Elaborating the above pages for more clarity

### Home Page

- Navbar:
    - UI:
        - It should be transparent in color and should be fixed at the top of the page with a bit of space from all sides like its floating also make its border rounded and when the user srolls it should get a border and it should be transparent only but a bit blurry like maybe opacity is increased.
    - Content:
        - It should have 3 parts:
            - Logo:
                In this section it should have a logo of the app with a bit of space from all sides.
            - Links:
                In this section it should have 4 links Home, About,Pricing and Docs.
                Upon hover there should be a background box which should be rounded and should be of a color which is suitable for the theme.
            - Button:
                In this section ther should be two buttons Login and Get Started.
                The button for login should have a transparent background and a solid border, and the Get started button should have a solid background. The hover effect should complement the other button.

- Hero Section:
    - UI:
        - It should have a bit of space from all sides.
        - It should have a heading - the heading should be of a font which is bold and should be of a size which is suitable for the theme. And it should be at the top
        - It should have a subheading - the subheading should be of a font which will be best according to the theme and should be of a size which is suitable for the theme.
        - It should have a button - the buttons should be of a font which will be best according to the theme and should have a solid background. The hover effect should complement the other button. they both should be side by side.
        - It should have an image - the image won't be entirely visible in one viewport, as the heading, subheading, buttons will accquire most of the space and the image should be only visible slightly below the buttons. And when user scroll down the image should be visible fully.
    - Content:
        - It should have 3 parts:
            - Heading:
                Life Imitates life
            - Subheading:
                MindFold is a private AI journal that helps you reflect on your days, uncover emotional patterns, and make sense of your life over time.
            - Button:
                1. Get Started
                2. Watch Demo
            - Image:
                keep a placeholder for image for now(keep the resolutions the same)

- HOW IT WORKS (3 STEPS):
  
  - Step 1 — Write
    Write about your day, freely.
    No rules. No pressure. Just your thoughts.

  - Step 2 — Reflect
    MindFold analyzes your entry.
    It reflects emotional tone, recurring themes, and behavioral signals.

  - Step 3 — Understand
    Over time, patterns emerge.
    You begin to understand what affects you — and why.

- CORE FEATURES:
    Feature 1 — Daily Journaling
    - Clean text editor
    - Date-based entries
    - Autosave
    - No distractions

    Feature 2 — AI Reflection
    - After each entry, the AI provides:
        - Emotional summary
        - Key moments detected
        - Gentle insights (not advice-heavy)
        - Reflective questions
    
    Feature 3 — Life Metrics (Soft, Non-Gamified)
    - mental health
    - stress
    - happiness
    - accountability
    - burnout-risk

    Feature 4 — Ask Journal
    - Ask journal about your life
    - Like what happend on 5th of may
    - Why am i feeling this way
    - Why do i keep failing to hold promises
    
    - UI:
        It should cover the entire width of page and each feature should have 2
        columns, in the left column it should have a heading and description (i have made it in bullet point above but convert it into a paragraph) and in the right column it should have an image.
        All the images should be placeholder images for now. and have the same size.

- PRIVACY & TRUST SECTION:
    - We value your privacy and security.
    - Your data is encrypted and stored securely.
    - We do not sell your data.
    - We do not track your data.
    - We do not share your data.
    - We do not use your data for marketing.
    - We do not use your data for advertising.
    - We do not use your data for any other purpose.

    - UI:
        it should be centerd and have space around and also make it paragraph i have just listed bullet points above.

- PRICING:
    - only one plan with pricing of about 9.99 dollars per month.
    - Daily journaling (1 entry/day)
    - AI reflections
    - Ask Journal (reasonable monthly cap)
    - Scores, streaks, burnout indicators

    - UI:
        should cover the entire width of the page and have space around should have rounded corners and inside that there should be two columns, in the left the princing and the features and the buy button and in the right the image.

- FOOTER:
    I don't know about this make something which will fit the website

### About
    Make them as you like, but make them good and fitting. Just remeber to make it such that it fits perfectly with entire website theme

### Pricing
    You know as i have explined in the pricing section of the home page just one prcing make the page accordingly. Just remeber to make it such that it fits perfectly with entire website theme

### Docs
    Make them as you like, but make them good and fitting. Just remeber to make it such that it fits perfectly with entire website theme

### Sign Up

- There should be a form with:
    - Name
    - Email
    - Password
    And then the sign up button
    "Already have an account? Login here"
    the Login here should be a link

### Login Page

- There should be a form with:
    - Email
    - Password
    And then the sign up button
    "Don't have an account? Sign up here"
    the Sign up here should be a link

### Dashboard
   - IT should have a sidebar and this would be common for all its sub pages 
   - the sidebar should have icons and links to the sub pages and on top there should be the app name and logo
   - the sub pages should be:
    - How You Are
    - Journal
    - Ask Journal
    - Billing
    - Settings
    - logout (this one should be at the bottom most)

#### How You Are
    - It should have a heading and a subheading
    The heading should be "How You Are" and there should be cards and compoennts which will reperesent these parameters"Your mental health, stress, happiness, accountability, and burnout risk."
    they should have a ring which will show all the scores and percentage and below that there should be a small description.
    - And below these cards there should be a line graph which will show the trend of the parameters over time.
    - And below that there should be a github like graph which will show the streak of journaling.

#### Journal
    - It should have a heading and a subheading
    The heading should be "Journal" and there should be two columns, in the left column it should show the journal entires in a timeline fashion and the user can click on them and they will open in the right column.
    The left column should cover 30 percent of the space and the right column 70 percent and the right column should have a form with:
    - Date (it should be auto set to todays)
    - Entry
    And then the button to save and reflect
    -The form should look like a form but a text editor should be there for the entry.
    - when the user saves and reflects the entry should be added to the left column and there should be AI reflection below the entry in small card below the entry. And the text which reflects these things should be highlighted in the entry and when the user hovers over it there should be the explaination of the reflection.

#### Ask Journal
    - It should have a heading
    The heading should be "Ask Journal" and there should be a chat window:
    where the user cna ask questions to the journal and the journal should answer them.
    - show them examples of questions they can ask, "What happened on 5th of may", "Why am i feeling this way", "Why do i keep failing to hold promises"

#### Billing
    You can keep this section as you see fit, make it such that there should be all sections covered which are important for billing in saas. Just remeber to make it such that it fits perfectly with entire website theme

#### Settings
    user can change name, passward, dark mode or light mode, then can reset the journal or delete the account

    You can keep the UI as you see fit.Just remeber to make it such that it fits perfectly with entire website theme

So your task is to create the UI/UX for the above listed things make sure to make it such that it fits perfectly with entire website theme.

