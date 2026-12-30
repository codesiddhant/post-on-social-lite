<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/cover-loop.webp" width="100%" alt="Post on Social Lite：Claude Code から Instagram と Threads に投稿"></a></p>

<h1 align="center">Post on Social Lite：Claude Code から Instagram と Threads に投稿</h1>

<p align="center"><b>ひとこと言えば、投稿されます。</b><br>
コーディングエージェントが素材を見て、文章を書き、スマホの画面で見せてくれます。あなたが「はい」と言ってから投稿します。<br>Meta の公式 API を使います。パスワードも、ブラウザのロボットも、月額料金も、npm パッケージも要りません。</p>

<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/button-live.png" width="340" alt="自分の写真やリールをブラウザで試す"></a>&nbsp;&nbsp;<a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/button-store.png" width="340" alt="Post on Social"></a></p>

<p align="center"><a href="../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a></p>

## Meta に断られる前に、何を見るのか

<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/what-it-sees.webp" width="100%" alt="Meta に断られる前に、何を見るのか"></a></p>

**[自分の写真やリールをブラウザで試す](https://codesiddhant.github.io/post-on-social-lite/)** アップロードはされません。アカウントも不要です。

| | |
|---|---|
| **形** | フィードは 3:4 から 1.91:1、リールは 9:16 |
| **リールのセーフゾーン** | 上 230、下 480、右 230 ピクセルはボタンと文章に隠れます |
| **最初の一行** | スマホに出るのは約 125 文字まで |
| **プロフィールのグリッド** | どの投稿も 3:4 に切り抜かれます |
| **動画** | 長さ、コーデック、フレーム数、容量 |
| **文章** | Instagram は 2,200 文字、Threads は 500 文字 |

## Claude Code から Instagram に投稿するには

```
> Post giant-cat.mp4 to Instagram and Threads.

  First line: "The city has a new mayor."
  Here it is on a phone. Nothing has been sent. Shall I post it?

> Yes.

  Instagram: it is out. https://www.instagram.com/reel/...
  Threads: it is out. https://www.threads.com/@you/post/...
```

1. あなたの「はい」なしには何も投稿しません。
2. 同じ投稿を二度送りません。
3. ログイン用トークンは自分のパソコンのページに貼るだけ。チャットは通りません。
4. 元のファイルには手を加えません。

## インストール

```
/plugin marketplace add codesiddhant/post-on-social-lite
/plugin install post-on-social-lite@codesiddhant-skills
```

```
npx skills add codesiddhant/post-on-social-lite
```

Node.js 18 以上が必要です。最初の投稿の前に、Instagram のプロアカウントと、自分用の小さな Meta アプリを用意します。無料で、自分のアカウントなら審査は不要、最初の一度だけ 10 分から 20 分です。エージェントが一つずつ案内します。

## Lite と有料版の違い

<p align="center"><a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/three-dms.webp" width="100%" alt="Lite, Creator, Pro"></a></p>

|  | Lite（無料） | [Post on Social](https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme) |
|---|---|---|
| **投稿のタイミング** | 「はい」と言ったとき | 予約した時刻にバックグラウンドで |
| **投稿先** | Instagram、Threads | Instagram、Facebook、YouTube、Threads、TikTok の下書き |
| **「リンクください」のコメント** | コマンドを 1 行実行すると、リンクが文字の DM で届きます | フォローを確かめて、DM でリンクを送ります |
| **ノートパソコンを閉じても** |  | Pro プランなら自分の小さなサーバーで動き続けます。投稿が拒否されたらメールが届き、スマホから話しかけられます |
| **価格** | 無料 | 一度だけの支払い |

<p align="center"><a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/button-store.png" width="340" alt="Post on Social"></a></p>

**[くわしい説明（英語）](../README.md)**

仕事でも無料で使えます。Siddhant Gour の書面による許可なしに、このスキルを公開、転売、共有、再配布することはできません。改変したものも同じです。 [LICENSE](../LICENSE)
