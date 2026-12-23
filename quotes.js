import { dayOfYear } from './dates.js';
export const QUOTES = `You two make ordinary days worth keeping.
Small steps still count, especially the sleepy ones.
Drink some water, then send a silly message.
Today has room for one kind thing.
Home is whoever asks if you've eaten.
Go gently. The list can wait a minute.
A shared cup of chai fixes more than you think.
Progress likes company. You have some.
Be proud of the boring things you finished.
Save one good story for dinner.
Rest is part of the plan, not a break from it.
You don't have to do it all before lunch.
Teamwork: one remembers, one finds the keys.
Say thank you for something tiny today.
Your future selves are quietly cheering.
One focused hour can change the mood of a day.
Choose the soft answer first.
Make a little room for doing nothing together.
It's okay to begin again after lunch.
Some days the win is simply showing up.
Ask a real question and wait for the answer.
The best plans leave space for snacks.
You're on the same side of the table.
Courage can look like sending one email.
Notice the light at least once today.
A hug counts as a productivity tool.
Slow is still moving.
Laugh at something before the day ends.
Tidy one corner and call it a triumph.
Be the reminder they're glad to get.
Little rituals build a big life.
Today's effort doesn't need an audience.
Tired is a message. Listen kindly.
Share the last bite. Or negotiate fairly.
Dream out loud; someone's listening.
Leave the day a bit warmer than you found it.
Done kindly beats done perfectly.
There is always time for one deep breath.
Plan the trip, even the tiny one.
Of all the calendars, this one is ours.`.split('\n');
export const quoteOfDay = date => QUOTES[dayOfYear(date) % QUOTES.length];
