import { ROLES, DATA_SCOPES } from '../config/constants.js';
import Employee from '../models/Employee.js';

export const authorize = (moduleName, action = 'view') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthenticated user' });
    }

    const role = req.user.roleId;
    if (!role) {
      return res.status(403).json({ success: false, message: 'No role assigned to user' });
    }

    // Super Admin has unrestricted access to everything
    if (role.code === ROLES.SUPER_ADMIN) {
      return next();
    }

    // Check if department restricts this module
    const dept = req.user.departmentId;
    if (dept && dept.allowedModules && dept.allowedModules.length > 0) {
      if (!dept.allowedModules.includes(moduleName) && role.code !== ROLES.ADMIN) {
        return res.status(403).json({
          success: false,
          message: `Your department (${dept.name}) does not have access to the '${moduleName}' module.`
        });
      }
    }

    // Check role permissions array
    const modulePerm = role.permissions.find(p => p.module === moduleName);
    if (!modulePerm || !modulePerm.actions.includes(action)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: You lack '${action}' permission on module '${moduleName}'.`
      });
    }

    next();
  };
};

export const getDataScopeFilter = async (user, assignedField = 'assignedTo') => {
  if (!user || !user.roleId) return { _id: null }; // reject

  const roleCode = user.roleId.code;
  const dataScope = user.roleId.dataScope || DATA_SCOPES.OWN;

  if (roleCode === ROLES.SUPER_ADMIN || roleCode === ROLES.ADMIN || dataScope === DATA_SCOPES.ALL) {
    return {}; // All records
  }

  if (dataScope === DATA_SCOPES.DEPARTMENT) {
    const deptId = user.departmentId?._id || user.departmentId;
    return {
      $or: [
        { departmentId: deptId },
        { assignedDepartmentId: deptId },
        { [assignedField]: user._id },
        { createdBy: user._id }
      ]
    };
  }

  if (dataScope === DATA_SCOPES.TEAM) {
    // Find all employees reporting to this manager/lead or in this user's direct team
    const teamMembers = await Employee.find({
      $or: [
        { reportingManagerId: user._id },
        { _id: user._id }
      ]
    }).select('_id');
    const teamIds = teamMembers.map(m => m._id);

    return {
      $or: [
        { [assignedField]: { $in: teamIds } },
        { createdBy: { $in: teamIds } }
      ]
    };
  }

  // Default: OWN
  return {
    $or: [
      { [assignedField]: user._id },
      { createdBy: user._id }
    ]
  };
};

export const sanitizeRestrictedFields = (doc, user, restrictedFields = ['costPrice', 'margin', 'profit']) => {
  if (!doc) return doc;
  const isSuperOrAccounts = user?.roleId?.code === ROLES.SUPER_ADMIN ||
    user?.roleId?.code === ROLES.ADMIN ||
    user?.departmentId?.code === 'ACCOUNTS' ||
    user?.departmentId?.code === 'MGMT';

  if (isSuperOrAccounts) return doc;

  const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(sanitizeObject);
    const raw = obj.toObject ? obj.toObject() : obj;
    const cleaned = { ...raw };
    for (const field of restrictedFields) {
      delete cleaned[field];
    }
    return cleaned;
  };

  return sanitizeObject(doc);
};
