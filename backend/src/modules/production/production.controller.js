import JobCard from '../../models/JobCard.js';
import SalesOrder from '../../models/SalesOrder.js';
import Product from '../../models/Product.js';
import StockMovement from '../../models/StockMovement.js';
import Warehouse from '../../models/Warehouse.js';
import QCRecord from '../../models/QCRecord.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

export const getJobCards = async (req, res, next) => {
  try {
    const { status, machine, search } = req.query;
    const query = { isDeleted: false };

    if (status) query.jobStatus = status;
    if (machine) query.machineAssigned = machine;

    if (search) {
      query.$or = [
        { jobCardNumber: { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } },
        { productName: { $regex: search, $options: 'i' } }
      ];
    }

    const jobCards = await JobCard.find(query)
      .populate('operatorEmployeeId', 'firstName lastName designation')
      .populate('orderId', 'orderNumber grandTotal orderStatus expectedDeliveryDate')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, jobCards });
  } catch (err) {
    next(err);
  }
};

export const getJobCardById = async (req, res, next) => {
  try {
    const jobCard = await JobCard.findById(req.params.id)
      .populate('operatorEmployeeId')
      .populate('orderId')
      .populate('designRequestId')
      .populate('productId');

    if (!jobCard || jobCard.isDeleted) {
      return res.status(404).json({ success: false, message: 'Job card not found' });
    }

    res.status(200).json({ success: true, jobCard });
  } catch (err) {
    next(err);
  }
};

