import jwt from 'jsonwebtoken';
import Employee from '../models/Employee.js';

export const authenticate = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'printo_erp_super_secret_jwt_key_2026_calicut_kerala');
    const employee = await Employee.findById(decoded.id)
      .populate('roleId')
      .populate('departmentId')
      .populate('branchId');

    if (!employee || employee.isDeleted) {
      return res.status(401).json({ success: false, message: 'User account not found or has been deactivated.' });
    }

    if (employee.status !== 'ACTIVE' && employee.status !== 'PROBATION') {
      return res.status(403).json({ success: false, message: `Access denied. Account status is ${employee.status}.` });
    }

    req.user = employee;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token authentication' });
  }
};
