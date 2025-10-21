from fastapi import APIRouter, Request
from typing import List
from models.blog import BlogPost, BlogPostCreate
from bson import ObjectId

router = APIRouter()

def transform_blog(blog):
    blog["_id"] = str(blog["_id"])
    return blog

@router.get("/", response_model=List[BlogPost])
async def get_all_blog_posts(request: Request):
    db = request.app.mongodb["blogs"]
    blogs = await db.find().to_list(length=100)
    return [transform_blog(blog) for blog in blogs]

@router.post("/", response_model=BlogPost)
async def create_blog_post(blog_post: BlogPostCreate, request: Request):
    db = request.app.mongodb["blogs"]
    blog_dict = blog_post.dict()
    result = await db.insert_one(blog_dict)
    blog_dict["_id"] = result.inserted_id
    return transform_blog(blog_dict)

@router.delete("/{blog_id}", response_model=dict)
async def delete_blog_post(blog_id: str, request: Request):
    db = request.app.mongodb["blogs"]
    oid = ObjectId(blog_id)
    result = await db.delete_one({"_id": oid})
    if result.deleted_count == 1:
        return {"message": "Blog post deleted successfully"}
    else:
        return {"message": "Blog post not found"}
    
@router.put("/{blog_id}", response_model=BlogPost)
async def update_blog_post(blog_id: str, blog_post: BlogPostCreate, request: Request):
    db = request.app.mongodb["blogs"]
    oid = ObjectId(blog_id)
    update_data = blog_post.dict()
    result = await db.update_one({"_id": oid}, {"$set": update_data})
    if result.modified_count == 1:
        updated_blog = await db.find_one({"_id": oid})
        return transform_blog(updated_blog)
    else:
        return {"message": "Blog post not found"}