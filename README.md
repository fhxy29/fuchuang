# A13 职业规划智能体

基于 Vue 3 + FastAPI 的 AI 职业规划智能体系统，支持简历上传、能力画像分析、岗位匹配、职业报告生成与 AI 智能体对话功能。

---

## 目录

- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [后端目录结构](#后端目录结构)
- [后端各文件作用](#后端各文件作用)
- [已开发接口](#已开发接口)
- [后续模块开发指南](#后续模块开发指南)
- [本地部署](#本地部署)
- [配置说明](#配置说明)

---

## 技术栈

### 前端

- Vue 3 + Composition API
- Vite 5 + TypeScript
- Pinia（状态管理）
- Element Plus（UI 组件库）
- ECharts（图表可视化）
- Vue Router 4

### 后端

- Python 3.8+
- FastAPI
- LangChain（AI Agent）
- PostgreSQL（数据库）
- DeepSeek API（LLM）

---

## 项目结构

```
fuchuang-a13/
├── 前端/                    # Vue 3 前端项目
│   ├── src/
│   │   ├── components/     # 公共组件
│   │   ├── composables/    # 组合式函数
│   │   ├── constants/      # 常量定义
│   │   ├── layouts/        # 布局组件
│   │   ├── modules/        # 页面模块
│   │   ├── services/       # 服务层（http + mock）
│   │   ├── stores/         # Pinia 状态管理
│   │   ├── router/         # 路由配置
│   │   ├── styles/         # 全局样式
│   │   └── types/          # TypeScript 类型定义
│   └── .env                # 环境变量
│
├── backend/                 # FastAPI 后端项目
│   ├── app/                # 应用代码目录
│   │   ├── __init__.py
│   │   ├── auth.py         # 认证模块
│   │   └── db.py           # 数据库模块
│   ├── main.py             # FastAPI 入口
│   ├── db_init.py          # 数据库初始化
│   └── requirements.txt    # Python 依赖
│
└── README.md
```

---

## 后端目录结构

```
backend/
├── app/                    # 应用代码目录（所有业务模块放这里）
│   ├── __init__.py         # 包标识文件
│   ├── auth.py             # 认证模块（注册/登录/登出/Token验证）
│   └── db.py               # 数据库模块（连接/用户操作）
│
├── main.py                 # FastAPI 应用入口
├── db_init.py              # 数据库初始化脚本
└── requirements.txt       # Python 依赖
```

---

## 后端各文件作用

### `app/auth.py` - 认证模块

**职责**：用户注册、登录、登出、Token 验证

**核心导出**：

| 名称 | 类型 | 说明 |
|------|------|------|
| `router` | APIRouter | 认证模块路由，需在 main.py 中注册 |
| `UserCredentials` | class | 当前登录用户信息类 |
| `get_current_user` | function | 可复用依赖，用于需要登录的接口 |

**使用示例**：

```python
from app.auth import get_current_user, UserCredentials

# 方式一：使用 Depends 依赖注入（推荐）
@router.post("/example")
def example_endpoint(credentials: UserCredentials = Depends(get_current_user)):
    user_id = credentials.user_id
    # 业务逻辑...

# 方式二：直接使用 Header（不推荐，代码冗余）
@router.post("/example")
def example_endpoint(authorization: str = Header(...)):
    # 需要手动解析 token
    ...
```

### `app/db.py` - 数据库模块

**职责**：数据库连接、用户表的增删改查

**核心导出**：

| 名称 | 说明 |
|------|------|
| `DB_CONFIG` | 数据库连接配置 |
| `get_connection()` | 获取数据库连接 |
| `create_user_and_profile()` | 创建用户及学生画像 |
| `get_user_by_name()` | 根据用户名查询用户 |
| `get_user_by_id()` | 根据用户ID查询用户 |
| `increment_token_version()` | 用户登出时 token_version +1 |

### `main.py` - 应用入口

**职责**：FastAPI 应用配置、路由注册、中间件配置

**注册新模块示例**：

```python
from app.auth import router as auth_router
from app.example import router as example_router  # 新模块

app.include_router(auth_router, prefix="/auth", tags=["用户认证模块"])
app.include_router(example_router, prefix="/example", tags=["示例模块"])  # 新模块
```

### `db_init.py` - 数据库初始化

**职责**：创建数据库、创建表结构

**首次部署时执行**：

```bash
python db_init.py
```

---

## 已开发接口

### 认证模块 `/auth`

| 接口 | 方法 | 说明 |
|------|------|------|
| `/auth/register` | POST | 用户注册 |
| `/auth/login` | POST | 用户登录 |
| `/auth/logout` | POST | 用户退出 |

#### 接口详情

**POST /auth/register**

请求：
```json
{
  "username": "string",
  "password": "string"
}
```

响应：
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "user_id": "1"
  }
}
```

**POST /auth/login**

请求：
```json
{
  "username": "string",
  "password": "string"
}
```

响应：
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user_id": "1"
  }
}
```

**POST /auth/logout**

请求 Header：
```
Authorization: Bearer <token>
```

响应：
```json
{
  "code": 200,
  "message": "已登出",
  "data": {}
}
```

---

## 后续模块开发指南

### 开发规范

1. **模块文件存放位置**：`backend/app/` 目录下
2. **命名规范**：一个功能模块一个文件，如 `agent.py`、`student.py`、`resume.py`
3. **路由注册**：在 `main.py` 中使用 `app.include_router()` 注册

### 开发步骤

#### 1. 创建模块文件

在 `backend/app/` 下创建新模块，如 `backend/app/resume.py`：

```python
from fastapi import APIRouter, Depends
from app.auth import get_current_user, UserCredentials

router = APIRouter()

@router.post("/resume/upload")
def upload_resume(credentials: UserCredentials = Depends(get_current_user)):
    """
    上传简历接口
    - 自动验证 Token
    - credentials.user_id 即当前登录用户ID
    """
    user_id = credentials.user_id
    # 业务逻辑...
```

#### 2. 注册路由

在 `main.py` 中注册：

```python
from app.resume import router as resume_router

app.include_router(resume_router, prefix="/resume", tags=["简历模块"])
```

#### 3. 需要被其他模块引用的内容

如果当前模块需要被其他模块引用，在模块末尾使用 `__all__` 导出：

```python
__all__ = ["router", "some_function"]
```

### 需要登录的接口

后续所有需要登录才能访问的接口，都使用以下写法：

```python
from app.auth import get_current_user, UserCredentials

@router.post("/your/endpoint")
def your_endpoint(credentials: UserCredentials = Depends(get_current_user)):
    # credentials.user_id 就是当前登录用户的 ID
    # 不需要前端传 user_id，后端自动从 Token 中解析
    ...
```

### 数据库操作

如果需要操作数据库，可以在 `app/db.py` 中添加新函数，或创建新的数据库模块文件。

---

## 本地部署

### 前置条件

- Node.js >= 18
- Python >= 3.8
- PostgreSQL >= 14
- Git

### 1. 克隆项目

```bash
git clone <你的仓库地址>
cd fuchuang-a13
```

### 2. 启动 PostgreSQL

```bash
net start postgresql-x64-16  # Windows 服务名可能不同
```

### 3. 启动后端

```bash
cd backend

# 创建并激活虚拟环境（推荐）
python -m venv venv
# Windows
venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 初始化数据库（首次运行）
python db_init.py

# 启动服务
python main.py
```

后端服务启动后运行在 `http://localhost:8080`，API 文档访问 `http://localhost:8080/docs`。

### 4. 启动前端

```bash
cd 前端

# 安装依赖
npm install

# 开发模式启动
npm run dev
```

前端服务启动后运行在 `http://localhost:5173`。

### 5. 访问系统

打开浏览器访问 `http://localhost:5173`，使用任意用户名和密码（至少 6 位）注册账号后即可使用。

---

## 配置说明

### 数据库配置

文件：`backend/app/db.py`

```python
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "服创（改为你的数据库名字）",
    "user": "postgres",
    "password": "你的密码"
}
```

文件：`backend/db_init.py` 中的 `DB_CONFIG` 也需要保持一致。

### JWT Secret Key 配置

文件：`backend/app/auth.py`

```python
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-super-secret-key-for-a13-project")
```
