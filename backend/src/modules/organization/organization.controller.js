import Organization from '../../models/Organization.js';
import Branch from '../../models/Branch.js';
import { logAudit } from '../../services/auditService.js';

export const getOrganization = async (req, res, next) => {
  try {
    let org = await Organization.findOne({ isDeleted: false });
    if (!org) {
      org = await Organization.create({
        name: 'Printo Cards & Technologies',
        subBrand: 'PACTO - Blank PVC Wholesale'
      });
    }
    res.status(200).json({ success: true, organization: org });
  } catch (err) {
    next(err);
  }
};

export const updateOrganization = async (req, res, next) => {
  try {
    const org = await Organization.findOneAndUpdate(
      { isDeleted: false },
      { $set: req.body },
      { new: true, upsert: true }
    );

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'organization',
      recordId: org._id,
      recordName: org.name,
      details: 'Updated company master profile'
    });

    res.status(200).json({ success: true, organization: org });
  } catch (err) {
    next(err);
  }
};

export const getBranches = async (req, res, next) => {
  try {
    const branches = await Branch.find({ isDeleted: false })
      .populate('managerEmployeeId', 'firstName lastName employeeId designation email mobile');
    res.status(200).json({ success: true, branches });
  } catch (err) {
    next(err);
  }
};

export const createBranch = async (req, res, next) => {
  try {
    const branch = await Branch.create(req.body);
    await logAudit({
      req,
      action: 'CREATE',
      module: 'organization',
      recordId: branch._id,
      recordName: branch.name,
      details: `Created new branch ${branch.name} (${branch.code})`
    });
    res.status(201).json({ success: true, branch });
  } catch (err) {
    next(err);
  }
};
