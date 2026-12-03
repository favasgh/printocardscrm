import Role from '../../models/Role.js';
import Employee from '../../models/Employee.js';
import { logAudit } from '../../services/auditService.js';

export const getRoles = async (req, res, next) => {
  try {
    const roles = await Role.find({ isDeleted: false }).sort({ isSystemRole: -1, createdAt: 1 });

    const counts = await Employee.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$roleId', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    counts.forEach(c => {
      if (c._id) countMap[c._id.toString()] = c.count;
    });

    const result = roles.map(r => ({
      ...r.toObject(),
      assignedEmployeesCount: countMap[r._id.toString()] || 0
    }));

    res.status(200).json({ success: true, roles: result });
  } catch (err) {
    next(err);
  }
};

export const getRoleById = async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role || role.isDeleted) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }
    res.status(200).json({ success: true, role });
  } catch (err) {
    next(err);
  }
};

export const createRole = async (req, res, next) => {
  try {
    const { name, code, description, dataScope, permissions } = req.body;

    const existing = await Role.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: `Role code ${code} already exists.` });
    }

    const role = await Role.create({
      name,
      code: code.toUpperCase(),
      description,
      dataScope: dataScope || 'OWN',
      permissions: permissions || [],
      isSystemRole: false
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'roles',
      recordId: role._id,
      recordName: role.name,
      details: `Created new custom role ${role.name}`
    });

    res.status(201).json({ success: true, role });
  } catch (err) {
    next(err);
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role || role.isDeleted) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    if (role.isSystemRole) {
      // Prevent changing code or name of system roles like SUPER_ADMIN
      delete req.body.code;
    }

    const updated = await Role.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'roles',
      recordId: updated._id,
      recordName: updated.name,
      details: `Updated permissions/scope for role ${updated.name}`
    });

    res.status(200).json({ success: true, role: updated });
  } catch (err) {
    next(err);
  }
};

export const deleteRole = async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }

    if (role.isSystemRole) {
      return res.status(400).json({ success: false, message: 'Cannot delete built-in system roles.' });
    }

    const assignedCount = await Employee.countDocuments({ roleId: role._id, isDeleted: false });
    if (assignedCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete role: ${assignedCount} employees are currently assigned to it.`
      });
    }

    role.isDeleted = true;
    await role.save();

    await logAudit({
      req,
      action: 'DELETE',
      module: 'roles',
      recordId: role._id,
      recordName: role.name,
      details: `Deleted role ${role.name}`
    });

    res.status(200).json({ success: true, message: 'Role deleted successfully' });
  } catch (err) {
    next(err);
  }
};
