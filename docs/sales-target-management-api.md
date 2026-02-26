# 1-销售目标管理 API 对接清单

该清单对应前端页面：`1-销售目标管理`。

前端已支持 mock/真实接口双模式：
- `VITE_USE_MOCK=true`（默认）：走本地 mock
- `VITE_USE_MOCK=false`：走后端 API
- 基础地址：`VITE_GOAL_API_BASE_URL`（若未配置则回退 `VITE_OTB_API_BASE_URL`）

## 1. 查询目标版本列表
- Method: `GET`
- Path: `/goal-management/sales-targets`
- Query Parameters:
  - `version`: string，可选，版本号模糊匹配
  - `year`: string，可选，目标年份（例如 `2027`）
  - `target_type`: string，可选，`经营` | `渠道`
  - `status`: string，可选，`草稿` | `已发布` | `已归档`
  - `scope`: string，可选，`EC` | `ALL`
  - `created_by`: string，可选，创建人模糊匹配
- Response Body (推荐):

```json
{
  "rows": [
    {
      "id": "27_TG_C_260101",
      "version_name": "27_TG_C_260101",
      "year": 2027,
      "target_type": "渠道",
      "scope": "EC",
      "status": "已发布",
      "source": "人工导入",
      "full_year_target": 1500,
      "h1_target": 780,
      "h2_target": 720,
      "imported_at": "2026-01-01 10:00",
      "updated_at": "2026-01-03 11:20",
      "created_by": "张三"
    }
  ]
}
```

## 2. 新建目标版本
- Method: `POST`
- Path: `/goal-management/sales-targets`
- Request Body:

```json
{
  "year": 2027,
  "target_type": "渠道",
  "scope": "EC",
  "full_year_target": 1600,
  "h1_target": 800,
  "h2_target": 800,
  "created_by": "当前用户"
}
```

- Response Body: 单条版本对象（结构同列表项）

## 3. 批量删除目标版本
- Method: `DELETE`
- Path: `/goal-management/sales-targets`
- Request Body:

```json
{
  "ids": ["27_TG_C_260101", "27_TG_M_260101"],
  "actor": "frontend-user"
}
```

- Response Body: 可返回 `null` 或删除结果摘要

## 4. 导入目标文件
- Method: `POST`
- Path: `/goal-management/sales-targets/import`
- Content-Type: `multipart/form-data`
- Form Data:
  - `file`: 文件（`.xlsx/.xls/.csv`）
  - `actor`: string，操作人
- Response Body:

```json
{
  "imported_count": 1,
  "failed_count": 0,
  "message": "导入完成"
}
```

## 5. 下载导入模板
- Method: `GET`
- Path: `/goal-management/sales-targets/template`
- Response Body:

```json
{
  "file_name": "销售目标导入模板.xlsx",
  "download_url": "https://..."
}
```

## 6. 导出目标列表
- Method: `GET`
- Path: `/goal-management/sales-targets/export`
- Query Parameters: 与列表查询一致
- Response Body:

```json
{
  "file_name": "销售目标版本_260212.xlsx",
  "download_url": "https://..."
}
```

## 7. 通用返回包（可选）
如果后端采用统一响应包，前端已兼容以下 envelope：

```json
{
  "code": 0,
  "success": true,
  "msg": "ok",
  "data": {}
}
```
