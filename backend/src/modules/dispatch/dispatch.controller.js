import Dispatch from '../../models/Dispatch.js';
import SalesOrder from '../../models/SalesOrder.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

export const getDispatches = async (req, res, next) => {
  try {
    const { status, courier, search } = req.query;
    const query = { isDeleted: false };

    if (status) query.deliveryStatus = status;
    if (courier) query.courierPartner = courier;

    if (search) {
      query.$or = [
        { dispatchNumber: { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } },
        { trackingNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const dispatches = await Dispatch.find(query)
      .populate('handledBy', 'firstName lastName designation')
      .populate('customerId', 'companyName mobile email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, dispatches });
  } catch (err) {
    next(err);
  }
};

export const getDispatchById = async (req, res, next) => {
  try {
    const dispatch = await Dispatch.findById(req.params.id)
      .populate('handledBy')
      .populate('customerId')
      .populate('orderId');

    if (!dispatch || dispatch.isDeleted) {
      return res.status(404).json({ success: false, message: 'Dispatch record not found' });
    }

    res.status(200).json({ success: true, dispatch });
  } catch (err) {
    next(err);
  }
};

export const createDispatch = async (req, res, next) => {
  try {
    const {
      orderId,
      boxesCount,
      grossWeightKg,
      courierPartner,
      trackingNumber,
      recipientContact,
      remarks
    } = req.body;

    const order = await SalesOrder.findById(orderId).populate('customerId');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const dspCount = await Dispatch.countDocuments();
    const currentYear = new Date().getFullYear();
    const dispatchNumber = `DSP-${currentYear}-${String(dspCount + 1).padStart(4, '0')}`;

    const customer = order.customerId;
    const dispatch = await Dispatch.create({
      dispatchNumber,
      orderId: order._id,
      orderNumber: order.orderNumber,
      customerId: customer?._id,
      clientName: customer?.companyName || 'Valued Client',
      recipientContact: recipientContact || {
        contactPerson: customer?.billingAddress?.attention || customer?.companyName,
        phone: customer?.mobile || '',
        shippingAddress: customer?.shippingAddress?.addressLine1 || 'Kozhikode, Kerala',
        city: customer?.shippingAddress?.city || 'Kozhikode',
        state: customer?.shippingAddress?.state || 'Kerala',
        pincode: customer?.shippingAddress?.pincode || '673001'
      },
      boxesCount: Number(boxesCount) || 1,
      grossWeightKg: Number(grossWeightKg) || 1.5,
      courierPartner: courierPartner || 'DTDC Express',
      trackingNumber: trackingNumber || '',
      deliveryStatus: trackingNumber ? 'DISPATCHED' : 'PACKED',
      handledBy: req.user._id,
      remarks
    });

    if (trackingNumber) {
      order.stageHandoffs.dispatchStatus = 'DISPATCHED';
      order.orderStatus = 'DISPATCHED';
      await order.save();
    }

    await logAudit({
      req,
      action: 'CREATE',
      module: 'dispatch',
      recordId: dispatch._id,
      recordName: dispatch.dispatchNumber,
      details: `Created dispatch entry for ${dispatch.clientName} via ${dispatch.courierPartner}`
    });

    res.status(201).json({ success: true, dispatch });
  } catch (err) {
    next(err);
  }
};

export const updateDispatchStatus = async (req, res, next) => {
  try {
    const {
      courierPartner,
      trackingNumber,
      deliveryStatus,
      expectedDeliveryDate,
      deliveredDate,
      proofOfDeliveryUrl,
      remarks
    } = req.body;

    const dispatch = await Dispatch.findById(req.params.id);
    if (!dispatch || dispatch.isDeleted) {
      return res.status(404).json({ success: false, message: 'Dispatch record not found' });
    }

    if (courierPartner) dispatch.courierPartner = courierPartner;
    if (trackingNumber !== undefined) dispatch.trackingNumber = trackingNumber;
    if (deliveryStatus) dispatch.deliveryStatus = deliveryStatus;
    if (expectedDeliveryDate) dispatch.expectedDeliveryDate = expectedDeliveryDate;
    if (deliveredDate) dispatch.deliveredDate = deliveredDate;
    if (proofOfDeliveryUrl) dispatch.proofOfDeliveryUrl = proofOfDeliveryUrl;
    if (remarks !== undefined) dispatch.remarks = remarks;
    dispatch.handledBy = req.user._id;

    if (deliveryStatus === 'DISPATCHED' && !dispatch.dispatchDate) {
      dispatch.dispatchDate = new Date();
    }
    if (deliveryStatus === 'DELIVERED' && !dispatch.deliveredDate) {
      dispatch.deliveredDate = new Date();
    }

    await dispatch.save();

    const order = await SalesOrder.findById(dispatch.orderId);
    if (order) {
      if (deliveryStatus === 'DISPATCHED') {
        order.stageHandoffs.dispatchStatus = 'DISPATCHED';
        order.orderStatus = 'DISPATCHED';
        await order.save();

        emitToDepartment('SALES', 'notification', {
          title: 'Order Dispatched',
          message: `Order ${order.orderNumber} dispatched via ${dispatch.courierPartner} (AWB: ${dispatch.trackingNumber || 'Pending'})`,
          type: 'dispatch'
        });
      } else if (deliveryStatus === 'DELIVERED') {
        order.stageHandoffs.dispatchStatus = 'DELIVERED';
        order.orderStatus = 'DELIVERED';
        await order.save();

        emitToDepartment('SALES', 'notification', {
          title: 'Order Delivered to Customer',
          message: `Order ${order.orderNumber} successfully delivered to ${dispatch.clientName}`,
          type: 'dispatch'
        });
      }
    }

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'dispatch',
      recordId: dispatch._id,
      recordName: dispatch.dispatchNumber,
      details: `Updated dispatch status: ${deliveryStatus} (AWB: ${dispatch.trackingNumber || 'N/A'})`
    });

    res.status(200).json({ success: true, dispatch });
  } catch (err) {
    next(err);
  }
};
