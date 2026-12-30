# Connecting your own account, once

Meta lets nobody post through its API without an app. You make a small one for yourself. It costs nothing, needs no review by Meta for your own account, and takes 10 to 20 minutes. Names of buttons are those of December 2026; when a page looks different, look for the same idea.

*For the agent: go one step at a time and wait after each. The person signs in and types every password, code and token. You never see the login.*

## What you need

- An Instagram account of the kind **professional** (creator or business): in the app, Settings, Account type and tools. A private account cannot use the API.
- For Threads: a **public** profile. From 22 March 2027 on, Meta wants it to belong to somebody over 18.
- A Facebook login for developers.facebook.com.

## 1. The app

1. Open [developers.facebook.com/apps](https://developers.facebook.com/apps), press **Create app**, give it a name such as "My posting tool".
2. As use cases take **Manage messaging & content on Instagram** and **Access the Threads API**. One is enough if you only want one.
3. **App settings, Basic**: put the address of any public page of yours into **Privacy Policy URL**.

## 2. Instagram

1. In the app: Use cases, the Instagram one, **Customize**, then **API setup with Instagram login**.
2. Under **Generate access tokens** press **Add account** and sign in to your Instagram. If it asks for a tester first: App roles, Roles, add your Instagram name as **Instagram tester**, and accept in Instagram under Settings, Website permissions, Apps and websites, Tester invites.
3. Allow **basic access** and **content publishing** (`instagram_business_basic`, `instagram_business_content_publish`). Nothing else is needed for posting.
4. Press **Generate token** and copy it.
5. `node post.mjs connect instagram` opens a page on your own computer. Paste it there, press Connect.

### The link in a DM

`node post.mjs link WORD https://...` sends the link to people who wrote a word under your post. For that your login needs two more permissions:

1. Same place, **API setup with Instagram login**: also allow **manage comments** and **manage messages** (`instagram_business_manage_comments`, `instagram_business_manage_messages`), then **Generate token** again and connect again with the new one.
2. In the Instagram app: Settings, Messages and story replies, Message controls, **Connected tools: Allow access to messages** on.
3. At the top of the app's dashboard switch it from **Development** to **Live** (it needs the privacy address from step 1.3). In Development, Meta lets you write only to people with a role in your app.

For your own account that is all: no review.

## 3. Threads

1. In the app: Use cases, **Access the Threads API**, **Customize**: add `threads_content_publish` beside `threads_basic`.
2. App roles, Roles, **Add people, Threads tester**, your Threads name. Accept in Threads under Settings, Account, **Website permissions, Invites**.
3. Back in the use case, **Settings**, **User Token Generator**: press **Generate access token** beside your profile. (If the page wants three callback addresses before it saves, the address of your own website with `/callback` behind it does it: the generator does not use them.)
4. `node post.mjs connect threads`, paste, Connect.

## 4. Switch the app to Live

What an app in development mode posts may be seen only by people with a role in it. Switch it to **Live** at the top of the dashboard before the first real post.

## 5. The address for a minute: nothing to do

Meta takes no file, it fetches one from a public address. The tool makes such an address for the minute of the post, through `ssh` and the free tunnel of [Pinggy](https://pinggy.io). `ssh` is part of macOS, Linux and Windows, so there is nothing to install and no account to make. We tried it with Meta itself on 29 December 2026: a picture, a carousel picture, a reel and both kinds on Threads were read from it.

Only the files of this one post can be reached there, each under a random name of 48 letters, and only while the post is being made. The tunnel sees the file on its way, nothing else. If your network blocks it, the tool takes Cloudflare's `cloudflared` when that is installed. A file that has an https address already needs no tunnel: write the address into `files`.

`ffmpeg` is needed when a picture is no JPEG or a video needs a copy. On a Mac pictures work without it.

## 6. Look whether it works

`node post.mjs doctor`, then `node post.mjs accounts`. A login lasts 60 days and is renewed by itself whenever you post, from its eighth day on. If you do not post for two months, make a new one.

## When something does not work

| What you read | What it is |
|---|---|
| "no longer accepts the login" | The token has ended, the password was changed, or the wrong one was pasted: the Instagram page wants the Instagram token, Threads its own |
| "could not fetch the file" | The address was not ready or the line is slow. Once more. Twice in a row: put the file on your own website and use its address |
| "said no ... (code 10)" or "(code 200)" | A permission is missing: step 2.3 or 3.1, then a new token |
| The post is out, and only you can see it | The app is still in development mode: step 4 |
| "holds this post back as possible spam" | Wait some hours. Do not send it again and again |

To take everything away: `node post.mjs forget instagram`, then in Instagram: Settings, Website permissions, Apps and websites, remove the app.
