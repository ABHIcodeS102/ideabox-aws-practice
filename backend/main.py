from datetime import datetime, timezone
from uuid import uuid4

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


app = FastAPI(
    title="IdeaBox API",
    description="Practice API for the AWS CodeQuest preparation",
    version="1.0.0",
)


# Allows the React frontend to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class IdeaCreate(BaseModel):
    title: str = Field(min_length=2, max_length=100)
    description: str = Field(min_length=5, max_length=500)
    category: str = Field(min_length=2, max_length=50)


class Idea(IdeaCreate):
    id: str
    created_at: str


# Temporary database. We will replace this with DynamoDB.
ideas: list[Idea] = []


@app.get("/")
def home():
    return {
        "message": "Welcome to the IdeaBox API",
        "documentation": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/ideas", response_model=list[Idea])
def get_ideas():
    return ideas


@app.post(
    "/ideas",
    response_model=Idea,
    status_code=status.HTTP_201_CREATED,
)
def create_idea(idea_data: IdeaCreate):
    new_idea = Idea(
        id=str(uuid4()),
        title=idea_data.title,
        description=idea_data.description,
        category=idea_data.category,
        created_at=datetime.now(timezone.utc).isoformat(),
    )

    ideas.append(new_idea)
    return new_idea


@app.delete("/ideas/{idea_id}")
def delete_idea(idea_id: str):
    for index, idea in enumerate(ideas):
        if idea.id == idea_id:
            ideas.pop(index)
            return {"message": "Idea deleted successfully"}

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Idea not found",
    )