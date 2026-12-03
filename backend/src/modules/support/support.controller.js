import Ticket from '../../models/Ticket.js';
import Customer from '../../models/Customer.js';
import SalesOrder from '../../models/SalesOrder.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

export const getTickets = async (req, res, next) => {
  try {
    const { status, priority, category, search } = req.query;
    const query = { isDeleted: false };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    if (search) {
      query.$or = [
        { ticketNumber: { $regex: search, $options: 'i' } },
        { clientName: { $regex: search, $options: 'i' } },
        { subject: { $regex: search, $options: 'i' } }
      ];
    }

    const tickets = await Ticket.find(query)
      .populate('customerId', 'companyName mobile email')
      .populate('orderId', 'orderNumber grandTotal orderStatus')
      .populate('assignedEmployeeId', 'firstName lastName designation')
      .sort({ createdAt: -1 });

    const totalOpen = tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length;
    const urgentCount = tickets.filter(t => t.priority === 'URGENT' && t.status !== 'RESOLVED' && t.status !== 'CLOSED').length;

    res.status(200).json({
      success: true,
      summary: {
        totalTickets: tickets.length,
        totalOpen,
        urgentCount
      },
      tickets
    });
  } catch (err) {
    next(err);
  }
};

export const getTicketById = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('customerId')
      .populate('orderId')
      .populate('assignedEmployeeId')
      .populate('createdById');

    if (!ticket || ticket.isDeleted) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    res.status(200).json({ success: true, ticket });
  } catch (err) {
    next(err);
  }
};

export const createTicket = async (req, res, next) => {
  try {
    const {
      customerId,
      orderId,
      category,
      priority = 'MEDIUM',
      subject,
      description,
      assignedEmployeeId
    } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const count = await Ticket.countDocuments();
    const currentYear = new Date().getFullYear();
    const ticketNumber = `TCK-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    // Calculate SLA hours based on priority
    let slaHours = 24;
    if (priority === 'URGENT') slaHours = 4;
    else if (priority === 'HIGH') slaHours = 12;
    else if (priority === 'LOW') slaHours = 48;

    const slaDueDate = new Date(Date.now() + slaHours * 60 * 60 * 1000);

    let orderNumber = '';
    if (orderId) {
      const order = await SalesOrder.findById(orderId);
      if (order) orderNumber = order.orderNumber;
    }

    const ticket = await Ticket.create({
      ticketNumber,
      customerId: customer._id,
      clientName: customer.companyName,
      orderId,
      orderNumber,
      category,
      priority,
      subject,
      description,
      assignedEmployeeId: assignedEmployeeId || req.user._id,
      slaDueDate,
      status: 'OPEN',
      createdById: req.user._id
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'support',
      recordId: ticket._id,
      recordName: ticket.ticketNumber,
      details: `Opened support ticket for ${ticket.clientName}: ${ticket.subject} (Priority: ${priority})`
    });

    emitToDepartment('SUPPORT', 'notification', {
      title: 'New Support Ticket Created',
      message: `${ticket.ticketNumber}: ${ticket.subject} from ${customer.companyName}`,
      type: 'support'
    });

    res.status(201).json({ success: true, ticket });
  } catch (err) {
    next(err);
  }
};

export const updateTicket = async (req, res, next) => {
  try {
    const { status, resolutionNotes, assignedEmployeeId, priority, customerRating } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket || ticket.isDeleted) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (resolutionNotes) ticket.resolutionNotes = resolutionNotes;
    if (assignedEmployeeId) ticket.assignedEmployeeId = assignedEmployeeId;
    if (customerRating) ticket.customerRating = Number(customerRating);

    if (status === 'RESOLVED' || status === 'CLOSED') {
      ticket.resolvedDate = new Date();
    }

    await ticket.save();

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'support',
      recordId: ticket._id,
      recordName: ticket.ticketNumber,
      details: `Updated ticket status to ${ticket.status}`
    });

    res.status(200).json({ success: true, ticket });
  } catch (err) {
    next(err);
  }
};
