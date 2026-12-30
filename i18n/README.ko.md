<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/cover-loop.webp" width="100%" alt="Post on Social Lite: Claude Code에서 Instagram과 Threads에 올리기"></a></p>

<h1 align="center">Post on Social Lite: Claude Code에서 Instagram과 Threads에 올리기</h1>

<p align="center"><b>한마디면 올라갑니다.</b><br>
코딩 에이전트가 영상을 보고, 글을 쓰고, 휴대폰 화면으로 보여 줍니다. 당신이 좋다고 해야 올립니다.<br>Meta 공식 API를 씁니다. 비밀번호도, 브라우저 로봇도, 월 요금도, npm 패키지도 없습니다.</p>

<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/button-live.png" width="340" alt="내 사진이나 릴스로 브라우저에서 바로 해 보기"></a>&nbsp;&nbsp;<a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/button-store.png" width="340" alt="Post on Social"></a></p>

<p align="center"><a href="../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a></p>

## Meta가 거절하기 전에 무엇을 보나요?

<p align="center"><a href="https://codesiddhant.github.io/post-on-social-lite/"><img src="../media/what-it-sees.webp" width="100%" alt="Meta가 거절하기 전에 무엇을 보나요?"></a></p>

**[내 사진이나 릴스로 브라우저에서 바로 해 보기](https://codesiddhant.github.io/post-on-social-lite/)** 파일은 업로드되지 않고 계정도 필요 없습니다.

| | |
|---|---|
| **모양** | 피드는 3:4에서 1.91:1, 릴스는 9:16 |
| **릴스 안전 영역** | 위 230, 아래 480, 오른쪽 230픽셀은 버튼과 글에 가려집니다 |
| **첫 줄** | 휴대폰에는 약 125자만 보입니다 |
| **프로필 그리드** | 모든 게시물이 3:4로 잘립니다 |
| **동영상** | 길이, 코덱, 프레임, 용량 |
| **글** | Instagram 2,200자, Threads 500자 |

## Claude Code에서 Instagram에 어떻게 올리나요?

```
> Post giant-cat.mp4 to Instagram and Threads.

  First line: "The city has a new mayor."
  Here it is on a phone. Nothing has been sent. Shall I post it?

> Yes.

  Instagram: it is out. https://www.instagram.com/reel/...
  Threads: it is out. https://www.threads.com/@you/post/...
```

1. 당신이 허락하지 않으면 아무것도 나가지 않습니다.
2. 같은 게시물을 두 번 보내지 않습니다.
3. 로그인 토큰은 내 컴퓨터의 페이지에만 붙여 넣습니다. 채팅을 거치지 않습니다.
4. 원본 파일은 그대로 둡니다.

## 설치

```
/plugin marketplace add codesiddhant/post-on-social-lite
/plugin install post-on-social-lite@codesiddhant-skills
```

```
npx skills add codesiddhant/post-on-social-lite
```

Node.js 18 이상이 필요합니다. 첫 게시물을 올리기 전에 Instagram 프로페셔널 계정과 나만의 작은 Meta 앱이 필요합니다. 무료이고, 내 계정이라면 심사가 없으며, 처음 한 번 10~20분이 걸립니다. 에이전트가 하나씩 안내합니다.

## Lite와 유료판

<p align="center"><a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/three-dms.webp" width="100%" alt="Lite, Creator, Pro"></a></p>

|  | Lite, 무료 | [Post on Social](https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme) |
|---|---|---|
| **올라가는 때** | 허락하는 순간 | 예약한 시간에 백그라운드로 |
| **올리는 곳** | Instagram, Threads | Instagram, Facebook, YouTube, Threads, TikTok 초안 |
| **누가 “링크”라고 댓글을 달면** | 명령 한 줄을 실행하면 링크가 글자 그대로 DM으로 갑니다 | 팔로우를 확인하고 DM으로 링크를 보냅니다 |
| **노트북을 닫으면** |  | Pro 플랜은 내 작은 서버에서 계속 일합니다. 게시물이 거부되면 메일이 오고, 휴대폰으로 말을 걸 수 있습니다 |
| **가격** | 무료 | 한 번만 결제 |

<p align="center"><a href="https://www.siddhantgour.com/store/post-on-social?utm_source=github&utm_medium=readme"><img src="../media/button-store.png" width="340" alt="Post on Social"></a></p>

**[자세한 설명(영어)](../README.md)**

업무용으로도 무료입니다. Siddhant Gour의 서면 허락 없이 이 스킬을 공개, 재판매, 공유, 재배포할 수 없습니다. 고친 버전도 마찬가지입니다. [LICENSE](../LICENSE)
