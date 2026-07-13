# 无师APP - API 接口文档

Base URL: `http://localhost:3000`

> 所有需要认证的接口需携带 Header: `Authorization: Bearer <accessToken>`

---

## 目录

- [认证](#认证)
- [题库](#题库)
- [AI 解析](#ai-解析)
- [错题本](#错题本)
- [首页](#首页)
- [备考计划](#备考计划)
- [会员与支付](#会员与支付)
- [用户信息](#用户信息)
- [健康检查](#健康检查)

---

## 认证

### 发送验证码

`POST /api/auth/send-code`

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| phone | string | ✅ | 中国大陆 11 位手机号 |

**响应：**
```json
{
  "success": true,
  "message": "验证码已发送",
  "data": { "devCode": "123456" }
}
```

> `devCode` 仅开发环境返回，生产环境通过短信通道下发。

---

### 手机号登录

`POST /api/auth/login`

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| phone | string | ✅ | 手机号 |
| code | string | ✅ | 6 位短信验证码 |

**响应：**
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG...",
    "user": { "id": "u_xxx", "nickname": "备考同学", "memberType": "FREE", ... }
  }
}
```

---

### 刷新 Token

`POST /api/auth/refresh`

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| refreshToken | string | ✅ | 当前刷新令牌 |

---

### 退出登录

`POST /api/auth/logout`

> 需认证

---

## 题库

> 所有接口需认证

### 章节列表

`GET /api/quizzes/chapters`

**响应：**
```json
{
  "success": true,
  "data": {
    "summary": { "totalQuestions": 400, "answeredCount": 120, "correctCount": 85, "overallAccuracy": 71, "overallProgress": 30 },
    "chapters": [
      { "id": "整合管理", "name": "整合管理", "color": "#006EFF", "totalQuestions": 40, "answeredCount": 15, "correctCount": 12, "accuracy": 80, "progress": 38 }
    ]
  }
}
```

---

### 题目列表

`GET /api/quizzes/questions`

| 参数 | 类型 | 默认 | 说明 |
|------|------|:----:|------|
| chapterId | string | - | 知识领域筛选 |
| page | int | 1 | 页码 |
| limit | int | 20 | 每页数量 |
| difficulty | int | - | 难度 1-5 筛选 |

---

### 单题提交

`POST /api/quizzes/submit`

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| questionId | string | ✅ | 题目 ID |
| answer | string | ✅ | 用户答案 (A/B/C/D) |
| durationSec | int | ❌ | 答题耗时（秒） |
| source | string | ❌ | 来源 `practice`/`error_review` |

**响应：**
```json
{
  "success": true,
  "data": {
    "result": { "isCorrect": true, "correctAnswer": "A", "userAnswer": "A", "durationSec": 12 },
    "explanation": { "correctAnswer": "A", "points": ["..."] },
    "hasAIExplanation": true
  }
}
```

---

### 批量提交（交卷）

`POST /api/quizzes/submit-batch`

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| answers | array | ✅ | `[{questionId, answer, durationSec?}]` |

**响应：**
```json
{
  "success": true,
  "data": {
    "summary": { "totalCount": 10, "successCount": 10, "correctCount": 7, "wrongCount": 3, "accuracy": 70 },
    "details": []
  }
}
```

---

### 题目详情

`GET /api/quizzes/questions/:questionId`

### 章节统计

`GET /api/quizzes/chapters/:chapterId/stats`

---

## AI 解析

> 需认证

### 获取 AI 深度解析（SSE 流式）

`GET /api/ai/explain/:questionId`

**响应格式（SSE）：**
```
data: {"content":"该题考察...", "isDone": false, "model": "deepseek-chat"}
...
data: {"content":"", "isDone": true, "model": "deepseek-chat"}
```

---

## 错题本

> 需认证

### 错题列表

`GET /api/errors`

**响应：**
```json
{
  "success": true,
  "data": {
    "overview": { "total": 25, "todayNew": 3, "active": 15, "mastered": 10, "correctRate": 60 },
    "groups": [
      { "area": "整合管理", "areaCount": 5, "items": [...], "correctRate": 40 }
    ]
  }
}
```

---

### 标记已掌握

`POST /api/errors/:errorId/master`

### 删除错题

`DELETE /api/errors/:errorId`

### 清空已掌握

`DELETE /api/errors/mastered`

---

## 首页

> 需认证

### 首页聚合数据

`GET /api/home`

**响应：**
```json
{
  "success": true,
  "data": {
    "greeting": "下午好",
    "stats": { "todayAnswered": 20, "todayCorrect": 15, "streak": 5, "totalDays": 30 },
    "todayPlan": { "tasks": [...], "completionRate": 60 },
    "recentErrors": 3,
    "weeklyProgress": { "data": [...], "trend": "up" }
  }
}
```

---

## 备考计划

> 需认证

### 获取/设置用户偏好

`GET /api/plans/preferences`
`PUT /api/plans/preferences`

### 生成/获取今日计划

`POST /api/plans/generate`
`GET /api/plans/today`

### 打卡任务

`POST /api/plans/tasks/:taskId/checkin`

### 任务反馈

`POST /api/plans/tasks/:taskId/feedback`

---

## 会员与支付

### 会员套餐列表

`GET /api/membership/plans`

**响应：**
```json
{
  "success": true,
  "data": {
    "pricing": { "monthly": 29.90, "quarterly": 79.90, "yearly": 299.00 }
  }
}
```

### 开通试用（需认证）

`POST /api/membership/trial`

### 创建订单（需认证）

`POST /api/membership/orders`

### 支付回调

`POST /api/payments/wechat/notify` — 微信支付回调
`POST /api/payments/alipay/notify` — 支付宝异步通知

---

## 用户信息

> 需认证

`GET /api/users/profile`
`PUT /api/users/profile`

---

## 健康检查

`GET /health`

```json
{ "success": true, "data": { "status": "ok", "version": "0.1.0" } }
```

---

## 错误码

| code | HTTP | 说明 |
|------|:----:|------|
| UNAUTHORIZED | 401 | 未登录 |
| TOKEN_EXPIRED | 401 | Token 已过期 |
| INVALID_TOKEN | 401 | Token 无效 |
| FORBIDDEN | 403 | 权限不足 |
| MEMBERSHIP_REQUIRED | 402 | 需要会员 |
| NOT_FOUND | 404 | 资源不存在 |
| RATE_LIMITED | 429 | 请求限流 |
| INTERNAL_ERROR | 500 | 服务器内部错误 |