export const createJobCard = async (req, res, next) => {
  try {
    const {
      orderId,
      productId,
      productName,
      targetQuantity,
      machineAssigned,
      operatorEmployeeId,
      plannedEndDate,
      notes
    } = req.body;

    const order = await SalesOrder.findById(orderId).populate('customerId', 'companyName');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const count = await JobCard.countDocuments();
    const currentYear = new Date().getFullYear();
    const jobCardNumber = `JC-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    const defaultStages = [
      { stageName: 'Printing', status: 'PENDING', wastageQuantity: 0 },
      { stageName: 'Lamination', status: 'PENDING', wastageQuantity: 0 },
      { stageName: 'Die Cutting', status: 'PENDING', wastageQuantity: 0 },
      { stageName: 'Chip Encoding', status: 'PENDING', wastageQuantity: 0 },
      { stageName: 'Quality Inspection', status: 'PENDING', wastageQuantity: 0 },
      { stageName: 'Packing', status: 'PENDING', wastageQuantity: 0 }
    ];

    const jobCard = await JobCard.create({
      jobCardNumber,
      orderId: order._id,
      orderNumber: order.orderNumber,
      clientName: order.customerId?.companyName || 'Valued Client',
      productId: productId || order.items[0]?.productId,
      productName: productName || order.items[0]?.productName || 'PVC Cards Batch',
      targetQuantity: Number(targetQuantity) || order.items[0]?.quantity || 1000,
      machineAssigned: machineAssigned || 'Indigo 7900 Digital Press',
      operatorEmployeeId: operatorEmployeeId || req.user._id,
      stages: defaultStages,
      plannedStartDate: new Date(),
      plannedEndDate: plannedEndDate || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      notes,
      jobStatus: 'PLANNED'
    });

    order.stageHandoffs.productionStatus = 'IN_PROGRESS';
    order.orderStatus = 'IN_PRODUCTION';
    await order.save();

    await logAudit({
      req,
      action: 'CREATE',
      module: 'production',
      recordId: jobCard._id,
      recordName: jobCard.jobCardNumber,
      details: `Created job card for ${jobCard.clientName} (${jobCard.productName} - ${jobCard.targetQuantity} units)`
    });

    emitToDepartment('PROD', 'notification', {
      title: 'New Job Card Scheduled',
      message: `${jobCard.jobCardNumber} created for ${jobCard.clientName}`,
      type: 'production'
    });

    res.status(201).json({ success: true, jobCard });
  } catch (err) {
    next(err);
  }
};

export const updateJobStage = async (req, res, next) => {
  try {
    const { stageName, status, wastageQuantity = 0, remarks } = req.body;
    const jobCard = await JobCard.findById(req.params.id);

    if (!jobCard || jobCard.isDeleted) {
      return res.status(404).json({ success: false, message: 'Job card not found' });
    }

    const stage = jobCard.stages.find(s => s.stageName === stageName);
    if (!stage) {
      return res.status(404).json({ success: false, message: `Stage ${stageName} not found on job card` });
    }

    stage.status = status;
    if (status === 'IN_PROGRESS' && !stage.startTime) {
      stage.startTime = new Date();
    }
    if (status === 'COMPLETED') {
      stage.endTime = new Date();
    }
    if (wastageQuantity) {
      stage.wastageQuantity = Number(wastageQuantity);
      jobCard.wasteQuantity = jobCard.stages.reduce((acc, s) => acc + (s.wastageQuantity || 0), 0);
    }
    if (remarks) stage.remarks = remarks;
    stage.operatorName = req.user.fullName;

    // Check if all stages completed
    const allCompleted = jobCard.stages.every(s => s.status === 'COMPLETED' || s.status === 'SKIPPED');
    if (allCompleted) {
      jobCard.jobStatus = 'QC_PENDING';
      jobCard.goodQuantity = Math.max(0, jobCard.targetQuantity - jobCard.wasteQuantity);
      jobCard.actualEndDate = new Date();
    } else if (jobCard.jobStatus === 'PLANNED') {
      jobCard.jobStatus = 'IN_PROGRESS';
    }

    await jobCard.save();

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'production',
      recordId: jobCard._id,
      recordName: jobCard.jobCardNumber,
      details: `Updated stage ${stageName} to ${status} (Wastage: ${wastageQuantity})`
    });

    res.status(200).json({ success: true, jobCard });
  } catch (err) {
    next(err);
  }
};

export const updateJobStatus = async (req, res, next) => {
  try {
    const { jobStatus, goodQuantity, wasteQuantity, notes } = req.body;
    const jobCard = await JobCard.findById(req.params.id);

    if (!jobCard || jobCard.isDeleted) {
      return res.status(404).json({ success: false, message: 'Job card not found' });
    }

    jobCard.jobStatus = jobStatus;
    if (goodQuantity !== undefined) jobCard.goodQuantity = Number(goodQuantity);
    if (wasteQuantity !== undefined) jobCard.wasteQuantity = Number(wasteQuantity);
    if (notes) jobCard.notes = notes;

    if (jobStatus === 'QC_PENDING') {
      // Check if QC Record already exists
      const existingQC = await QCRecord.findOne({ jobCardId: jobCard._id });
      if (!existingQC) {
        const qcCount = await QCRecord.countDocuments();
        const currentYear = new Date().getFullYear();
        const qcNumber = `QC-${currentYear}-${String(qcCount + 1).padStart(4, '0')}`;

        const defaultChecklist = [
          { parameter: 'Color Fidelity & Pantone Match', passed: true },
          { parameter: 'Lamination Peel & Bond Strength', passed: true },
          { parameter: 'RFID / NFC Chip Readability Test', passed: true },
          { parameter: 'Slot Punch Clean Edge & Centering', passed: true },
          { parameter: 'Surface Scratch & Dust Check', passed: true },
          { parameter: 'Barcode / QR Code Scanner Verification', passed: true },
          { parameter: 'Quantity Count & Packaging Standard', passed: true }
        ];

        await QCRecord.create({
          qcNumber,
          jobCardId: jobCard._id,
          jobCardNumber: jobCard.jobCardNumber,
          orderId: jobCard.orderId,
          orderNumber: jobCard.orderNumber,
          clientName: jobCard.clientName,
          inspectedQuantity: jobCard.goodQuantity || jobCard.targetQuantity,
          passedQuantity: jobCard.goodQuantity || jobCard.targetQuantity,
          rejectedQuantity: 0,
          checklist: defaultChecklist,
          qcStatus: 'PASS'
        });

        emitToDepartment('QC', 'notification', {
          title: 'Batch Ready for Inspection',
          message: `${jobCard.jobCardNumber} is completed on press. QC inspection pending.`,
          type: 'qc'
        });
      }
    }

    await jobCard.save();

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'production',
      recordId: jobCard._id,
      recordName: jobCard.jobCardNumber,
      details: `Job status changed to ${jobStatus}`
    });

    res.status(200).json({ success: true, jobCard });
  } catch (err) {
    next(err);
  }
};
