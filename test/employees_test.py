from fastapi.testclient import TestClient
from app.main import app
import pytest

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def create_employee_(client, employee_data):
    # Setup: Create an employee before the test
    response = client.post("/employees/employee", json=employee_data)
    assert response.status_code == 201
    
    yield employee_data  # Provide the employee data to the test

    #cleanup: Delete the employee after the test
    client.delete(f"/employees/{employee_data['employee_id']}")
    

# Test GET /employees
def test_get_employees(client):
    response = client.get("/employees")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


# Test POST /employees/employee
def test_create_employee(client, employee_payload):
    response = client.post("/employees/employee", json=employee_payload)
    assert response.status_code == 201


# Test PUT /employees/{employee_id}
def test_update_employee(client, employee_id, updated_employee_payload):
    response = client.put(f"/employees/{employee_id}", json=updated_employee_payload)
    assert response.status_code == 200


# Test DELETE /employees/{employee_id}
def test_delete_employee(client, employee_id):
    response = client.delete(f"/employees/{employee_id}")
    assert response.status_code == 204