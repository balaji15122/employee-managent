import Employee from '../models/Employee.js';

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createEmployee = asyncHandler(async (req, res) => {
  const { name, email, phone, department, designation, joiningDate, status } = req.body;

  const employee = await Employee.create({
    name,
    email,
    phone,
    department,
    designation,
    joiningDate,
    status: status || 'Active',
  });

  res.status(201).json({
    success: true,
    message: 'Employee created successfully',
    data: employee,
  });
});

export const getEmployees = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filter = {};

  if (status && ['Active', 'Inactive'].includes(status)) {
    filter.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { department: regex },
      { designation: regex },
    ];
  }

  const [employees, total, active, inactive] = await Promise.all([
    Employee.find(filter).sort({ createdAt: -1 }),
    Employee.countDocuments(),
    Employee.countDocuments({ status: 'Active' }),
    Employee.countDocuments({ status: 'Inactive' }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Employees fetched successfully',
    data: employees,
    counts: { total, active, inactive },
  });
});

export const getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
      data: null,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Employee fetched successfully',
    data: employee,
  });
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const { name, email, phone, department, designation, joiningDate, status } = req.body;

  const employee = await Employee.findByIdAndUpdate(
    req.params.id,
    {
      name,
      email,
      phone,
      department,
      designation,
      joiningDate,
      status,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
      data: null,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Employee updated successfully',
    data: employee,
  });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);

  if (!employee) {
    return res.status(404).json({
      success: false,
      message: 'Employee not found',
      data: null,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Employee deleted successfully',
    data: employee,
  });
});
