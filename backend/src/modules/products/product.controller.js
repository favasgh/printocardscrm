import Product from '../../models/Product.js';
import StockMovement from '../../models/StockMovement.js';
import Warehouse from '../../models/Warehouse.js';
import { logAudit } from '../../services/auditService.js';
import { sanitizeRestrictedFields } from '../../middleware/rbac.js';

export const getProducts = async (req, res, next) => {
  try {
    const { category, brand, lowStockOnly, search, page = 1, limit = 50 } = req.query;

    const query = { isDeleted: false };

    if (category) query.category = category;
    if (brand) query.brand = brand;

    if (lowStockOnly === 'true') {
      query.$expr = { $lte: ['$currentStock', '$reorderLevel'] };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Product.countDocuments(query);

    const rawProducts = await Product.find(query)
      .populate('warehouseId', 'name code')
      .sort({ category: 1, name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Field-level permission enforcement: hide costPrice from non-Accounts/non-Management
    const sanitized = sanitizeRestrictedFields(rawProducts, req.user, ['costPrice']);

    res.status(200).json({
      success: true,
      products: sanitized,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('warehouseId', 'name code');

    if (!product || product.isDeleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const movements = await StockMovement.find({ productId: product._id })
      .populate('performedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(20);

    const sanitized = sanitizeRestrictedFields(product, req.user, ['costPrice']);

    res.status(200).json({
      success: true,
      product: sanitized,
      movements
    });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      sku,
      name,
      malayalamName,
      brand,
      category,
      unit,
      hsnCode,
      gstRate,
      sellingPrice,
      slabPricing,
      costPrice,
      currentStock,
      reorderLevel,
      specifications
    } = req.body;

    const existingSku = await Product.findOne({ sku: sku.toUpperCase() });
    if (existingSku) {
      return res.status(400).json({ success: false, message: `Product with SKU ${sku} already exists.` });
    }

    const product = await Product.create({
      sku: sku.toUpperCase(),
      name,
      malayalamName,
      brand: brand || 'Printocards',
      category,
      unit: unit || 'PCS',
      hsnCode: hsnCode || '39269099',
      gstRate: gstRate || 18,
      sellingPrice,
      slabPricing: slabPricing || [],
      costPrice: costPrice || 0,
      currentStock: currentStock || 0,
      reorderLevel: reorderLevel || 500,
      specifications: specifications || {}
    });

    if (currentStock > 0) {
      await StockMovement.create({
        productId: product._id,
        type: 'STOCK_ADJUSTMENT',
        quantity: currentStock,
        previousStock: 0,
        newStock: currentStock,
        notes: 'Initial inventory opening balance',
        performedBy: req.user._id
      });
    }

    await logAudit({
      req,
      action: 'CREATE',
      module: 'inventory',
      recordId: product._id,
      recordName: `${product.name} (${product.sku})`,
      details: `Created new product SKU ${product.sku}`
    });

    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || product.isDeleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'inventory',
      recordId: updated._id,
      recordName: updated.name,
      details: 'Updated product catalogue specs or pricing'
    });

    res.status(200).json({ success: true, product: updated });
  } catch (err) {
    next(err);
  }
};

export const adjustStock = async (req, res, next) => {
  try {
    const { adjustmentQuantity, type, notes } = req.body;
    const qty = Number(adjustmentQuantity);

    if (isNaN(qty) || qty === 0) {
      return res.status(400).json({ success: false, message: 'Valid non-zero adjustment quantity required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product || product.isDeleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const previousStock = product.currentStock;
    const newStock = previousStock + qty;

    if (newStock < 0) {
      return res.status(400).json({
        success: false,
        message: `Insufficient inventory. Cannot reduce by ${Math.abs(qty)}. Current stock: ${previousStock}`
      });
    }

    product.currentStock = newStock;
    await product.save();

    const movement = await StockMovement.create({
      productId: product._id,
      warehouseId: product.warehouseId,
      type: type || 'STOCK_ADJUSTMENT',
      quantity: qty,
      previousStock,
      newStock,
      notes: notes || 'Manual warehouse stock adjustment',
      performedBy: req.user._id
    });

    await logAudit({
      req,
      action: 'UPDATE',
      module: 'inventory',
      recordId: product._id,
      recordName: product.name,
      details: `Adjusted inventory stock by ${qty > 0 ? '+' : ''}${qty} (${previousStock} → ${newStock})`
    });

    res.status(200).json({ success: true, product, movement });
  } catch (err) {
    next(err);
  }
};
