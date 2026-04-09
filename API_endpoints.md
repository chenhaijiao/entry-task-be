API 接口列表（基于当前代码）

说明：
- 默认请求体为 JSON，时间字段均为时间戳/ISO 字符串（与数据库类型一致）。
- 时间字段示例：
  - Unix 毫秒：`1736937600000`（2025-01-15 00:00:00 UTC）
  - ISO 字符串：`2025-01-15T00:00:00.000Z`
- `isAuthed` 依赖服务端的 token 校验中间件，未登录时返回 `invalid_token`（403）。
- 未特别说明时，成功响应状态码为 200，失败响应返回形如 `{ error: '<code>' }`。

## 认证相关

### POST `/join`
- 功能：注册并获取 token。
- 请求体：`username`(必填)、`password`(必填)、`email`(必填)、`avatar`(必填)。
- 成功响应：`{ token, userId }`。
- 失败：`error_missing_param`(400)，`error_username_exist`(403)。

### POST `/auth/token`
- 功能：登录获取 token。
- 请求体：`username`、`password`（均必填）。
- 成功响应：`{ token, user: { id, username, email, avatar } }`。
- 失败：`error_missing_param`(400)，`error_user_not_found`(404)，`error_password`(403)。

### DELETE `/auth/token`
- 功能：登出并使 token 失效。
- 认证：需要有效 token。
- 成功响应：空对象。
- 失败：`invalid_token`(403)。

## 频道

### GET `/channels`
- 功能：获取所有频道。
- 认证：需要。
- 成功响应：`{ channels: [{ id, name }] }`。
- 失败：`invalid_token`(403)。

## 活动

### GET `/events`
- 功能：按条件查询活动列表。
- 认证：需要。
- 查询参数：
  - `after`：开始时间下限（>=），可选。示例：`after=1736937600000`
  - `before`：结束时间上限（<=），可选。示例：`before=1737024000000`
  - `channels`：以逗号分隔的频道 ID 列表，可选。支持多个，示例：`channels=1,2,3`（查询频道 ID 为 1、2 或 3 的活动）。
  - `offset`：偏移，默认 0。
  - `limit`：数量，默认 25。
- 成功响应：
  - `{ events, hasMore, total }`
  - `events` 中每项包含事件表字段（如 `id,name,creator_id,channel_id,begin_time,end_time,location,location_detail,description,create_time,update_time` 等）以及：
    - `images`: 图片字符串数组
    - `likes_count`: 点赞数
    - `goings_count`: 参与数
    - `me_likes`: 当前用户是否点赞
    - `me_going`: 当前用户是否参与
- 失败：`invalid_token`(403)。

### GET `/events/:eventId`
- 功能：获取单个活动详情。
- 认证：需要。
- 路径参数：`eventId` 活动 ID。
- 成功响应：
  - `{ event }`，字段同上，附加：
    - `channel`: 频道对象
    - `creator`: 创建者用户对象
- 失败：`invalid_token`(403)，`event_not_found`(404)。

### GET `/events/:eventId/participants`
- 功能：获取活动参与用户列表。
- 认证：需要。
- 成功响应：`{ users }`（用户对象数组）。
- 失败：`invalid_token`(403)，`event_not_found`(404)。

### POST `/events/:eventId/participants`
- 功能：加入活动。
- 认证：需要。
- 路径参数：`eventId`。
- 请求体：无。
- 成功响应：空对象。
- 失败：`invalid_token`(403)，`event_not_found`(404)，`already_joined`(403)。

### DELETE `/events/:eventId/participants`
- 功能：退出活动。
- 认证：需要。
- 路径参数：`eventId`。
- 成功响应：空对象。
- 失败：`invalid_token`(403)，`event_not_found`(404)，`no_participation_record_found`(404)。

### GET `/events/:eventId/likes`
- 功能：获取活动点赞用户。
- 认证：需要。
- 查询参数：`offset`(默认 0)，`limit`(可选)。
- 成功响应：`{ hasMore, users: [{ id, username, avatar }] }`。
- 失败：`invalid_token`(403)，`event_not_found`(404)。

### POST `/events/:eventId/likes`
- 功能：点赞活动。
- 认证：需要。
- 成功响应：空对象。
- 失败：`invalid_token`(403)，`event_not_found`(404)，`already_liked`(403)。

### DELETE `/events/:eventId/likes`
- 功能：取消点赞。
- 认证：需要。
- 成功响应：空对象。
- 失败：`invalid_token`(403)，`event_not_found`(404)，`no_like_record_found`(404)。

### GET `/events/:eventId/comments`
- 功能：获取评论列表。
- 认证：需要。
- 成功响应：`{ comments }`；每条包含评论字段（`id,userId,eventId,create_time,comment`）和关联的 `user` 对象。
- 排序：按 `create_time` 降序返回（最新在前）。
- 失败：`invalid_token`(403)，`event_not_found`(404)。

### POST `/events/:eventId/comments`
- 功能：新增评论。
- 认证：需要。
- 请求体：`comment`(必填)。
- 成功响应：创建的评论对象，附带 `user`。
- 失败：`comment_parameter_missing`(400)，`invalid_token`(403)，`event_not_found`(404)。

## 用户

### GET `/user`
- 功能：获取当前用户信息与统计。
- 认证：需要。
- 路径参数：无。
- 查询参数：无。
- 请求体：无（仅依赖 Header 中的 token）。
- 成功响应：`{ id, username, email, avatar, likes_count, past_count, goings_count }`。
- 失败：`invalid_token`(403)。

### GET `/user/events`
- 功能：获取与当前用户相关的活动列表。
- 认证：需要。
- 查询参数：
  - `type`：必填，`liked` | `going` | `past`。
  - `offset`：可选。
  - `limit`：可选。
- 成功响应：
  - `{ events, hasMore, total }`
  - `events` 中每项包含事件字段以及：
    - `likes_count`，`goings_count`
    - `me_likes`，`me_going`
- 失败：`invalid_token`(403)，`missing paramater \`type\``(400)，`invalid \`type\` value`(400)。
