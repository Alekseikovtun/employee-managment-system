#Querry the database for employee information
from app.config.database import employees_collection

#Create a new employee in the database
def create_employee(employee_data):
    data = employee_data.dict()
    employees_collection.insert_one(data)
    # Возвращаем без _id
    data.pop('_id', None)
    return data

#Get all employees from the database
def get_all_employees():
    return list(employees_collection.find({}, {"_id": 0}))  # Exclude the MongoDB _id field

#Update an employee in the database by employee_id
def update_employee(employee_id, employee_data):
    # employee_data is EmployeeUpdate, so dict() is valid
    result = employees_collection.find_one_and_update(
        {"employee_id": employee_id},
        {"$set": employee_data.dict()},
        return_document=True,
        projection={"_id": 0}
    )
    return result

#Delete an employee from the database by employee_id
def delete_employee(employee_id):
    result = employees_collection.delete_one({"employee_id": employee_id})
    return result.deleted_count > 0