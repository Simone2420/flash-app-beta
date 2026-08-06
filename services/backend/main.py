from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base

# Initialize SQLite tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Local Flashcards API")

# Configure CORS so frontend clients can access the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Local Flashcards API is running"}
