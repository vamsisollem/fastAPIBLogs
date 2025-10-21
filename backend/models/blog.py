from pydantic import BaseModel, Field
from typing import Optional

class BlogPostCreate(BaseModel):
    title: str
    content: str

class BlogPost(BlogPostCreate):
    id: Optional[str] = Field(alias="_id")

    class Config:
        allow_population_by_field_name = True
