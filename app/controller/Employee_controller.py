#Controller for Employee related operation / business logic
from app.models.Employee_model import get_all_employees, update_employee, create_employee as create_employee_model, delete_employee as delete_employee_model
from app.schemas.Employee_schema import Employee

#GET request to all employees
def fetch_all_employees():
    employees = get_all_employees()
    return [Employee(**emp) for emp in employees]

#PUT request to update an employee by employee_id
def update_employee_by_id(employee_id: str, employee_data):
    updated = update_employee(employee_id, employee_data)
    if updated:
        return Employee(**updated)
    return None

#POST request to create a new employee
def create_employee(employee_data):
    created = create_employee_model(employee_data)
    return created

#DELETE request to delete an employee by employee_id
def delete_employee_by_id(employee_id: str):
    deleted = delete_employee_model(employee_id)
    return deleted