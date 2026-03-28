from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
import uuid
from typing import List

from database import get_db, Post, Base, engine
from schemas import PostCreate, PostUpdate, PostRead

app = FastAPI(title="Fast Board API")

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 실제 운영 환경에서는 구체적인 도메인을 지정해야 합니다.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 애플리케이션 시작 시 DB 테이블 생성 (간단한 예제를 위해)
@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

@app.post("/api/v1/posts", response_model=PostRead, status_code=status.HTTP_201_CREATED)
async def create_post(post_data: PostCreate, db: AsyncSession = Depends(get_db)):
    new_post = Post(title=post_data.title, content=post_data.content)
    db.add(new_post)
    await db.commit()
    await db.refresh(new_post)
    return new_post

@app.get("/api/v1/posts", response_model=List[PostRead])
async def list_posts(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Post).order_by(Post.created_at.desc()))
    return result.scalars().all()

@app.get("/api/v1/posts/{post_id}", response_model=PostRead)
async def get_post(post_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found")
    return post

@app.put("/api/v1/posts/{post_id}", response_model=PostRead)
async def update_post(post_id: uuid.UUID, post_data: PostUpdate, db: AsyncSession = Depends(get_db)):
    query = update(Post).where(Post.id == post_id).values(
        **post_data.model_dump(exclude_unset=True)
    ).returning(Post)
    
    result = await db.execute(query)
    updated_post = result.scalar_one_or_none()
    
    if updated_post is None:
        await db.rollback()
        raise HTTPException(status_code=404, detail="Post not found")
    
    await db.commit()
    return updated_post

@app.delete("/api/v1/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(post_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    query = delete(Post).where(Post.id == post_id)
    result = await db.execute(query)
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    await db.commit()
    return None
