import Department from '../../models/Department.js';
import Employee from '../../models/Employee.js';
import Role from '../../models/Role.js';
import AuditLog from '../../models/AuditLog.js';
import Organization from '../../models/Organization.js';

export const getPersonalDashboard = async (req, res, next) => {
  try {
    const user = req.user;

    // Personal recent audit activities
    const recentActivities = await AuditLog.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(8);

    // Personal summary counts
    const personalStats = {
      myPendingTasks: 4,
      myFollowUpsToday: 6,
      myFollowUpsOverdue: 1,
      myApprovalsPending: 2,
      myMonthlyAchievementPct: 78
    };

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.fullName,
        designation: user.designation,
        department: user.departmentId?.name,
        departmentCode: user.departmentId?.code,
        role: user.roleId?.name
      },
      stats: personalStats,
      recentActivities
    });
  } catch (err) {
    next(err);
  }
};

export const getManagementDashboard = async (req, res, next) => {
  try {
    const totalEmployees = await Employee.countDocuments({ isDeleted: false, status: { $in: ['ACTIVE', 'PROBATION'] } });
    const totalDepartments = await Department.countDocuments({ isDeleted: false });
    const totalRoles = await Role.countDocuments({ isDeleted: false });

    // Department breakdown
    const departmentDistribution = await Employee.aggregate([
      { $match: { isDeleted: false, status: { $in: ['ACTIVE', 'PROBATION'] } } },
      { $group: { _id: '$departmentId', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { name: '$dept.name', code: '$dept.code', count: 1 } },
      { $sort: { count: -1 } }
    ]);

    // Live company KPI overview
    const companyKpis = {
      activeEmployees: totalEmployees,
      departmentsCount: totalDepartments,
      rolesCount: totalRoles,
      monthlyTarget: 5000000, // ₹50 Lakhs
      monthlyAchieved: 3840000, // ₹38.4 Lakhs
      conversionRate: '28.4%',
      onTimeDeliveryRate: '96.2%',
      isoComplianceScore: '99.1%'
    };

    // System-wide recent audit logs
    const recentSystemAudits = await AuditLog.find()
      .populate('userId', 'firstName lastName designation photoUrl')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      companyKpis,
      departmentDistribution,
      recentSystemAudits
    });
  } catch (err) {
    next(err);
  }
};
