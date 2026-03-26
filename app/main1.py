from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.config.database import client, employees_collection
from app.routes.Employee_routes import router as employee_router

#Importing the context manager for lifespan events startup and shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup code
    try:
        info = client.server_info()  # Attempt to connect to the database
        print("Connected to MongoDB:")
        #initialize database connection or any other resources here
        print("Starting up the API...")
    except Exception as e:
        print("Error connecting to MongoDB:", e)
        raise e  # Re-raise the exception to prevent the API from starting
    yield
    # Shutdown code


app = FastAPI(title="Employee Management API", version="1.0", lifespan=lifespan)
#Include the employee routes
app.include_router(employee_router, prefix="/employees")

@app.get("/health")
async def health_check():
    return {"status": "API is healthy"}