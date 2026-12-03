import QCRecord from '../../models/QCRecord.js';
import JobCard from '../../models/JobCard.js';
import SalesOrder from '../../models/SalesOrder.js';
import Dispatch from '../../models/Dispatch.js';
import Customer from '../../models/Customer.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

export const getQCRecords = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = { isDeleted: false };

    if (status) query.qcStatus = status;

    if (search) {
      query.$or = [
        { qcNumber: { $regex: search, $options: 'i' } },
        { jobCardNumber: { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } }
      ];
    }

    const records = await QCRecord.find(query)
      .populate('inspectorEmployeeId', 'firstName lastName designation')
      .populate('jobCardId', 'jobCardNumber productName targetQuantity goodQuantity')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, qcRecords: records });
  } catch (err) {
    next(err);
  }
};

export const getQCRecordById = async (req, res, next) => {
  try {
    const record = await QCRecord.findById(req.params.id)
      .populate('inspectorEmployeeId')
      .populate('jobCardId')
      .populate('orderId');

    if (!record || record.isDeleted) {
      return res.status(404).json({ success: false, message: 'QC record not found' });
    }

    res.status(200).json({ success: true, qcRecord: record });
  } catch (err) {
    next(err);
  }
};

export const updateQCInspection = async (req, res, next) => {
  try {
    const {
      inspectedQuantity,
      passedQuantity,
      rejectedQuantity,
      checklist,
      qcStatus,
      reworkReason,
      qcNotes
    } = req.body;

    const record = await QCRecord.findById(req.params.id);
    if (!record || record.isDeleted) {
      return res.status(404).json({ success: false, message: 'QC record not found' });
    }

    if (inspectedQuantity !== undefined) record.inspectedQuantity = Number(inspectedQuantity);
    if (passedQuantity !== undefined) record.passedQuantity = Number(passedQuantity);
    if (rejectedQuantity !== undefined) record.rejectedQuantity = Number(rejectedQuantity);
    if (checklist) record.checklist = checklist;
    if (qcStatus) record.qcStatus = qcStatus;
    if (reworkReason !== undefined) record.reworkReason = reworkReason;
    if (qcNotes !== undefined) record.qcNotes = qcNotes;
    record.inspectorEmployeeId = req.user._id;
    record.signOffDate = new Date();

    await record.save();

    // Cross-department logic
    const order = await SalesOrder.findById(record.orderId).populate('customerId');
    const jobCard = await JobCard.findById(record.jobCardId);

    if (qcStatus === 'PASS') {
      if (jobCard) {
        jobCard.jobStatus = 'COMPLETED';
        jobCard.goodQuantity = record.passedQuantity;
        await jobCard.save();
      }

      if (order) {
        order.stageHandoffs.qcStatus = 'PASSED';
        order.stageHandoffs.dispatchStatus = 'PACKED';
        order.orderStatus = 'READY';
        await order.save();

        // Check if Dispatch already exists
        const existingDispatch = await Dispatch.findOne({ orderId: order._id });
        if (!existingDispatch) {
          const dspCount = await Dispatch.countDocuments();
          const currentYear = new Date().getFullYear();
          const dispatchNumber = `DSP-${currentYear}-${String(dspCount + 1).padStart(4, '0')}`;

          const customer = order.customerId;
          await Dispatch.create({
            dispatchNumber,
            orderId: order._id,
            orderNumber: order.orderNumber,
            customerId: customer?._id,
            clientName: customer?.companyName || record.clientName,
            recipientContact: {
              contactPerson: customer?.billingAddress?.attention || record.clientName,
              phone: customer?.mobile || '',
              shippingAddress: customer?.shippingAddress?.addressLine1 || 'Kozhikode, Kerala',
              city: customer?.shippingAddress?.city || 'Kozhikode',
              state: customer?.shippingAddress?.state || 'Kerala',
              pincode: customer?.shippingAddress?.pincode || '673001'
            },
            boxesCount: 1,
            grossWeightKg: Math.max(1, Number((record.passedQuantity * 0.005).toFixed(1))),
            courierPartner: 'DTDC Express',
            deliveryStatus: 'PACKED'
          });

          emitToDepartment('DISP', 'notification', {
            title: 'Order Ready for Dispatch',
            message: `${order.orderNumber} passed ISO 9001 QC inspection. Package ready for labeling.`,
            type: 'dispatch'
          });
        }
      }
    } else if (qcStatus === 'REWORK_REQUESTED') {
      if (jobCard) {
        jobCard.jobStatus = 'IN_PROGRESS';
        jobCard.notes = `QC Rework Requested: ${reworkReason || 'Checklist failed'}`;
        await jobCard.save();

        emitToDepartment('PROD', 'notification', {
          title: 'Rework Alert from QC',
          message: `${record.jobCardNumber} returned for rework: ${reworkReason}`,
          type: 'production'
        });
      }
    }

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'qc',
      recordId: record._id,
      recordName: record.qcNumber,
      details: `QC sign-off status: ${qcStatus} (${record.passedQuantity} passed, ${record.rejectedQuantity} rejected)`
    });

    res.status(200).json({ success: true, qcRecord: record });
  } catch (err) {
    next(err);
  }
};
