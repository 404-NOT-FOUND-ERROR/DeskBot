# 雾灯镇生活回看
双击 `index.html` 即可离线试玩。顶栏可直接切换雾灯镇、风语林、泡泡海港和极光雪境，也可打开「全域地图」。四区共有 20 个地点、27 条通路，右上角可切换八篇手记。[界面与动效规范](DESIGN-SPEC.md)

![雾灯镇新版桌面界面](screenshots/design-desktop.png)

[全域地图](screenshots/design-world.png) · [手机界面](screenshots/design-mobile.png)

## 故事

- 水边有信，从雨痕、浮圃和一次邀约，回看到喵呜想更靠近水边的念头。
- 晚饭留一碗，从第一次煮苦、改用法、给苔团留汤，回看到喵呜想学着守灶。
- 窗台留着几颗雨，故事里没有新愿望或等待中的约定，照样有日常。
- 光落在叶背，跟着昨日手记从回声水岸过木板路去风语林，再比较晴雨两次的光叶测记。
- 一只走得稳的托盘，从低语集市挑纽扣，到零件屋做托盘，再到苔芽圃试装。几次往返让喵呜想在扣扣那儿留一条围裙。
- 退潮前的那颗扣子，跟波果搭贝壳浮舟去泡泡湖，凭一声轻响找到失物的来历。
- 给雪线那边留盏灯，跟阿尺搭林叶邮车过雪线，到星灯邮局寄出一盏灯，隔天在冰湖里找回灯影。
- 雪线晚班，喵呜留在小院尝汤，阿尺照常发车。第二天大雪封路，苔团的绿绳包裹留下来，等第三天经中转站送到邮局。打开「这几天的手记」可在前天、昨天、今天之间翻看。

点击日记里的「这念头从哪儿来」可回看对应亲历片段。选择随故事一起变化，喵呜可以答应相约，也可以先去吃锅粒留的饼。

## 逛地图

点全域地图上的地名进入地区一览，再用地图底部的地点菜单看近景。「斜览」和「俯瞰」切换取景，「环看」让镜头慢慢转过当前位置。用播放键停住或继续环境动效。「回到手记地点」会回到正在读的那一幕。

电脑上用拖动平移、滚轮缩放，按住鼠标右键或 Shift 拖动可旋转。地图获得焦点后，方向键平移，`+` 和 `-` 缩放，空格播放或暂停，`Home` 还原视角。手机用单指拖动、双指移动或缩放，点「转动」可切换单指动作。「还原视角」回到当前地点的斜览。

在《光落在叶背》的「昨日手记」里选 16:14，地图会定位到风语林缘并标亮木板路。选 16:27 看雨中的测记，切回「此刻」就能看见同一地点隔天的情景。

在海港或雪境的故事中选到乘车片段，拖动地图下方的「看沿途」进度条。展开故事标题下方的「看天色」可切换清晨、白昼、黄昏或夜晚，也可预览晴、雨、雾和雪。选择「随手记」恢复记录里的时间和天气。

## 增加地区、实践和故事

| 要添加的内容 | 文件与做法 |
| --- | --- |
| 沿用现有地点和玩法的新故事 | 新增 `stories/<id>/story.json` 与 `replay.json`，沿用目录里的地点、通路、人物和实践 ID。 |
| 复用现有地形和地标的新地区 | 参考风语林的 `region.json`，在 `world/regions/<id>/` 定义地区原点、地点、入口和锚点。通路以地点 ID 相连，折点采用所属地区的局部坐标。 |
| 沿用现有姿势的本地实践 | 在地点的 `practices` 里登记实践 ID、显示名、位置和姿势。多篇故事可以引用同一实践。有对应正式活动时，在 `methodId` 记录其编号。 |
| 新载具线路 | 在通路登记路面、站点锚点和 `vehicle`。回放的 `ride` 引用该线路、乘客和初始进度，后续节点以 `via` 引用同一通路。 |
| 跨日手记与改期 | 用《雪线晚班》的 v2 故事与回放。`journal` 引用此刻和过去的场景，按 `dayOffset` 与 `time` 排序。`trip` 保存班次、通路、状态与查路时间，续送用 `previousTrip` 引用原班。`parcel` 沿用同一包裹 ID，卸件和签收各有自己的结果。 |
| 新地形、地标或姿势 | 将可复用表现加入对应场景或人物模块，再用地区和故事文件引用。 |

复制相应样例并给新增内容分配唯一 ID。回放中的 `via` 指向一条连接前序节点与当前地点的通路，`practice` 指向当前地点已登记的实践。保留原有单日故事的 v1 文件即可。正式客户端的活动条件和结果由 Node 执行器处理。 [地区样例](world/regions/windleaf/region.json) · [单日故事](stories/windleaf/story.json) · [《雪线晚班》故事](stories/snowline-late-run/story.json) · [《雪线晚班》回放](stories/snowline-late-run/replay.json)

## 查找内容报错

`pnpm validate` 输出错误码、内容包及版本和 JSON 字段。CI 可以直接运行 `node tools/build.mjs --validate --json`，读取 `deskbot.life-preview.content-validation.v1` 报告。校验失败退出码为 1。错误对象提供 `code`、`package_id`、`package_version`、`file`、`pointer` 和 `message`，已知的引用与期望值会随错误返回。JSON 语法错误会尽量给出行列。

~~~text
[content_reference_unknown] aurora-snow@2 world/regions/outer-snow/region.json#/routes/0/to
  通路两端须是已登记地点 old-road-to-snowline，未找到 snowline-stp
~~~

| 常见错误码 | 检查位置 |
| --- | --- |
| `content_invalid_json`、`content_read_failed` | 先查报告给出的文件和行列。读文件失败时可看 `cause_code`。 |
| `content_unknown_field`、`content_invalid_field` | 按 `pointer` 找字段，核对当前 v1 或 v2 的样例。 |
| `content_reference_unknown`、`content_route_mismatch` | 核对地点、锚点、活动或通路引用。 |
| `content_schema_mismatch`、`content_version_mismatch` | 核对故事与回放的接口代号和包版本。 |
| `content_trip_predecessor_invalid`、`content_parcel_mismatch` | 核对续送所接的改期班次，以及等待、装车、卸件和签收的包裹 ID。 |

## 本机检查

首次独立安装依赖使用 `pnpm install --frozen-lockfile --ignore-scripts`。依赖就绪后依次检查内容、构建页面和运行测试。

```powershell
pnpm validate
pnpm build
pnpm test
pnpm test:browser
```

浏览器回归使用本机 Microsoft Edge，包含手机视窗和触屏模拟。截图输出在 `test-artifacts/`。

页面内嵌模块和故事数据，使用本地字体。调色盘和角色轮廓沿用 DeskBot 雾灯镇客户端，3D 渲染使用 Three.js 0.186.0。[角色素材许可](vendor/shaping/NOTICE.md) · [Three.js 许可](vendor/THREE-LICENSE.txt)

## 状态

本版是创作者编排的离线回放。雾灯镇和风语林沿用 DeskBot 地图的 14 个地点、21 条通路的标识与连接关系，坐标和景观适配本预览。泡泡海港和极光雪境取材于本项目早期的《浮屿工坊》。[原世界设定](https://github.com/404-NOT-FOUND-ERROR/SandBox-Game/blob/main/docs/WORLD_BIBLE.md)
