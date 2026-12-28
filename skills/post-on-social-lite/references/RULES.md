# What Meta takes, and where it says so

Read on 29 December 2026. `scripts/lib/rules.js` holds the same numbers. Meta changes them without a word; when it refuses something, the tool shows Meta's own reason.

| Instagram | | Source |
|---|---|---|
| Posts through the API | 100 in 24 hours, a carousel counts as one. `node post.mjs accounts` shows your own number | [content publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing) |
| Pictures | JPEG only, 8 MB | [media reference](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media) |
| Shape of a picture | 3:4 to 1.91:1. Meta's page still says 4:5; 3:4 went through and was shown whole in [a published test of 30 October 2026](https://preflight.social/rules/tracker) | |
| Carousel | 2 to 20 pictures or videos, all cut to the shape of the first | content publishing |
| Reel | 3 seconds to 15 minutes, 300 MB, H.264 or H.265, 23 to 60 pictures a second, 1920 pixels wide at most, table of contents in front | media reference |
| Heavy reels | above about 60 MB our own uploads were refused now and then (error 2207077) | our own practice |
| Caption | 2,200 characters, 30 hashtags, 20 @names. The app itself allows 5 hashtags since December 2025 | media reference |
| Alternative text | 1,000 characters, pictures only | media reference |
| Zone under buttons and caption of a reel | 230 pixels at the top, 480 at the bottom, 230 on the right, of 1080 x 1920 | our own practice, not a rule of Meta |

| Threads | | Source |
|---|---|---|
| Posts through the API | 250 in 24 hours | [posts](https://developers.facebook.com/docs/threads/posts) |
| Text | 500 characters, an emoji counts as its bytes | posts |
| Pictures | JPEG or PNG, 8 MB, up to 10:1 | [overview](https://developers.facebook.com/docs/threads/overview) |
| Video | up to 5 minutes, 1 GB, H.264 or H.265, 23 to 60 pictures a second | overview |
| Carousel | 2 to 20 | posts |
| Topic | one, 1 to 50 characters, without `.` and `&` | posts |
