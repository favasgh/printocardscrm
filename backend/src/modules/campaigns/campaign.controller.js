import Campaign from '../../models/Campaign.js';
import Lead from '../../models/Lead.js';
import { logAudit } from '../../services/auditService.js';
import { emitToDepartment } from '../../services/socket.js';

export const getCampaigns = async (req, res, next) => {
  try {
    const { platform, status, search } = req.query;
    const query = { isDeleted: false };

    if (platform) query.platform = platform;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { campaignName: { $regex: search, $options: 'i' } },
        { campaignCode: { $regex: search, $options: 'i' } }
      ];
    }

    const campaigns = await Campaign.find(query)
      .populate('createdById', 'firstName lastName')
      .sort({ createdAt: -1 });

    // Compute live CPL and summary stats
    let totalBudget = 0;
    let totalSpend = 0;
    let totalLeads = 0;
    let totalRevenue = 0;

    const enriched = campaigns.map(camp => {
      const campObj = camp.toObject();
      totalBudget += camp.budget || 0;
      totalSpend += camp.totalSpend || 0;
      totalLeads += camp.metrics?.leadsGenerated || 0;
      totalRevenue += camp.metrics?.revenueGenerated || 0;

      if (campObj.totalSpend > 0 && campObj.metrics?.leadsGenerated > 0) {
        campObj.metrics.costPerLead = Number((campObj.totalSpend / campObj.metrics.leadsGenerated).toFixed(2));
      }

      if (campObj.totalSpend > 0 && campObj.metrics?.revenueGenerated > 0) {
        campObj.metrics.roiPercentage = Number(((campObj.metrics.revenueGenerated - campObj.totalSpend) / campObj.totalSpend * 100).toFixed(1));
      }

      return campObj;
    });

    const overallCPL = totalLeads > 0 ? Number((totalSpend / totalLeads).toFixed(2)) : 0;

    res.status(200).json({
      success: true,
      summary: {
        totalCampaigns: campaigns.length,
        totalBudget,
        totalSpend,
        totalLeads,
        totalRevenue,
        overallCPL
      },
      campaigns: enriched
    });
  } catch (err) {
    next(err);
  }
};

export const getCampaignById = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate('createdById');
    if (!campaign || campaign.isDeleted) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    // Fetch leads generated under this campaign
    const leads = await Lead.find({ campaign: campaign.campaignName, isDeleted: false })
      .select('leadId company contactPerson mobile city status salesOutcome estimatedOrderValue createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, campaign, leads });
  } catch (err) {
    next(err);
  }
};

export const createCampaign = async (req, res, next) => {
  try {
    const {
      campaignName,
      platform,
      targetAudience,
      targetDistricts,
      budget,
      startDate,
      endDate,
      utmSource,
      utmCampaign,
      notes
    } = req.body;

    const count = await Campaign.countDocuments();
    const currentYear = new Date().getFullYear();
    const campaignCode = `CMP-${currentYear}-${String(count + 1).padStart(3, '0')}`;

    const campaign = await Campaign.create({
      campaignName,
      campaignCode,
      platform,
      targetAudience,
      targetDistricts: targetDistricts || ['All India'],
      budget: Number(budget) || 0,
      totalSpend: 0,
      startDate: startDate || new Date(),
      endDate,
      utmSource,
      utmCampaign,
      notes,
      createdById: req.user._id
    });

    await logAudit({
      req,
      action: 'CREATE',
      module: 'campaigns',
      recordId: campaign._id,
      recordName: `${campaign.campaignName} (${campaign.campaignCode})`,
      details: `Created campaign on ${platform} with budget ₹${campaign.budget.toLocaleString()}`
    });

    res.status(201).json({ success: true, campaign });
  } catch (err) {
    next(err);
  }
};

export const updateCampaignSpend = async (req, res, next) => {
  try {
    const { additionalSpend, impressions, clicks, notes } = req.body;
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign || campaign.isDeleted) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }

    if (additionalSpend) {
      campaign.totalSpend = (campaign.totalSpend || 0) + Number(additionalSpend);
    }
    if (impressions) {
      campaign.metrics.impressions = (campaign.metrics.impressions || 0) + Number(impressions);
    }
    if (clicks) {
      campaign.metrics.clicks = (campaign.metrics.clicks || 0) + Number(clicks);
    }

    if (campaign.metrics.leadsGenerated > 0) {
      campaign.metrics.costPerLead = Number((campaign.totalSpend / campaign.metrics.leadsGenerated).toFixed(2));
    }

    await campaign.save();

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'campaigns',
      recordId: campaign._id,
      recordName: campaign.campaignCode,
      details: `Updated ad spend by +₹${Number(additionalSpend || 0).toLocaleString()} (Total Spend: ₹${campaign.totalSpend.toLocaleString()})`
    });

    res.status(200).json({ success: true, campaign });
  } catch (err) {
    next(err);
  }
};

export const captureWebLead = async (req, res, next) => {
  try {
    const {
      company,
      companyName,
      contactPerson,
      mobile,
      email,
      location,
      interestedProducts,
      campaignName,
      notes
    } = req.body;

    const count = await Lead.countDocuments();
    const currentYear = new Date().getFullYear();
    const leadNumber = `LED-${currentYear}-${String(count + 1).padStart(4, '0')}`;

    const lead = await Lead.create({
      leadNumber,
      companyName: companyName || company || contactPerson || 'Inbound Prospect',
      contactPerson: contactPerson || company || companyName || 'Contact',
      mobile,
      email,
      location: location || 'Kozhikode, Kerala',
      city: 'Kozhikode',
      district: 'Kozhikode',
      state: 'Kerala',
      source: 'Website Form',
      campaignName: campaignName || 'Meta Ads - Kerala Schools ID Cards 2026',
      interestedProducts: Array.isArray(interestedProducts)
        ? interestedProducts
        : [interestedProducts || 'Hotel Key Cards (Encoded)'],
      leadStatus: 'CREATED',
      salesOutcome: 'No Response',
      remarks: notes || 'Inbound captured via web form/ad lead'
    });

    // Increment campaign leadsGenerated metric
    if (campaignName) {
      const camp = await Campaign.findOne({ campaignName });
      if (camp) {
        camp.metrics.leadsGenerated = (camp.metrics.leadsGenerated || 0) + 1;
        if (camp.totalSpend > 0) {
          camp.metrics.costPerLead = Number((camp.totalSpend / camp.metrics.leadsGenerated).toFixed(2));
        }
        await camp.save();
      }
    }

    emitToDepartment('SALES', 'notification', {
      title: 'New Web Lead Captured',
      message: `${lead.companyName} (${lead.mobile}) registered interest from campaign`,
      type: 'lead'
    });

    res.status(201).json({ success: true, lead });
  } catch (err) {
    next(err);
  }
};
