# DeskBot · 洄水镇本机接口 v1

范围为 [apps/huishui](../apps/huishui) 的独立演示服务。早期聚形域的 [接口注册表](architecture.v1.json) 和 `persistent-world` 仍然只管理自己的世界。两套程序不共享 SQLite 表、设备密钥、工具身份、计划或角色进度。没有自动转存功能。

## 谁能改变生活

- 只有本机 Node 服务内的 [TownService](../apps/huishui/src/town/service.mjs) 通过 [Store](../apps/huishui/src/store.mjs) 提交镇里的变化。浏览器读取投影并发出意图。演练脚本只建立内存里的世界或生成明确命名的示例文件。
- `live` 按服务所在电脑的时钟和本机时区推进，`lab` 可快进、留档、回溯。两者有不同的世界编号。恢复演练镇会另起一个分支，不覆盖日常世界。`paths.html` 只读已生成的回放数据。
- 本地旧档在同步时向前接续。未记录的旧参与者、来信、因果关系不能从标题猜出。完整回放按保留期清理，角色来历、重要事件和记忆引用另外保留。不要用历史页面充当无限期完整备份。
- 天气、公共主题、主人信件、工具完成和模型建议有不同入口。信件主题可影响考虑中的项目，实际成品必须有开工和完工记录。先遇到、再动手、再见面，各自都是独立事件。

## 与 Ulemii 一起专注

你打开专注钟时，能看见它在镇上忙什么。读完这一轮，镇里可以留下一条「一起专注了多久」。计时、暂停和提醒都由桌上的圆屏负责。

1. 在日常镇设置里勾选「把小镇手记带到同桌，关联计时结束和闹钟」。
2. 在同一台电脑上为镇服务与 Ulemii 连接服务提供相同的 `ULEMI_TOWN_KEY`。取 32 个随机字节，编码为 64 位小写十六进制，独立于工作区口令和设备连接密钥。
3. 在有该环境变量的进程里启动 `npm run town:server`，默认端口为 43723。若镇服务已启动，先正常结束原服务。将此端口传给 Ulemii 连接程序的 `--town`。取消勾选即停止分享，再次请求返回空近况或 `disabled`。

`/api/town/companion` 只接收回环上的服务请求。需要 `X-Tablemate: 1` 与 `Authorization: Bearer <ULEMI_TOWN_KEY>`，路径固定，省略 Origin 与查询参数。

| 方法 | 输入 | 返回与存档 |
| --- | --- | --- |
| GET | 空 | 只读最近一次保存的日常镇近况，含名字、天数、地点、动作和睡眠状态。未授权或尚无存档时返回 `{"town":null}` |
| POST | `application/json`，仅 `round` 与 `minutes` | 自然结束的轮次摘要为 64 位小写十六进制，分钟数为 1–60 的整数。返回 `recorded`、`duplicate` 或 `disabled`，同一轮提交不同分钟数返回 409 |

轮次收据与镇里的手记在同一事务提交，沿用 `town_ops` 最近 6000 个操作的保留窗口。手机提示语、语音内容、设备标识与配对码留在各自端。手记只记自然结束的时长。暂停、取消与重复回执都保留原累计值。

在仓库根目录运行 `node --test apps/huishui/test/companion.test.mjs`。用内存存档验证授权、撤销、五个并发请求和演练镇隔离。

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

## 外部系统

小镇没有接管硬件的提醒、计时或磁场判断。独立的本地 [MCP 入口](../apps/huishui/src/mcp.mjs) 走标准输入输出。运行前需在工具台允许对应权限。应用不会把打印包下发给机器，试穿不会伪造识别成功。

[接口测试](../apps/huishui/test/transport.test.mjs)　·　[多轮身份与回放](../apps/huishui/test/roles.test.mjs)　·　[近况可知范围](../apps/huishui/test/lately.test.mjs)
