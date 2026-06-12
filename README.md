# Desktop Calendar

一个 Electron 桌面日历原型，目标是做成类似 Wallpaper Engine 的美观桌面日历，并逐步接入 Teams、Google Meet 和 Outlook 会议同步。

## 运行

```bash
npm install
npm start
```

## 当前功能

- 无边框桌面应用窗口
- 月历视图
- 本地事件添加
- 当天日程列表
- 清空当天事件
- 托盘常驻，关闭窗口后隐藏到托盘
- 桌面小组件模式
- 无边框窗口全屏模式按钮
- Teams / Outlook / Google Meet 同步入口占位

## 推荐开发路线

1. 先完善桌面日历体验：背景主题、透明度、开机启动、固定到桌面、事件编辑和删除。
2. 接本地数据存储：从 `localStorage` 升级到 SQLite 或 Electron Store。
3. 接会议同步：
   - Microsoft Teams / Outlook：Microsoft Graph Calendar API
   - Google Meet：Google Calendar API
4. 做账号登录：OAuth 2.0 PKCE，不要把 client secret 放进前端代码。
5. 继续完善 Wallpaper Engine 风格桌面体验：当前默认使用稳定的小组件和全屏模式。WorkerW / Progman 嵌入可以保留为后续实验模式。

## 常驻方式

- 点关闭按钮会隐藏到系统托盘，不会退出应用。
- 托盘菜单可以显示/隐藏日历、进入小组件模式、进入全屏桌面、开启开机自启。
- `Ctrl + Alt + C` 显示或隐藏日历。
- `Ctrl + Alt + D` 切换全屏桌面模式。

## VS Code 使用建议

在 VS Code 打开这个文件夹，然后用内置终端运行：

```bash
npm start
```
