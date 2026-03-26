#All API routes for Employee are defined here
from fastapi import APIRouter, HTTPException
from app.controller.Employee_controller import fetch_all_employees, update_employee_by_id, create_employee as create_employee_controller, delete_employee_by_id
from app.schemas.Employee_schema import Employee, EmployeeCreate, EmployeeUpdate

router = APIRouter()

#GET endpoint to list all employees
@router.get("/", response_model=list[Employee])
async def get_employees():
    return fetch_all_employees()

#POST endpoint to create a new employee
@router.post("/employee", response_model=EmployeeCreate, status_code=201)
async def create_employee(employee: EmployeeCreate):
    created_employee = create_employee_controller(employee)
    return created_employee

#PUT endpoint to update an employee by employee_id
@router.put("/{employee_id}", response_model=Employee)
async def update_employee(employee_id: str, employee: EmployeeUpdate):
    updated_employee = update_employee_by_id(employee_id, employee)
    if not updated_employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return updated_employee

#DELETE endpoint to delete an employee by employee_id
@router.delete("/{employee_id}", status_code=204)
async def delete_employee(employee_id: str):
    deleted = delete_employee_by_id(employee_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Employee not found")
    return None