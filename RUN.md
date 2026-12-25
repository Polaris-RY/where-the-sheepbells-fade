# 在 U 盘运行项目

**网页试玩**：双击 [双击试玩.html](双击试玩.html)，或打开 [WebDemo/index.html](WebDemo/index.html)，使用 Chrome 或 Edge，无需安装、下载或启动本地服务器。移动网页版本时请保留完整的 `WebDemo` 文件夹。

网页可从第一章牧场连续玩到第五章归途，也可用右上角“章节”直接进入任一章。迷路时按 H，靠近目标按 E，按 Esc 暂停。详细操作见 [试玩说明](WebDemo/试玩说明.txt)。网页是简化版，部分剧情通过文字、部分小游戏通过二维交互呈现。

网页进度按章写入浏览器 localStorage（`windbell.web.v2`），最近一次完成的互动、羊群与高坡教学进度可恢复。小游戏中途刷新会回到该互动的起点。在本机同一浏览器、同一路径打开可续玩；更换电脑、浏览器或盘符、清除站点数据或禁止本地存储后可能无法恢复。与 Unity 存档独立。

## Unity 工程

这是一个 Unity 灰盒原型：场景、角色、羊群、章节状态和主要机制由 C# 在运行时生成，不需要额外模型包即可验证玩法。

## 目录与磁盘位置

- Unity 工程：`G:\牧羊少年的奇幻之旅\UnityProject`
- 游戏存档：`UnityProject\Saves\journey.json`
- 键位设置：`UnityProject\Saves\keys.txt`
- Unity 缓存：项目根目录下的 `.unity-cache`
- C# 检查输出：项目根目录下的 `.check`

项目整体可换盘，脚本使用相对路径。`OpenUnity.cmd` 将本次启动的 TEMP、TMP、UPM 包缓存和编辑器日志指向项目旁的 `.unity-cache`，`Library` 仍在工程内。Unity Hub 和浏览器的自身数据由各自程序管理。G 盘为 FAT32，单文件上限小于 4 GiB；建议在 U 盘保存工程，用内置盘或外置 NTFS SSD 导入 Unity 和构建。关闭编辑器后再弹出 U 盘。

## 运行方式

1. 安装 Unity 6.0 LTS/当前项目所需版本，建议安装到 E 盘。
2. 双击 `OpenUnity.cmd`；如果 Unity 不在默认路径，可以把 `Unity.exe` 拖到脚本上，或运行：

   ```bat
   OpenUnity.cmd "E:\Unity\Hub\Editor\6000.0.38f1\Editor\Unity.exe"
   ```

3. Unity 打开后点击 Play。
4. 如果提示场景没有加入 Build Settings，请打开 `Assets/Valley.unity` 后运行；工程默认已把该场景加入构建设置。

## 操作

```text
WASD       移动
鼠标       环视
Shift      小跑
E          交互 / 确认
F          牧羊口哨
Q          乌陵与土明
Space      预兆视角 / 终章呼吸共鸣
Tab        炼金术典籍
H          显示方向提示
Esc        暂停
```

暂停菜单提供节奏辅助、字幕大小和键位重绑定。设置写入工程目录的 `Saves` 文件夹。

## 本地检查

在项目根目录运行：

```bat
Check.cmd
```

目前检查包括：口哨半径、睡眠羊与卡位羊条件、交互排序边界、静止考验、双鹰窗口、呼吸共鸣、章节状态推进、五羊数量、区域切换、非法存档拒绝，以及 Unity API 兼容性编译。

## 已知验证范围

- `Check.cmd` 已通过 118 项规则检查，并通过 C# Unity API 兼容性编译。
- 由于当前机器没有 Unity 编辑器，尚未完成 Unity 编辑器导入、Play Mode、NavMesh 实机寻路和 Windows 构建验证。
- 第一次在 Unity 中运行时，若出现脚本编译错误，优先检查 Unity 版本和 Console 第一条错误；不要直接删除 `Library`，缓存位于项目目录且可以重新生成。
