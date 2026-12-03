import Attendance from '../../models/Attendance.js';
import LeaveRequest from '../../models/LeaveRequest.js';
import Target from '../../models/Target.js';
import ApprovalRequest from '../../models/ApprovalRequest.js';
import Employee from '../../models/Employee.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

// ================= ATTENDANCE =================
export const getAttendance = async (req, res, next) => {
  try {
    const { date, employeeId } = req.query;
    const query = { isDeleted: false };

    if (employeeId) query.employeeId = employeeId;

    let targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDate = new Date(targetDate);
    nextDate.setDate(nextDate.getDate() + 1);

    query.date = { $gte: targetDate, $lt: nextDate };

    const records = await Attendance.find(query)
      .populate('employeeId', 'firstName lastName employeeId designation department')
      .sort({ checkInTime: -1 });

    const presentCount = records.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
    const lateCount = records.filter(r => r.status === 'LATE').length;

    res.status(200).json({
      success: true,
      summary: {
        date: targetDate,
        totalLogged: records.length,
        presentCount,
        lateCount
      },
      attendance: records
    });
  } catch (err) {
    next(err);
  }
};

export const checkIn = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await Attendance.findOne({
      employeeId: req.user._id,
      date: today,
      isDeleted: false
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'Already checked in for today' });
    }

    const now = new Date();
    // Shift starts at 9:30 AM
    const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 45);

    const record = await Attendance.create({
      employeeId: req.user._id,
      date: today,
      checkInTime: now,
      status: isLate ? 'LATE' : 'PRESENT',
      workHours: 8,
      notes: isLate ? 'Late check-in recorded' : 'On-time arrival'
    });

    res.status(201).json({ success: true, attendance: record });
  } catch (err) {
    next(err);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const record = await Attendance.findOne({
      employeeId: req.user._id,
      date: today,
      isDeleted: false
    });

    if (!record) {
      return res.status(400).json({ success: false, message: 'No check-in record found for today' });
    }

    const now = new Date();
    record.checkOutTime = now;
    const hours = (now - new Date(record.checkInTime)) / (1000 * 60 * 60);
    record.workHours = Number(hours.toFixed(1));

    if (record.workHours < 4) {
      record.status = 'HALF_DAY';
    }

    await record.save();

    res.status(200).json({ success: true, attendance: record });
  } catch (err) {
    next(err);
  }
};

// ================= LEAVE REQUESTS =================
export const getLeaveRequests = async (req, res, next) => {
  try {
    const { status, employeeId } = req.query;
    const query = { isDeleted: false };

    if (status) query.status = status;
    if (employeeId) query.employeeId = employeeId;

    const leaves = await LeaveRequest.find(query)
      .populate('employeeId', 'firstName lastName employeeId designation')
      .populate('approvedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, leaveRequests: leaves });
  } catch (err) {
    next(err);
  }
};

export const createLeaveRequest = async (req, res, next) => {
  try {
    const { leaveType, startDate, endDate, daysCount, reason } = req.body;

    const count = await LeaveRequest.countDocuments();
    const currentYear = new Date().getFullYear();
    const requestNumber = `LEV-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    const leave = await LeaveRequest.create({
      requestNumber,
      employeeId: req.user._id,
      leaveType: leaveType || 'Casual Leave',
      startDate,
      endDate,
      daysCount: Number(daysCount) || 1,
      reason,
      status: 'PENDING'
    });

    // Auto-create ApprovalRequest
    const aprCount = await ApprovalRequest.countDocuments();
    const approvalNumber = `APR-${currentYear}-${String(aprCount + 1).padStart(4, '0')}`;

    await ApprovalRequest.create({
      approvalNumber,
      type: 'LEAVE_APPLICATION',
      requesterId: req.user._id,
      approverRole: 'DEPT_HEAD',
      module: 'hr',
      recordId: leave._id.toString(),
      recordDetails: `${req.user.fullName} - ${leave.leaveType} (${leave.daysCount} days)`,
      requestedValue: { daysCount: leave.daysCount, reason: leave.reason },
      status: 'PENDING'
    });

    emitToDepartment('HR', 'notification', {
      title: 'New Leave Application',
      message: `${req.user.fullName} applied for ${leave.daysCount} days ${leave.leaveType}`,
      type: 'hr'
    });

    res.status(201).json({ success: true, leaveRequest: leave });
  } catch (err) {
    next(err);
  }
};

// ================= PERFORMANCE TARGETS & LEADERBOARDS =================
export const getTargets = async (req, res, next) => {
  try {
    const { monthYear, targetType } = req.query;
    const query = { isDeleted: false };

    if (monthYear) query.monthYear = monthYear;
    if (targetType) query.targetType = targetType;

    const targets = await Target.find(query)
      .populate('employeeId', 'firstName lastName employeeId designation')
      .sort({ achievementPercentage: -1 });

    // Leaderboard ranking
    const leaderboard = targets.map((t, idx) => ({
      rank: idx + 1,
      employeeName: `${t.employeeId?.firstName} ${t.employeeId?.lastName}`,
      designation: t.employeeId?.designation,
      targetType: t.targetType,
      targetValue: t.targetValue,
      achievedValue: t.achievedValue,
      percentage: t.achievementPercentage,
      unit: t.unit
    }));

    res.status(200).json({ success: true, targets, leaderboard });
  } catch (err) {
    next(err);
  }
};

export const createTarget = async (req, res, next) => {
  try {
    const { employeeId, monthYear, targetType, targetValue, unit, notes } = req.body;

    const count = await Target.countDocuments();
    const currentYear = new Date().getFullYear();
    const targetCode = `TGT-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    const target = await Target.create({
      targetCode,
      employeeId,
      monthYear: monthYear || '2026-11',
      targetType,
      targetValue: Number(targetValue),
      achievedValue: 0,
      achievementPercentage: 0,
      unit: unit || '₹',
      notes
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'targets',
      recordId: target._id,
      recordName: target.targetCode,
      details: `Assigned ${targetType} target (${target.targetValue} ${target.unit})`
    });

    res.status(201).json({ success: true, target });
  } catch (err) {
    next(err);
  }
};

export const updateTargetProgress = async (req, res, next) => {
  try {
    const { additionalAchieved } = req.body;
    const target = await Target.findById(req.params.id);

    if (!target || target.isDeleted) {
      return res.status(404).json({ success: false, message: 'Target not found' });
    }

    target.achievedValue = (target.achievedValue || 0) + Number(additionalAchieved);
    target.achievementPercentage = Number(((target.achievedValue / target.targetValue) * 100).toFixed(1));
    await target.save();

    res.status(200).json({ success: true, target });
  } catch (err) {
    next(err);
  }
};
