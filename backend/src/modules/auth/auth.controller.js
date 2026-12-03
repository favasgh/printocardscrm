import jwt from 'jsonwebtoken';
import Employee from '../../models/Employee.js';
import { logAudit } from '../../services/auditService.js';

const getRefreshCookieOptions = (req) => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : req.secure,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000
});

const generateTokens = (employeeId) => {
  const accessToken = jwt.sign(
    { id: employeeId },
    process.env.JWT_SECRET || 'printo_erp_super_secret_jwt_key_2026_calicut_kerala',
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  const refreshToken = jwt.sign(
    { id: employeeId },
    process.env.JWT_REFRESH_SECRET || 'printo_erp_refresh_token_secret_salt_998877',
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );

  return { accessToken, refreshToken };
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const employee = await Employee.findOne({ email: email.toLowerCase(), isDeleted: false })
      .select('+password +refreshToken')
      .populate('roleId')
      .populate('departmentId')
      .populate('branchId');

    if (!employee) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (employee.status !== 'ACTIVE' && employee.status !== 'PROBATION') {
      return res.status(403).json({ success: false, message: `Account is ${employee.status}. Contact administrator.` });
    }

    const isMatch = await employee.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const { accessToken, refreshToken } = generateTokens(employee._id);

    employee.refreshToken = refreshToken;
    employee.lastLoginAt = new Date();
    await employee.save({ validateBeforeSave: false });

    // Set HTTP-only cookie for refresh token
    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions(req));

    const userObj = employee.toObject();
    delete userObj.password;
    delete userObj.refreshToken;

    await logAudit({
      req: { ...req, user: employee },
      action: 'LOGIN',
      module: 'auth',
      recordId: employee._id,
      recordName: employee.fullName,
      details: `Logged in via email ${employee.email}`
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      accessToken,
      user: userObj
    });
  } catch (err) {
    next(err);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Refresh token not found' });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || 'printo_erp_refresh_token_secret_salt_998877'
    );

    const employee = await Employee.findById(decoded.id)
      .select('+refreshToken')
      .populate('roleId')
      .populate('departmentId')
      .populate('branchId');

    if (!employee || employee.refreshToken !== token) {
      return res.status(401).json({ success: false, message: 'Invalid or revoked refresh token' });
    }

    const tokens = generateTokens(employee._id);
    employee.refreshToken = tokens.refreshToken;
    await employee.save({ validateBeforeSave: false });

    res.cookie('refreshToken', tokens.refreshToken, getRefreshCookieOptions(req));

    res.status(200).json({
      success: true,
      accessToken: tokens.accessToken
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Expired or invalid refresh token' });
  }
};

export const getMe = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.user._id)
      .populate('roleId')
      .populate('departmentId')
      .populate('branchId')
      .populate('reportingManagerId', 'firstName lastName employeeId designation');

    res.status(200).json({
      success: true,
      user: employee
    });
  } catch (err) {
    next(err);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const { language, theme } = req.body;
    const employee = await Employee.findById(req.user._id);

    if (language) employee.preferences.language = language;
    if (theme) employee.preferences.theme = theme;

    await employee.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      preferences: employee.preferences
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await Employee.findByIdAndUpdate(req.user._id, { refreshToken: null });
      await logAudit({
        req,
        action: 'LOGOUT',
        module: 'auth',
        recordId: req.user._id,
        recordName: req.user.fullName
      });
    }

    res.clearCookie('refreshToken');
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};
