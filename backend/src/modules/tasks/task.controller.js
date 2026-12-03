import Task from '../../models/Task.js';
import Employee from '../../models/Employee.js';
import { logAudit } from '../../services/auditService.js';
import { getDataScopeFilter } from '../../middleware/rbac.js';
import { emitToUser } from '../../services/socket.js';

export const getTasks = async (req, res, next) => {
  try {
    const { status, priority, assignedTo, departmentId, search } = req.query;

    const query = { isDeleted: false };
    const scopeFilter = await getDataScopeFilter(req.user, 'assignedTo');
    Object.assign(query, scopeFilter);

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;
    if (departmentId) query.assignedDepartmentId = departmentId;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const tasks = await Task.find(query)
      .populate('assignedTo', 'firstName lastName employeeId designation')
      .populate('assignedDepartmentId', 'name code')
      .populate('createdBy', 'firstName lastName')
      .sort({ dueDate: 1 });

    res.status(200).json({ success: true, tasks });
  } catch (err) {
    next(err);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      assignedTo,
      assignedDepartmentId,
      dueDate,
      priority,
      checklist,
      relatedTo
    } = req.body;

    let targetDeptId = assignedDepartmentId;
    if (!targetDeptId && assignedTo) {
      const targetEmp = await Employee.findById(assignedTo);
      if (targetEmp) targetDeptId = targetEmp.departmentId;
    }

    const task = await Task.create({
      title,
      description,
      assignedTo: assignedTo || req.user._id,
      assignedDepartmentId: targetDeptId || req.user.departmentId?._id || req.user.departmentId,
      dueDate: new Date(dueDate),
      priority: priority || 'MEDIUM',
      checklist: checklist || [],
      relatedTo: relatedTo || { entityType: 'GENERAL' },
      status: 'TODO',
      createdBy: req.user._id
    });

    if (task.assignedTo) {
      emitToUser(task.assignedTo, 'notification', {
        title: 'New Task Assigned',
        message: task.title,
        type: 'task'
      });
    }

    await logAudit({
      req,
      action: 'CREATE',
      module: 'tasks',
      recordId: task._id,
      recordName: task.title,
      details: `Created task assigned to employee`
    });

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'firstName lastName employeeId')
      .populate('assignedDepartmentId', 'name code');

    res.status(201).json({ success: true, task: populated });
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task || task.isDeleted) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const updated = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    )
      .populate('assignedTo', 'firstName lastName employeeId')
      .populate('assignedDepartmentId', 'name code');

    res.status(200).json({ success: true, task: updated });
  } catch (err) {
    next(err);
  }
};

export const addTaskComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.comments.push({
      authorId: req.user._id,
      authorName: req.user.fullName,
      text,
      createdAt: new Date()
    });

    await task.save();
    res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
};
