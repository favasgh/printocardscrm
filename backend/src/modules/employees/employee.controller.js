import Employee from '../../models/Employee.js';
import Role from '../../models/Role.js';
import { logAudit } from '../../services/auditService.js';
import { getDataScopeFilter } from '../../middleware/rbac.js';
import bcrypt from 'bcryptjs';

export const getEmployees = async (req, res, next) => {
  try {
    const { departmentId, roleId, branchId, status, search, page = 1, limit = 50 } = req.query;

    const query = { isDeleted: false };

    // Apply data scope filter
    const scopeFilter = await getDataScopeFilter(req.user, '_id');
    Object.assign(query, scopeFilter);

    if (departmentId) query.departmentId = departmentId;
    if (roleId) query.roleId = roleId;
    if (branchId) query.branchId = branchId;
    if (status) query.status = status;

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Employee.countDocuments(query);

    const employees = await Employee.find(query)
      .populate('departmentId', 'name code icon')
      .populate('roleId', 'name code dataScope')
      .populate('branchId', 'name code')
      .populate('reportingManagerId', 'firstName lastName employeeId designation')
      .select('-password -refreshToken')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      employees,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getOrgChart = async (req, res, next) => {
  try {
    const employees = await Employee.find({
      isDeleted: false,
      status: { $in: ['ACTIVE', 'PROBATION'] }
    })
      .populate('departmentId', 'name code')
      .populate('roleId', 'name code')
      .select('firstName lastName employeeId designation photoUrl departmentId roleId reportingManagerId email mobile')
      .lean();

    res.status(200).json({ success: true, employees });
  } catch (err) {
    next(err);
  }
};

export const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('departmentId')
      .populate('roleId')
      .populate('branchId')
      .populate('reportingManagerId', 'firstName lastName employeeId designation email mobile')
      .select('-password -refreshToken');

    if (!employee || employee.isDeleted) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Direct reportees under this employee
    const directReports = await Employee.find({
      reportingManagerId: employee._id,
      isDeleted: false
    })
      .select('firstName lastName employeeId designation photoUrl status departmentId')
      .populate('departmentId', 'name code');

    res.status(200).json({
      success: true,
      employee,
      directReports
    });
  } catch (err) {
    next(err);
  }
};

export const createEmployee = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      mobile,
      whatsapp,
      departmentId,
      designation,
      reportingManagerId,
      branchId,
      roleId,
      status,
      joiningDate,
      employeeId
    } = req.body;

    const existingEmail = await Employee.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: `Email ${email} is already registered.` });
    }

    // Auto-generate employeeId if not given
    let empId = employeeId;
    if (!empId) {
      const count = await Employee.countDocuments();
      empId = `PCT-${String(count + 1).padStart(3, '0')}`;
    }

    const employee = await Employee.create({
      employeeId: empId,
      firstName,
      lastName,
      email: email.toLowerCase(),
      password: password || 'Printo@123',
      mobile,
      whatsapp: whatsapp || mobile,
      departmentId,
      designation,
      reportingManagerId: reportingManagerId || null,
      branchId: branchId || null,
      roleId,
      status: status || 'ACTIVE',
      joiningDate: joiningDate || Date.now()
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'employees',
      recordId: employee._id,
      recordName: employee.fullName,
      details: `Created new employee profile ${employee.fullName} (${employee.employeeId})`
    });

    const populated = await Employee.findById(employee._id)
      .populate('departmentId')
      .populate('roleId')
      .select('-password');

    res.status(201).json({ success: true, employee: populated });
  } catch (err) {
    next(err);
  }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee || employee.isDeleted) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Password updates should go through dedicated reset endpoint
    delete req.body.password;
    delete req.body.refreshToken;

    const updated = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('departmentId')
      .populate('roleId')
      .populate('branchId')
      .populate('reportingManagerId', 'firstName lastName employeeId designation')
      .select('-password');

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'employees',
      recordId: updated._id,
      recordName: updated.fullName,
      details: `Updated employee profile for ${updated.fullName}`
    });

    res.status(200).json({ success: true, employee: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    employee.isDeleted = true;
    employee.status = 'INACTIVE';
    await employee.save();

    await logAudit({
      req,
      action: 'DELETE',
      module: 'employees',
      recordId: employee._id,
      recordName: employee.fullName,
      details: `Deactivated employee ${employee.fullName}`
    });

    res.status(200).json({ success: true, message: 'Employee deactivated successfully' });
  } catch (err) {
    next(err);
  }
};

export const resetEmployeePassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const employee = await Employee.findById(req.params.id);
    if (!employee || employee.isDeleted) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    employee.password = newPassword;
    await employee.save();

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'employees',
      recordId: employee._id,
      recordName: employee.fullName,
      details: `Password reset by administrator for ${employee.fullName}`
    });

    res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    next(err);
  }
};
