import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.auth import router as auth_router
from app.jobs import router as jobs_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("=" * 50)
    print("正在启动")
    print("=" * 50)
    yield
    print("正在关闭")

app = FastAPI(title="A13 AI职业规划智能体 API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth", tags=["用户认证模块"])
app.include_router(jobs_router, prefix="", tags=["岗位模块"])

@app.get("/")
async def root():
    return {"status": "running", "docs": "/docs"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8080, reload=True)
