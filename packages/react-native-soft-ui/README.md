# react-native-soft-ui

[![npm version](https://img.shields.io/npm/v/react-native-soft-ui)](https://www.npmjs.com/package/react-native-soft-ui)
[![npm downloads](https://img.shields.io/npm/dm/react-native-soft-ui)](https://www.npmjs.com/package/react-native-soft-ui)
[![license](https://img.shields.io/npm/l/react-native-soft-ui)](https://www.npmjs.com/package/react-native-soft-ui)
![Really Really Ridiculously Good Looking](https://img.shields.io/badge/Really%20Really%20Ridiculously%20Good%20Looking-cyan?logo=data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPCEtLSBMaWNlbnNlOiBNSVQuIE1hZGUgYnkgVHdpdHRlcjogaHR0cHM6Ly9naXRodWIuY29tL3R3aXR0ZXIvdHdlbW9qaSAtLT4KPHN2ZyB3aWR0aD0iODAwcHgiIGhlaWdodD0iODAwcHgiIHZpZXdCb3g9IjAgMCAzNiAzNiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIgYXJpYS1oaWRkZW49InRydWUiIHJvbGU9ImltZyIgY2xhc3M9Imljb25pZnkgaWNvbmlmeS0tdHdlbW9qaSIgcHJlc2VydmVBc3BlY3RSYXRpbz0ieE1pZFlNaWQgbWVldCI+PHBhdGggZmlsbD0iIzY2NzU3RiIgZD0iTTggMjdzLTIgNC0yIDZzNCAzIDEyIDNzMTItMSAxMi0zcy0yLTYtMi02SDh6TTkgNkM2IDYgNiA3IDUgMTZjLS45OTQgOC45NDUgMCAxMCA0IDEwYzIgMCAyLTIwIDAtMjB6bTE4IDBjMyAwIDMgMSA0IDEwYy45OTQgOC45NDUgMCAxMC00IDEwYy0yIDAtMi0yMCAwLTIweiI+PC9wYXRoPjxwYXRoIGZpbGw9IiNDQ0Q2REQiIGQ9Ik04IDNzMS0zIDEwLTNzMTAgMyAxMCAzczEgNiAxIDE0cy0xIDE0LTEgMTRzLTEgMi0xMCAycy0xMC0yLTEwLTJzLTEtMy0xLTE0UzggMyA4IDN6Ij48L3BhdGg+PHBhdGggZmlsbD0iIzY2NzU3RiIgZD0iTTI4IDhjMC0xLTMtNC0xMC00UzggNyA4IDhjMCAuODA3IDQuNTQ4IDEuNjEyIDYuMzExIDEuODk0QzE0Ljk5OSAxMi41NDggMTUgMTggMTUgMThjLjgwNS0zLjIxOC4zMTUtNy4wNzkuMDkzLTguNDY3QzE1LjI5NSA4Ljk0MiAxNS45NDEgOCAxOCA4YzMgMCAzIDIgMyAyaC4wMDJjLS4yMzQgMS42NTctLjU2NiA1LjA4OS4xNjIgOGMwIDAgLjAwMi01LjQ5MS42OTctOC4xMzRDMjMuNzI3IDkuNTYyIDI4IDguNzgyIDI4IDh6Ij48L3BhdGg+PHBhdGggZmlsbD0iIzY2NzU3RiIgZD0iTTE0IDIwYzAtMSAyLTMgNC0zczQgMiA0IDNzLTEgMS00IDFzLTQgMC00LTF6bS0yIDRzMi0yIDYtMnM2IDIgNiAycy0yLTEtNi0xcy02IDEtNiAxem0wIDJjMC0xIDItMiA2LTJzNiAxIDYgMnMtMSAxLTYgMXMtNiAwLTYtMXoiPjwvcGF0aD48L3N2Zz4=)

Neumorphism UI library made with accessibility in mind.

## Gallery

<table>
  <tr>
    <td align="center">
      <img src="https://raw.githubusercontent.com/picked-frames/react-native-soft-ui/main/docs/zoolander/flume-layout.png" alt="Flume layout demo" width="240"><br>
      <sub><b>Flume</b></sub>
    </td>
    <td align="center">
      <img src="https://raw.githubusercontent.com/picked-frames/react-native-soft-ui/main/docs/zoolander/amped-layout.png" alt="Amped layout demo" width="240"><br>
      <sub><b>Amped</b></sub>
    </td>
    <td align="center">
      <img src="https://raw.githubusercontent.com/picked-frames/react-native-soft-ui/main/docs/zoolander/form-layout.png" alt="Form layout demo" width="240"><br>
      <sub><b>Form</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="https://raw.githubusercontent.com/picked-frames/react-native-soft-ui/main/docs/zoolander/git-project-layout.png" alt="Git Project layout demo" width="240"><br>
      <sub><b>Git Project</b></sub>
    </td>
    <td align="center">
      <img src="https://raw.githubusercontent.com/picked-frames/react-native-soft-ui/main/docs/zoolander/fitness-layout.png" alt="Fitness layout demo" width="240"><br>
      <sub><b>Fitness</b></sub>
    </td>
    <td align="center">
      <img src="https://raw.githubusercontent.com/picked-frames/react-native-soft-ui/main/docs/zoolander/knobs.png" alt="Knobs demo" width="240"><br>
      <sub><b>Knobs</b></sub>
    </td>
  </tr>
</table>

## Requirements

Tested on iOS 18+ devices and Android 16 devices. If you're using a lot of components, you may find performance issues on older devices and lower OS versions.

## Install (in your app)

`npm install react-native-soft-ui` — just don't forget to *also install the peer dependencies.*

## Develop (in this repo)

```sh
npm install
npm run build
cd example
npm run start
```

Tip: Use Argent from swmansion for quick agent feedback loops, this repo is set up for it.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). AI assistants may help write code changes, but **pull request and issue descriptions must be written by a human.**

## License

MIT © [Bryce McMath](https://github.com/picked-frames) — see [LICENSE](./LICENSE).
