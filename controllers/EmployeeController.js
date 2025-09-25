const Employee = require("../models/employee");

const employeeController = {};

// List all employees
employeeController.list = async (req, res) => {
  try {
    const employees = await Employee.find({});
    res.render("employee/index", { employees });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Show single employee
employeeController.show = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).send("Employee not found");
    }
    res.render("employee/show", { employee });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Create employee form
employeeController.create = (req, res) => {
  res.render("employee/create");
};

// Validation helper function
const validateEmployeeData = (data) => {
  const errors = [];
  
  if (!data.name || data.name.trim() === '') {
    errors.push('Name is required');
  }
  
  if (!data.address || data.address.trim() === '') {
    errors.push('Address is required');
  }
  
  if (!data.position || data.position.trim() === '') {
    errors.push('Position is required');
  }
  
  if (!data.salary && data.salary !== 0) {
    errors.push('Salary is required');
  } else {
    const salary = parseFloat(data.salary);
    if (isNaN(salary)) {
      errors.push('Salary must be a valid number');
    } else if (salary < 0) {
      errors.push('Salary cannot be negative');
    }
  }
  
  return errors;
};

// Save new employee
employeeController.save = async (req, res) => {
  try {
    // Server-side validation
    const validationErrors = validateEmployeeData(req.body);
    
    if (validationErrors.length > 0) {
      return res.status(400).render("employee/create", { 
        errors: validationErrors,
        employee: req.body 
      });
    }
    
    const employee = new Employee({
      name: req.body.name.trim(),
      address: req.body.address.trim(),
      position: req.body.position.trim(),
      salary: parseFloat(req.body.salary),
      updated_at: Date.now()
    });
    
    await employee.save();
    console.log("Successfully created an employee.");
    res.redirect("/employees/show/" + employee._id);
  } catch (err) {
    console.error(err);
    if (err.name === "ValidationError") {
      const validationErrors = Object.values(err.errors).map(
        (error) => error.message
      );
      return res.status(400).render("employee/create", { 
        errors: validationErrors,
        employee: req.body 
      });
    }
    res.status(500).send("Internal server error");
  }
};

// Edit employee form
employeeController.edit = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).send("Employee not found");
    }
    res.render("employee/edit", { employee });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send("Internal Server Error");
  }
};

// Update employee
employeeController.update = async (req, res) => {
  try {
    // Server-side validation
    const validationErrors = validateEmployeeData(req.body);
    
    if (validationErrors.length > 0) {
      const employee = await Employee.findById(req.params.id);
      return res.status(400).render("employee/edit", {
        employee: { ...employee.toObject(), ...req.body },
        error: "Validation failed: " + validationErrors.join(", ")
      });
    }
    
    const updateData = {
      name: req.body.name.trim(),
      address: req.body.address.trim(),
      position: req.body.position.trim(),
      salary: parseFloat(req.body.salary),
      updated_at: Date.now()
    };
    
    const employee = await Employee.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });
    
    if (!employee) {
      return res.status(404).send("Employee not found");
    }
    
    console.log("Successfully updated an employee.");
    res.redirect("/employees/show/" + employee._id);
  } catch (err) {
    console.error(err);
    try {
      const employee = await Employee.findById(req.params.id);
      res.status(400).render("employee/edit", {
        employee: { ...employee.toObject(), ...req.body },
        error: "Failed to update employee: " + err.message
      });
    } catch (findErr) {
      res.status(500).send("Internal server error");
    }
  }
};

// Delete employee
employeeController.delete = async (req, res) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
    if (!deletedEmployee) {
      return res.status(404).send("Employee not found");
    }
    console.log("Successfully deleted an employee.");
    res.redirect("/employees");
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
};

module.exports = employeeController;