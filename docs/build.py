#!/usr/bin/env python3
"""Writes docs/index.html, llms.txt, sitemap.xml and robots.txt from one list of facts and questions, so that the page, the search engines and the README say the same.   python3 docs/build.py"""
import html, json, pathlib
D = pathlib.Path(__file__).parent; SITE = "https://codesiddhant.github.io/post-on-social-lite/"; REPO = "https://github.com/codesiddhant/post-on-social-lite"; DAY = "2026-12-29"
BIG = "https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=pages"; TITLE = "Free Instagram Post Preview and Safe Zones"; LONG = f"{TITLE} | Post on Social Lite"
SAY = "See your post on a phone before it is out: safe zones, cut caption, grid tile, and what Instagram and Threads refuse. No upload. Plus a Claude skill that posts it."
QA = [
 ("What is Post on Social Lite?", "A free skill for Claude Code, Codex and other coding agents. It looks at your post, draws it on a phone, tells you what Instagram and Threads would refuse, and sends it to your own account through Meta's official API when you say yes. This page is its first half: it runs in your browser, without the skill."),
 ("Does this page upload my picture?", "No. The file is read by your own browser and stays on your computer. The page has no server behind it."),
 ("What is the safe zone of an Instagram reel?", "The part no button and no caption covers. On a reel of 1080 x 1920 we keep 230 pixels at the top, 480 at the bottom and 230 on the right free of words and faces. The switch under the phone shows it on your own reel. These are our own working numbers, Instagram publishes none."),
 ("How many characters of an Instagram caption are shown before \"more\"?", "About 125, or everything up to the first line break. A caption may have 2,200 characters and, through the API, 30 hashtags; the app itself allows 5 since December 2025."),
 ("Which picture sizes does Instagram take?", "Feed posts from 3:4 to 1.91:1, best 1080 x 1350 or 1080 x 1440. The profile grid cuts every post to 3:4. Through the API only JPEG up to 8 MB. A 9:16 picture is refused as a feed post. Reels are best at 1080 x 1920."),
 ("Can Claude Code post to Instagram?", "Yes, with a skill like this one. It uses Meta's official publishing API with an app of your own, so no password goes anywhere and no robot clicks through the website. You need a professional Instagram account (creator or business)."),
 ("Do I need a Facebook Page or Meta's app review?", "No. The Instagram login of Meta's API works without a Page, and posting to your own account needs no review. Making the small app takes 10 to 20 minutes, once. The skill goes through every click with you."),
 ("Is it allowed to post with a tool?", "Yes. Meta offers this API for it, and it is the one the well-known schedulers use. An account may publish 100 posts in 24 hours through it."),
 ("How is it different from Buffer, Later or Hootsuite?", "Those are websites with a calendar and a team, paid by the month. Here your own coding agent does the work on your own computer: it looks at the film, writes the words, shows you the post and sends it. If you want a calendar to click in, take one of those; Buffer has a good free plan."),
 ("Does it work with Codex, Antigravity, Cursor or OpenCode?", "It is a folder with a SKILL.md, the open format for agent skills, and a tool in plain Node.js. We work with it in Claude Code. If you run it somewhere else, tell us how it went."),
 ("Can it plan posts, answer comments with a link, or post to Facebook, YouTube and TikTok?", "Lite sends the link as text to everybody who commented your word, when you run it. The rest is what the paid big sister does, Post on Social: posts planned for any day and hour, five platforms, and a card with a button in a DM, by itself, day and night. Paid once, no monthly fee."),
]
E_ = html.escape
ic = lambda d: f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
GIT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
ld = [
 {"@context": "https://schema.org", "@type": "WebApplication", "name": "Instagram and Threads post preview by Post on Social Lite", "url": SITE, "description": SAY, "applicationCategory": "MultimediaApplication", "operatingSystem": "Any, in the browser", "browserRequirements": "JavaScript", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "image": f"{SITE}media/og.jpg", "featureList": ["Instagram feed post, carousel and reel on a phone", "Safe zones of a reel", "Where the caption is cut", "The 3:4 tile in the profile grid", "Threads post with character counter", "Checks of size, shape, length and codec"], "author": {"@type": "Person", "name": "Siddhant Gour", "url": "https://www.siddhantgour.com"}, "dateModified": DAY},
 {"@context": "https://schema.org", "@type": "SoftwareSourceCode", "name": "Post on Social Lite", "description": "A free skill for coding agents: checks a post, shows it on a phone and publishes it to Instagram and Threads through Meta's official API.", "url": SITE, "codeRepository": REPO, "programmingLanguage": "JavaScript", "runtimePlatform": "Node.js", "license": f"{REPO}/blob/main/LICENSE", "keywords": "Claude Code skill, post to Instagram from Claude, Instagram API, Threads API, post preview, safe zone, agent skill", "author": {"@type": "Person", "name": "Siddhant Gour", "url": "https://www.siddhantgour.com"}},
 {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in QA]},
]
WAYS = [("In Claude Code, as a plugin", "/plugin marketplace add codesiddhant/post-on-social-lite\n/plugin install post-on-social-lite@codesiddhant-skills"), ("With the skills tool, for Claude Code, Codex, Cursor and others", "npx skills add codesiddhant/post-on-social-lite"), ("By hand, on Mac or Linux", "git clone https://github.com/codesiddhant/post-on-social-lite && cp -R post-on-social-lite/skills/post-on-social-lite ~/.claude/skills/")]
THREE = (D / "lib" / "three.html").read_text()
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{LONG}</title><meta name="description" content="{E_(SAY)}"><link rel="canonical" href="{SITE}"><meta name="theme-color" content="#0b090c">
<meta property="og:type" content="website"><meta property="og:site_name" content="Post on Social Lite"><meta property="og:title" content="{TITLE}"><meta property="og:description" content="{E_(SAY)}"><meta property="og:url" content="{SITE}"><meta property="og:image" content="{SITE}media/og.jpg"><meta property="og:image:width" content="1280"><meta property="og:image:height" content="640"><meta name="twitter:card" content="summary_large_image"><meta name="author" content="Siddhant Gour">
<link rel="icon" href="media/icon.png"><link rel="preload" href="fonts/InterTight-800.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="style.css">
{"".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' + chr(10) for x in ld)}</head>
<body>
<header class="top"><a class="name" href="#try">Post on Social Lite</a><nav aria-label="Page"><a href="#agent">With your agent</a><a href="#install">Install</a><a href="#ways">Lite or more</a><a href="#questions">Questions</a></nav><a class="btn hot" href="{REPO}">{GIT}GitHub</a></header>
<main>
<section id="try" aria-label="Try it">
  <div class="say"><p class="what">Free Instagram and Threads post preview</p><h1>See your post before the world does.</h1><p>Drop a picture or a reel and type the words. This page puts it on a phone, marks what buttons and caption cover, and names what Instagram and Threads would refuse. Nothing is uploaded.</p></div>
    <form class="form" id="form"><label class="drop" id="drop">{ic('<path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>')}<b>Your picture, reel or slides</b><small>Drop them here or press. They stay on your computer.</small><input id="files" type="file" accept="image/*,video/mp4,video/quicktime" multiple></label>
      <label class="field"><span>Caption for Instagram <output id="n-ig"></output></span><textarea id="caption" rows="5" spellcheck="true"></textarea></label>
      <label class="field"><span>Words for Threads <output id="n-th"></output></span><textarea id="threads" rows="3" spellcheck="true"></textarea></label>
      <div class="pair"><label class="field"><span>Your name there</span><input id="name" type="text" autocomplete="off" maxlength="30"></label><label class="field"><span>Topic on Threads</span><input id="topic" type="text" autocomplete="off" maxlength="60"></label></div>
      <div class="row"><button class="btn hot" type="button" id="copy">Copy it for my agent</button><a class="btn" href="#agent">What happens then?</a></div></form>
  <div class="stage"><section aria-label="Instagram"><h2>Instagram</h2><div id="ig"></div><label class="sw" id="sw"><input type="checkbox" id="covered"> What buttons and caption cover</label></section><section aria-label="Threads"><h2>Threads</h2><div id="th"></div></section>
    <div class="wide"><div id="said" aria-live="polite"><h2>What there is to say</h2><ul></ul></div><div><h2>In your profile grid</h2><div id="grid"></div></div></div></div>
</section>
<section id="agent"><div class="head"><h2>Then say it once, and it is out.</h2><p>The skill does the same on your computer, with your coding agent in front of it: it looks at the film, writes the words, shows you the phone, and posts through Meta's official API after your yes. No password, no robot in a browser, no monthly fee.</p></div>
  <div class="steps"><div class="term" aria-label="An example of a chat with a coding agent"><div><i></i><i></i><i></i></div><pre><span class="you">&gt; Post giant-cat.mp4 to Instagram and Threads.</span>

Three stills from the film: a cat as tall as a tower, a helicopter,
a crossing in the evening sun. My first line: "The city has a new mayor."

  <span class="ok"> ok </span>  giant-cat.mp4: 1080 x 1920, 13 seconds
  <span class="ok"> ok </span>  Before "more" a phone shows: "The city has a new mayor."
  <span class="ok"> ok </span>  Threads: 96 of 500 characters

<span class="dim">On a phone: post.look.html. Nothing has been sent.</span> Shall I post it?

<span class="you">&gt; Yes.</span>

  Instagram: it is out. instagram.com/reel/…
  Threads: it is out. threads.com/@you/post/…</pre></div>
  <ol class="list"><li><h3>It never posts without your yes</h3><p>A yes counts for the post you saw. Change a word, and you see it again.</p></li><li><h3>It says no before Meta does</h3><p>Wrong shape, wrong codec, too long: with the one command that repairs it.</p></li><li><h3>It never posts twice</h3><p>When Meta's last answer is lost, it looks whether the post is up. It does not send it again.</p></li><li><h3>Your login stays with you</h3><p>You paste it into a page on your own computer. It never passes through the chat.</p></li></ol></div>
</section>
<section id="install" style="padding-top:0"><div class="head"><h2>Two minutes to install.</h2><p>Node.js 18 or newer, nothing from npm. For the first post you make a small Meta app of your own, 10 to 20 minutes, once; the skill goes through every click with you. Looking works without it.</p></div>
  <div class="get">{"".join(f'<h3>{w}</h3><div class="cmd"><button type="button">Copy</button><code>{E_(c).replace(chr(10), "<br>")}</code></div>' for w, c in WAYS)}<h3>Then say</h3><div class="cmd"><button type="button">Copy</button><code>Use post-on-social-lite: show me this picture as an Instagram post, and write three first lines.</code></div></div>
</section>
<section id="ways" style="padding-top:0"><div class="head"><h2>Four ways to get a post out.</h2></div>
  <div class="scroll"><table><thead><tr><td></td><th>By hand, in the app</th><th>A scheduler website</th><th class="us">Lite, with your agent</th><th>Post on Social</th></tr></thead><tbody>
  <tr><th>Who writes the words</th><td>You</td><td>You, or its AI helper</td><td class="us">Your agent, after it has looked at the film</td><td>The same</td></tr>
  <tr><th>Seeing it before</th><td>While you post</td><td>A preview</td><td class="us">On a phone, with everything Meta would refuse</td><td>The same checks</td></tr>
  <tr><th>Goes out</th><td>When you press</td><td>At the planned hour</td><td class="us">When you say yes</td><td>At any planned hour, in the background</td></tr>
  <tr><th>Where to</th><td>One app at a time</td><td>Many platforms</td><td class="us">Instagram and Threads</td><td>Instagram, Facebook, YouTube, Threads, TikTok drafts</td></tr>
  <tr><th>Answers "link please"</th><td>You</td><td>Another tool</td><td class="us">No</td><td>The link in a DM, after a look whether they follow</td></tr>
  <tr><th>Your laptop is shut</th><td>You have your phone</td><td>It goes on</td><td class="us">Nothing goes out</td><td>With the Pro plan it goes on, from a small server of your own</td></tr>
  <tr><th>Cost</th><td>Your evening</td><td>Buffer from $5 a channel, Later from $18.75, Hootsuite from $69 a month</td><td class="us">Free</td><td>Paid once</td></tr></tbody></table></div>
  <p class="src">Prices read on 29 December 2026 on <a href="https://buffer.com/pricing">buffer.com</a>, <a href="https://later.com/pricing/">later.com</a> and <a href="https://www.hootsuite.com/plans">hootsuite.com</a>, all billed for a year. Buffer also has a free plan: 3 channels with 10 planned posts each. Your coding agent has its own price.</p>
</section>
<section id="three" style="padding-top:0"><div class="head"><h2>One comment, three DMs.</h2><p>Somebody writes your word under a reel. This is what lands in their inbox with Lite, Creator and Pro.</p></div>{THREE}<p class="dmt-fine">The account, the words and the links are examples. The covers were drawn by the Pro pack itself.</p></section>
<section id="more" style="padding-top:0"><div class="big"><div><h2>And when people comment "link"?</h2><p>Lite sends the link as text when you run it. Post on Social, the big sister of this free skill, does it by itself: it plans your posts for days ahead and answers the comments while you sleep.</p><div class="row"><a class="btn hot" href="{E_(BIG)}">See Post on Social</a></div></div><ul><li>Posts for any day and hour, sent in the background</li><li>Instagram, Facebook, YouTube and Threads, drafts for TikTok</li><li>Somebody comments your word: a card with a button goes out in a DM</li><li>First a look whether they follow, with a friendly card if not</li><li>Pro: shut the laptop. It goes on from a small server of your own, mails you when a post is refused, and you talk to it from your phone</li><li>Paid once, no monthly fee</li></ul></div></section>
<section id="questions" style="padding-top:0"><div class="head"><h2>Questions, short answers.</h2></div>{"".join(f'<details{" open" if i == 0 else ""}><summary>{E_(q)}</summary><p>{E_(a)}</p></details>' for i, (q, a) in enumerate(QA))}</section>
</main>
<footer><span>Post on Social Lite, by <a href="https://www.siddhantgour.com?utm_source=github&amp;utm_medium=pages">Siddhant Gour</a></span><a href="{REPO}">Source</a><a href="{E_(BIG)}">Post on Social</a><a href="https://codesiddhant.github.io/3d-animator-lite/">3D Animator Lite</a><a href="https://www.instagram.com/codesiddhant/">Instagram</a><p>Free to use, also for paid work. The skill itself may not be passed on or sold without written permission: <a href="{REPO}/blob/main/LICENSE">licence</a>. The phones are drawings of ours. Instagram and Threads belong to Meta, which has nothing to do with this page. The giant cat was made with <a href="https://www.siddhantgour.com/store/3d-animator?utm_source=github&amp;utm_medium=pages">3D Animator Pro</a>: every hair of him is code.</p></footer>
<div class="note" id="note" role="status"></div><script type="module" src="page.js"></script>
</body>
</html>
'''
(D / "index.html").write_text(page)
(D / "llms.txt").write_text(f"# Post on Social Lite\n\n> {SAY}\n\nSource: {REPO}\nThe paid big sister, with planned posts, five platforms and link cards that go out by themselves: https://www.siddhantgour.com/store/post-on-social\n\n## Install\n\n" + "\n".join(f"- {w}: `{c.replace(chr(10), ' ; ')}`" for w, c in WAYS) + "\n\n## Questions\n\n" + "\n\n".join(f"### {q}\n\n{a}" for q, a in QA) + "\n")
(D / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{SITE}</loc><lastmod>{DAY}</lastmod></url></urlset>\n')
(D / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n"); (D / ".nojekyll").write_text("")
print("index.html", len(page), "bytes | title", len(LONG), "| description", len(SAY), "| questions", len(QA))
