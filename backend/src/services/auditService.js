import AuditLog from '../models/AuditLog.js';

export const logAudit = async ({
  req,
  action,
  module,
  recordId,
  recordName,
  changes = [],
  details = ''
}) => {
  try {
    const user = req?.user;
    await AuditLog.create({
      userId: user?._id,
      userName: user ? `${user.firstName} ${user.lastName}`.trim() : 'System',
      userEmail: user?.email,
      userRole: user?.roleId?.code || 'SYSTEM',
      action,
      module,
      recordId: recordId?.toString(),
      recordName,
      ipAddress: req?.ip || req?.headers?.['x-forwarded-for'] || '127.0.0.1',
      userAgent: req?.headers?.['user-agent'] || '',
      changes,
      details
    });
  } catch (err) {
    console.error('[Audit Log Error]:', err.message);
  }
};
