import DesignRequest from '../../models/DesignRequest.js';
import SalesOrder from '../../models/SalesOrder.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

export const getDesignRequests = async (req, res, next) => {
  try {
    const { status, designerId, search } = req.query;

    const query = { isDeleted: false };
    if (status) query.clientApprovalStatus = status;
    if (designerId) query.designerId = designerId;

    if (search) {
      query.$or = [
        { clientName: { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
        { brief: { $regex: search, $options: 'i' } }
      ];
    }

    const requests = await DesignRequest.find(query)
      .populate('designerId', 'firstName lastName employeeId designation')
      .populate('orderId', 'orderNumber grandTotal orderStatus')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, designRequests: requests });
  } catch (err) {
    next(err);
  }
};

export const getDesignRequestById = async (req, res, next) => {
  try {
    const request = await DesignRequest.findById(req.params.id)
      .populate('designerId')
      .populate('orderId');

    if (!request || request.isDeleted) {
      return res.status(404).json({ success: false, message: 'Design request not found' });
    }

    res.status(200).json({ success: true, designRequest: request });
  } catch (err) {
    next(err);
  }
};

export const createDesignRequest = async (req, res, next) => {
  try {
    const {
      orderId,
      designerId,
      brief,
      cardOrientation,
      specifications
    } = req.body;

    const order = await SalesOrder.findById(orderId).populate('customerId', 'companyName');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const designRequest = await DesignRequest.create({
      orderId: order._id,
      orderNumber: order.orderNumber,
      clientName: order.customerId?.companyName || 'Valued Client',
      designerId: designerId || req.user._id,
      brief,
      cardOrientation: cardOrientation || 'HORIZONTAL (CR80)',
      specifications: specifications || {},
      clientApprovalStatus: 'PENDING'
    });

    order.stageHandoffs.designStatus = 'IN_PROGRESS';
    await order.save();

    await logAudit({
      req,
      action: 'CREATE',
      module: 'design',
      recordId: designRequest._id,
      recordName: `${designRequest.clientName} (${order.orderNumber})`,
      details: 'Created design artwork brief'
    });

    res.status(201).json({ success: true, designRequest });
  } catch (err) {
    next(err);
  }
};

export const uploadArtworkProof = async (req, res, next) => {
  try {
    const { fileName, fileUrl, type = 'PROOF', version = 1 } = req.body;
    const request = await DesignRequest.findById(req.params.id);

    if (!request || request.isDeleted) {
      return res.status(404).json({ success: false, message: 'Design request not found' });
    }

    request.files.push({
      name: fileName || 'Artwork Proof',
      url: fileUrl || '/uploads/sample-proof.pdf',
      type,
      version: Number(version),
      uploadedAt: new Date()
    });

    await request.save();

    res.status(200).json({ success: true, designRequest: request });
  } catch (err) {
    next(err);
  }
};

export const updateApprovalStatus = async (req, res, next) => {
  try {
    const { clientApprovalStatus, feedbackText } = req.body;
    const request = await DesignRequest.findById(req.params.id);

    if (!request || request.isDeleted) {
      return res.status(404).json({ success: false, message: 'Design request not found' });
    }

    request.clientApprovalStatus = clientApprovalStatus;
    if (clientApprovalStatus === 'APPROVED') {
      request.approvalDate = new Date();
    }

    if (feedbackText) {
      request.feedbackHistory.push({
        author: req.user.fullName,
        text: feedbackText,
        createdAt: new Date()
      });
    }

    await request.save();

    // Cross-department handoff update on Order
    const order = await SalesOrder.findById(request.orderId);
    if (order) {
      if (clientApprovalStatus === 'APPROVED') {
        order.stageHandoffs.designStatus = 'APPROVED';
        order.stageHandoffs.productionStatus = 'PLANNED';
        order.orderStatus = 'IN_PRODUCTION';
        await order.save();

        emitToDepartment('PROD', 'notification', {
          title: 'Artwork Approved by Client',
          message: `Order ${order.orderNumber} artwork approved. Ready for Job Card scheduling.`,
          type: 'production'
        });
      } else if (clientApprovalStatus === 'CHANGES_REQUESTED') {
        order.stageHandoffs.designStatus = 'IN_PROGRESS';
        await order.save();
      }
    }

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'design',
      recordId: request._id,
      recordName: request.orderNumber,
      details: `Client artwork approval updated to: ${clientApprovalStatus}`
    });

    res.status(200).json({ success: true, designRequest: request });
  } catch (err) {
    next(err);
  }
};
