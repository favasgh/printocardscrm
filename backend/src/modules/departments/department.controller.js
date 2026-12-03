import Department from '../../models/Department.js';
import Employee from '../../models/Employee.js';
import { logAudit } from '../../services/auditService.js';

export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find({ isDeleted: false })
      .populate('headEmployeeId', 'firstName lastName employeeId designation photoUrl email mobile')
      .populate('parentDepartmentId', 'name code')
      .sort({ name: 1 });

    // Aggregate active employee counts per department
    const employeeCounts = await Employee.aggregate([
      { $match: { isDeleted: false, status: { $in: ['ACTIVE', 'PROBATION'] } } },
      { $group: { _id: '$departmentId', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    employeeCounts.forEach(c => {
      if (c._id) countMap[c._id.toString()] = c.count;
    });

    const result = departments.map(d => ({
      ...d.toObject(),
      employeeCount: countMap[d._id.toString()] || 0
    }));

    res.status(200).json({ success: true, departments: result });
  } catch (err) {
    next(err);
  }
};

export const getDepartmentById = async (req, res, next) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate('headEmployeeId', 'firstName lastName employeeId designation photoUrl email mobile')
      .populate('parentDepartmentId', 'name code');

    if (!department || department.isDeleted) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    const employees = await Employee.find({
      departmentId: department._id,
      isDeleted: false
    })
      .populate('roleId', 'name code')
      .populate('reportingManagerId', 'firstName lastName employeeId')
      .select('-password');

    res.status(200).json({
      success: true,
      department,
      employees
    });
  } catch (err) {
    next(err);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description, icon, headEmployeeId, allowedModules } = req.body;

    const existing = await Department.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: `Department code ${code} already exists.` });
    }

    const dept = await Department.create({
      name,
      code: code.toUpperCase(),
      description,
      icon: icon || 'Building2',
      headEmployeeId,
      allowedModules: allowedModules || []
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'departments',
      recordId: dept._id,
      recordName: dept.name,
      details: `Created department ${dept.name} (${dept.code})`
    });

    res.status(201).json({ success: true, department: dept });
  } catch (err) {
    next(err);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const oldDept = await Department.findById(req.params.id);
    if (!oldDept || oldDept.isDeleted) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    const updatedDept = await Department.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).populate('headEmployeeId', 'firstName lastName employeeId designation');

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'departments',
      recordId: updatedDept._id,
      recordName: updatedDept.name,
      details: `Updated department ${updatedDept.name}`
    });

    res.status(200).json({ success: true, department: updatedDept });
  } catch (err) {
    next(err);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    const assignedCount = await Employee.countDocuments({ departmentId: dept._id, isDeleted: false });
    if (assignedCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department: ${assignedCount} active employees are assigned to it.`
      });
    }

    dept.isDeleted = true;
    await dept.save();

    await logAudit({
      req,
      action: 'DELETE',
      module: 'departments',
      recordId: dept._id,
      recordName: dept.name,
      details: `Deleted department ${dept.name}`
    });

    res.status(200).json({ success: true, message: 'Department deleted successfully' });
  } catch (err) {
    next(err);
  }
};
