# DeskBot · 洄水镇本机接口 v1

范围为 [apps/huishui](../apps/huishui) 的独立演示服务。早期聚形域的 [接口注册表](architecture.v1.json) 和 `persistent-world` 仍然只管理自己的世界。两套程序不共享 SQLite 表、设备密钥、工具身份、计划或角色进度。没有自动转存功能。

## 谁能改变生活

- 只有本机 Node 服务内的 [TownService](../apps/huishui/src/town/service.mjs) 通过 [Store](../apps/huishui/src/store.mjs) 提交镇里的变化。浏览器读取投影并发出意图。演练脚本只建立内存里的世界或生成明确命名的示例文件。
- `live` 按服务所在电脑的时钟和本机时区推进，`lab` 可快进、留档、回溯。两者有不同的世界编号。恢复演练镇会另起一个分支，不覆盖日常世界。`paths.html` 只读已生成的回放数据。
- 本地旧档在同步时向前接续。未记录的旧参与者、来信、因果关系不能从标题猜出。完整回放按保留期清理，角色来历、重要事件和记忆引用另外保留。不要用历史页面充当无限期完整备份。
- 天气、公共主题、主人信件、工具完成和模型建议有不同入口。信件主题可影响考虑中的项目，实际成品必须有开工和完工记录。先遇到、再动手、再见面，各自都是独立事件。

## HTTP

实现与参数校验以 [server.mjs](../apps/huishui/src/server.mjs) 和 [service.mjs](../apps/huishui/src/town/service.mjs) 为准。默认仅监听 `127.0.0.1:43723`。服务对 Host、浏览器来源、请求大小与静态路径有限制。它面向同一台机器的操作者，没有公网用户鉴权，不要做公网端口映射。

除健康检查外，API 需要 `X-Tablemate: 1`。写请求采用 JSON。页面始终显式传 `?slot=live` 或 `?slot=lab`。建档或同步时间可能在读取状态时发生。这里的版本是文档版本，健康检查里的 `town` 字段是兼容标记。

| 路径 | 行为 |
| --- | --- |
| `GET /api/health` | 本地进程、兼容标记及路径指纹 |
| `GET /api/town/defs` | 定义、地点、物件、手艺、造型和词表 |
| `GET /api/town/state` | 当前 `run`、`revision`、居民、愿望和接收状态 |
| `POST /api/town/query` | 当前分支的记录查询、意向单或隔离演练，带操作名和所见的 `run` |
| `POST /api/town/act` | 改动信件、确认意愿、换装或进行被允许的演练操作 |
| `POST /api/town/connect`、`weather` | 浏览器同源确认的日常镇来源与天气管理 |
| `POST /api/town/session` | 临时密钥与自动思考开关，不写操作日志或存档 |
| `POST /api/town/ask`、`think` | 对话与计划建议分开授权，失败后保留本地能力 |
| `GET /api/defs` | 同桌工具台的定义和本地预览资源状态，含 `media.plates` 与 `media.previews` |

`act` 接收 `{rid, expected, body}`。`rid` 为 12 至 100 位的独立操作编号，`expected` 是前一次响应中的修改版本。重试须保留相同的编号、内容和分支。复用编号却改内容、持有过期版本、愿望状态已变化都会被拒绝。浏览器应重新读状态，不能在冲突后自动接受愿望。

`body.op` 可以是 `post`、`answer`、`wear` 等。`answer` 指明愿望编号，取值 `agreed`、`later`、`declined` 或 `open`。`wear` 同时核对造型和目标愿望。相同的轮廓可以有不同角色，不能只用轮廓名确认新一轮。换回旧衣保留当前提议。街坊记忆按换装时对应的愿望编号区分，首次见到同轮廓的新角色也按初见处理。

`GET /api/town/state?slot=lab&opening=life` 只在演练镇尚未建立时选择第 5 天的新版演练。省略 `opening` 时仍兼容早期演练。已有进度不会因此改变。旧演练用户确认后使用 `listenWindow` 与 `until: "today"` 先留档再启用持续生活，既不推进时间，也不替用户选择愿望。日常镇不使用演练初始化参数。

愿望内的 `role.fulfilled` 记录本轮试穿后启动并做完的第一份目标作品。`role.done` 另记首次受造型权重影响而完成的作品，`done.changed` 只在同一次选择中去掉该权重会改选时成立。邻居的 `neighbour`、`answer` 分别记成品与受交谈影响的成品。小满只能在 `heard` 留下当面回音后讲到对方的结果。

## 状态刷新与草稿

`GET /api/town/state` 可能返回弱 `ETag`。客户端在同一服务、同一镇、仍持有对应完整快照时，可把这个值原样放进下一次请求的 `If-None-Match`。收到 `304` 时沿用快照，无需解析正文。首次打开、强制刷新、恢复连接后没有快照，均直接请求完整状态。标记只供读取，写入仍要使用 `revision`。

标记在本机进程中生成，服务重启或存档写入都可能使它失效。其他数据库连接的变更、下一个生活时刻、天气、来物和模型状态也参与判断。追赶离线时间时没有可复用的标记，继续取完整状态直到 `behind` 归零。响应保留 `Cache-Control: no-store`。

`sketchNote` 是一次 `act`，`id` 指向当前草稿，`kind` 为 `same` 或 `slow`。留言只记在纸边，不占用镇史的事件序号。`pencilLater` 同样传 `id`，仅演练镇可用。推进到小满获知下一条进展、草稿移出最近八页或七天到期。响应中 `result.ticks`、`changed`、`retained` 分别表示经过的时刻数、有无进展和该页是否仍保留。问草稿时可在 `ask` 请求里带 `leaf`，指定页码。

## 外部系统

小镇没有接管硬件的提醒、计时或磁场判断。独立的本地 [MCP 入口](../apps/huishui/src/mcp.mjs) 走标准输入输出。运行前需在工具台允许对应权限。应用不会把打印包下发给机器，试穿不会伪造识别成功。

[接口测试](../apps/huishui/test/transport.test.mjs)　·　[多轮身份与回放](../apps/huishui/test/roles.test.mjs)　·　[近况可知范围](../apps/huishui/test/lately.test.mjs)
