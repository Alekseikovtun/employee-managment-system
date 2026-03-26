#Defines employee schema for data validation and serialization
import datetime

from pydantic import BaseModel, EmailStr

class Employee(BaseModel):
    employee_id: str
    name: str
    email: EmailStr
    department: str
    position: str
    status: str

class EmployeeResponse(BaseModel):
    id: str
    createdAt: datetime.datetime


class EmployeeCreate(BaseModel):
    employee_id: str
    name: str
    email: EmailStr
    department: str
    position: str
    status: str
    createdAt: datetime.datetime = datetime.datetime.now()

# For updating employee info (no id/createdAt required)
class EmployeeUpdate(BaseModel):
    name: str
    email: EmailStr
    department: str
    position: str
    status: str