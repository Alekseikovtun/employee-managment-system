import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

#Test cases for the GET /employees endpoint to list all employees
def test_get_employees():
    response = client.get("/employees")
    assert response.status_code == 200
    assert isinstance(response.json(), list)  # Expecting a list of employees

#Test case for POST /employee endpoint to create a new employee
def test_create_employee():
    payload = {
        "employee_id": "E123",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "department": "IT",
        "position": "Developer",
        "status": "Active"
    }
    response = client.post("/employees/employee", json=payload)
    assert response.status_code == 201

#Update an employee's information test case /employees/{employee_id} endpoint
def test_update_employee():
    employee_id = "E123"
    payload = {
        "name": "John Doe Updated",
        "email": "john.doe.updated@example.com",
        "department": "IT",
        "position": "Senior Developer",
        "status": "Active"
    }
    response = client.put(f"/employees/{employee_id}", json=payload)
    assert response.status_code == 200

#Delete an employee test case /employees/{employee_id} endpoint
def test_delete_employee():
    employee_id = "E123"
    response = client.delete(f"/employees/{employee_id}")
    assert response.status_code == 204