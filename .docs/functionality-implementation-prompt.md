MINDFOLD"S PRD v1

UI change for journal page 

We have already setup the ui/ux for the saas, but a small change in ui is that in the journal page there should be a calender by default like a full area cover big calender showing from the date the account was created and then the user can click on the dates to read the entry or click on the current date to write todays entry.

- Use context7 and docs to accurately implement all the features
- You can change databse scheme strucutre or ad table if it is absolutely necesry and you would need to do it to complete the task assigned to you

## Now for the functionality part:

First get all the tables and schemes from supabase so you won't mess anything up and implement all the functionality necessary.

# Authentication using supabase:

setup email, poassword auth using supabase auth, implement sign up uing name, email, passowrd login using email, passowrd and logout funcitonality too

# For the "How you are" page:

There are metrics showing up on it those are the user aggregated metrics these metrics are the avergae of the mental metrics which are given to each and every entry of the journal.
So implement this functionality.

Then there is a trends chart, implement that based on these metrics.

Then there is a journaling streak implement that too.

# For the "journal" page:

As you know there would be this calender and then the user can click on the date, which entry he wants to read and see the ai reflections and the mental metric score for that particular date. so i want you to add the fucntionality to do that, and also the functionality to add entry view entry delete entry, then the ai reflection and mental metrics using the gemini 2.5 flask free api. The reflection should also ahve like these key moments which explains the user state, liek there should a individual ai refelction box, but also like the lines or words hioghlighte in the entry which tells more and then whent he user hovers or clik on those there woudl be explaination for it.

Implement all this and if i am missing somehting implement that too

# For the "Ask Journal" page:

THe concept of this page is that it will have the context about the users life by reading the entry and summariesing it into usefull insights and storing it, and then the user can ask it questions (subjective to the user) like "why am i not able to hold promises to myself", and the ai will give it a answer tailored to the user and his life, examples from his life, and solutions fiting for his life. IMplement this. THe chats should be saved and the user could create a new chat. The chat windows would be saved for max 30 days and then removed.

# For "billing" page:

I am going to use dodo eventually for payment, but i will do it in future so for now can you just implement non platform(dodo) depenedent stuff

# For "Settings" page:

Implement all the necessary stuff here