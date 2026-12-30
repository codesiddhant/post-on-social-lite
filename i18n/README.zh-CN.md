<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/cover-loop.webp" width="100%" alt="Post on Social Lite：在 Claude Code 里发布 Instagram 和 Threads"></a></p>

<h1 align="center">Post on Social Lite：在 Claude Code 里发布 Instagram 和 Threads</h1>

<p align="center"><b>说一句，就发出去了。</b><br>
你的编程智能体先看素材，再写文案，把帖子放到手机画面里给你看，你点头之后才发布。<br>使用 Meta 官方 API。不需要密码，不用浏览器机器人，没有月费，也不用装任何 npm 包。</p>

<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/button-live.png" width="340" alt="直接在浏览器里用你自己的图片或 Reels 试试"></a>&nbsp;&nbsp;<a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/button-store.png" width="340" alt="Post on Social"></a></p>

<p align="center"><a href="../README.md">English</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a></p>

## 在 Meta 拒绝之前，它先看到什么？

<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/what-it-sees.webp" width="100%" alt="在 Meta 拒绝之前，它先看到什么？"></a></p>

**[直接在浏览器里用你自己的图片或 Reels 试试](https://codesiddhant.github.io/post-on-social-lite/)** 不会上传任何文件，也不需要账号。

| | |
|---|---|
| **形状** | 信息流 3:4 到 1.91:1，Reels 为 9:16 |
| **Reels 安全区** | 上方 230、下方 480、右侧 230 像素会被按钮和文案挡住 |
| **第一行** | 手机上大约只显示 125 个字符 |
| **主页网格** | 每个帖子都会被裁成 3:4 |
| **视频** | 时长、编码、帧率、大小 |
| **文字** | Instagram 2,200 个字符，Threads 500 个 |

## 怎样在 Claude Code 里发 Instagram？

```
> Post giant-cat.mp4 to Instagram and Threads.

  First line: "The city has a new mayor."
  Here it is on a phone. Nothing has been sent. Shall I post it?

> Yes.

  Instagram: it is out. https://www.instagram.com/reel/...
  Threads: it is out. https://www.threads.com/@you/post/...
```

1. 没有你的同意，什么都不会发出去。
2. 同一个帖子不会发两次。
3. 登录令牌只粘贴在你自己电脑的页面里，不会经过聊天。
4. 你的原始文件不会被改动。

## 怎样安装？

```
/plugin marketplace add codesiddhant/post-on-social-lite
/plugin install post-on-social-lite@codesiddhant-skills
```

```
npx skills add codesiddhant/post-on-social-lite
```

需要 Node.js 18 或更高版本。第一次真正发布前，需要一个 Instagram 专业账号和一个你自己的小型 Meta 应用：免费，个人账号无需审核，一次性花 10 到 20 分钟，智能体会一步一步带你做。

## Lite 还是完整版？

<p align="center"><a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/three-dms.webp" width="100%" alt="Lite, Creator, Pro"></a></p>

|  | Lite，免费 | [Post on Social](https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme) |
|---|---|---|
| **发布时间** | 你同意的时候 | 任何预定时间，在后台自动发 |
| **平台** | Instagram、Threads | Instagram、Facebook、YouTube、Threads，TikTok 草稿 |
| **有人评论“链接”** | 你运行一行命令，链接以文字私信发出 | 自动用私信发送链接，并先看对方是否关注 |
| **合上笔记本电脑之后** |  | Pro 版在你自己的小服务器上继续工作：帖子被拒会发邮件给你，你可以用手机和它对话 |
| **价格** | 免费 | 一次付费 |

<p align="center"><a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/button-store.png" width="340" alt="Post on Social"></a></p>

**[完整说明（英文）](../README.md)**

可以免费使用，包括商业工作。未经 Siddhant Gour 书面许可，不得转发、转售或再分发本技能，修改后也不行。 [LICENSE](../LICENSE)
