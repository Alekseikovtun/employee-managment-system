import pytest

def pytest_addoption(parser):
    parser.addoption("--employee_id", action="store", default="E123")
    parser.addoption("--name", action="store", default="John Doe")
    parser.addoption("--email", action="store", default="john.doe@example.com")
    parser.addoption("--department", action="store", default="IT")
    parser.addoption("--position", action="store", default="Developer")
    parser.addoption("--status", action="store", default="Active")

@pytest.fixture
def employee_payload():
    return {
        "employee_id": "EMP001",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "department": "IT",
        "position": "Developer",
        "status": "Active",
    }

@pytest.fixture
def updated_employee_payload():
    return {
        "name": "John Doe Updated",
        "email": "john.doe.updated@example.com",
        "department": "IT",
        "position": "Senior Developer",
        "status": "Active",
    }

@pytest.fixture
def employee_id():
    return "EMP001"

# @pytest.fixture
# def employee_payload(request):
#     return {
#         "employee_id": request.config.getoption("--employee_id"),
#         "name": request.config.getoption("--name"),
#         "email": request.config.getoption("--email"),
#         "department": request.config.getoption("--department"),
#         "position": request.config.getoption("--position"),
#         "status": request.config.getoption("--status"),
#     }

# @pytest.fixture
# def updated_employee_payload(request):
#     return {
#         "name": request.config.getoption("--name") + " Updated",
#         "email": "updated_" + request.config.getoption("--email"),
#         "department": request.config.getoption("--department"),
#         "position": "Senior " + request.config.getoption("--position"),
#         "status": request.config.getoption("--status"),
#     }

# @pytest.fixture
# def employee_id(request):
#     return request.config.getoption("--employee_id")