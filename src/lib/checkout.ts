import { createHash } from 'node:crypto';
import { Types, type ClientSession } from 'mongoose';
import Product from '@/models/Products';
import Category from '@/models/Category';
import Sale from '@/models/Sale';
import Coupon from '@/models/Coupon';
import type { Variant, Addon } from '@/lib/productVariants';

export class CheckoutError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

type Selection = { name: string; value: string; children: Selection[] };
type Option = { value: string; label: string; stock: number; priceModifier: number; subVariants?: Group[]; subSubVariants?: Group[] };
type Group = { name: string; required?: boolean; options: Option[] };

function selections(input: unknown, depth = 0): Selection[] {
  if (input === undefined) return [];
  if (!Array.isArray(input) || input.length > 50 || depth > 2) throw new CheckoutError('Invalid variant selections');
  const nameKey = ['variantName', 'subVariantName', 'subSubVariantName'][depth];
  const childKey = ['subVariants', 'subSubVariants'][depth];
  return input.map((entry) => {
    if (!entry || typeof entry[nameKey] !== 'string' || typeof entry.optionValue !== 'string') {
      throw new CheckoutError('Invalid variant selection');
    }
    return {
      name: entry[nameKey],
      value: entry.optionValue,
      children: childKey ? selections(entry[childKey], depth + 1) : [],
    };
  });
}

function resolveOptions(groups: Group[], chosen: Selection[], path: string, stock: Map<string, number>, depth = 0, validateRequired = true) {
  let price = 0;
  const remaining = new Map(chosen.map((choice) => [choice.name, choice]));
  if (remaining.size !== chosen.length) throw new CheckoutError('Duplicate variant selection');

  for (const [groupIndex, group] of groups.entries()) {
    const choice = remaining.get(group.name);
    if (!choice) {
      if (validateRequired && group.required) throw new CheckoutError(`Select an option for ${group.name}`);
      continue;
    }

    remaining.delete(group.name);
    const optionIndex = group.options.findIndex((option) => option.value === choice.value);
    if (optionIndex < 0) throw new CheckoutError('A selected option is no longer available');

    const option = group.options[optionIndex];
    const optionPath = `${path}.${groupIndex}.options.${optionIndex}`;
    price += option.priceModifier || 0;
    const nested = depth === 0 ? option.subVariants : option.subSubVariants;
    if (nested?.length && validateRequired && !choice.children.length) {
      throw new CheckoutError(`Select a configuration for ${group.name}`);
    }
    if (!choice.children.length) stock.set(`${optionPath}.stock`, option.stock);
    price += resolveOptions(nested ?? [], choice.children, `${optionPath}.${depth === 0 ? 'subVariants' : 'subSubVariants'}`, stock, depth + 1, validateRequired);
  }

  if (remaining.size) throw new CheckoutError('A selected variant is no longer available');
  return price;
}

function resolveAddons(addons: Addon[], input: unknown) {
  if (input !== undefined && (!Array.isArray(input) || input.length > 50)) {
    throw new CheckoutError('Invalid add-ons');
  }
  const selected = new Map<string, Set<string>>();
  let price = 0;
  const entries = (Array.isArray(input) ? input : []).map((entry) => {
    const addon = addons.find((candidate) => candidate.name === entry?.addonName);
    const option = addon?.options.find((candidate) => candidate.label === entry?.optionLabel);
    const quantity = entry?.quantity;
    if (!addon || !option || !Number.isSafeInteger(quantity) || quantity < 1 ||
        quantity > (addon.type === 'quantity' ? addon.maxQuantity || 1 : 1)) {
      throw new CheckoutError('A selected add-on is no longer available');
    }
    const options = selected.get(addon.name) ?? new Set<string>();
    if (options.has(option.label) || (addon.type === 'radio' && options.size)) {
      throw new CheckoutError('Duplicate add-on selection');
    }
    options.add(option.label);
    selected.set(addon.name, options);
    price += option.price * quantity;
    return { addonName: addon.name, optionLabel: option.label, quantity };
  });
  if (addons.some((addon) => addon.required && !selected.has(addon.name))) {
    throw new CheckoutError('Select all required add-ons');
  }
  return { price, entries };
}

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export async function priceCheckout(items: unknown, couponCode: unknown, session?: ClientSession) {
  if (!Array.isArray(items) || items.length < 1 || items.length > 100) throw new CheckoutError('Invalid cart');
  if (couponCode != null && typeof couponCode !== 'string') throw new CheckoutError('Invalid coupon code');
  for (const item of items) {
    if (typeof item?.product !== 'string' || !Types.ObjectId.isValid(item.product) ||
        !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000) {
      throw new CheckoutError('Invalid product or quantity');
    }
  }

  // MongoDB transactions run one operation at a time on their session.
  const now = new Date();
  const ids = [...new Set(items.map((item) => item.product.toLowerCase()))];
  const products = await Product.find({ _id: { $in: ids } }).session(session ?? null);
  const productsById = new Map(products.map((product) => [String(product._id), product]));
  if (productsById.size !== ids.length) throw new CheckoutError('A product is no longer available', 409);

  const categoryIds = [...new Set(products.flatMap((product) => product.category ? [String(product.category)] : []))];
  const categories = await Category.find({ _id: { $in: categoryIds } }).select('slug').session(session ?? null);
  const categorySlugs = new Map(categories.map((category) => [String(category._id), category.slug]));
  const sales = await Sale.find({ active: true, endsAt: { $gt: now } })
    .sort({ discountPercent: -1, endsAt: 1 })
    .session(session ?? null);

  const reservations = new Map<string, Map<string, { stock: number; quantity: number }>>();
  const pricedItems = [];
  for (const item of items) {
    const product = productsById.get(item.product.toLowerCase())!;
    const categorySlug = categorySlugs.get(String(product.category)) ?? '';
    const productId = String(product._id);
    const chosen = selections(item.variants);
    const stock = new Map<string, number>();
    const modifiers = resolveOptions((product.variants ?? []) as unknown as Variant[], chosen, 'variants', stock);
    if (!stock.size) stock.set('stock', product.stock ?? 0);

    const reserved = reservations.get(productId) ?? new Map();
    for (const [path, available] of stock) {
      const quantity = (reserved.get(path)?.quantity ?? 0) + item.quantity;
      if (!Number.isFinite(available) || available < quantity) {
        throw new CheckoutError(`Insufficient stock for ${product.name}`, 409);
      }
      reserved.set(path, { stock: available, quantity });
    }
    reservations.set(productId, reserved);

    const addons = resolveAddons((product.addons ?? []) as unknown as Addon[], item.addons);
    const sale = sales.find((candidate) => candidate.productIds.includes(productId) ||
      candidate.categorySlugs.includes(categorySlug));
    const discount = Math.min(100, Math.max(0, sale?.discountPercent ?? 0));
    const unitPrice = roundMoney(Math.max(0, product.price + modifiers + addons.price) * (1 - discount / 100));
    if (!Number.isFinite(unitPrice)) throw new CheckoutError('The product has an invalid price');

    pricedItems.push({
      categorySlug,
      product: productId,
      name: product.name,
      image: product.images?.[0] || '/placeholder-product.jpg',
      qty: item.quantity as number,
      quantity: item.quantity as number,
      price: unitPrice,
      saleName: sale?.name,
      salePercent: discount,
      addons: addons.entries,
      variants: chosen.map((choice) => ({
        variantName: choice.name,
        optionValue: choice.value,
        subVariants: choice.children.map((child) => ({
          subVariantName: child.name,
          optionValue: child.value,
          subSubVariants: child.children.map((leaf) => ({
            subSubVariantName: leaf.name,
            optionValue: leaf.value,
          })),
        })),
      })),
    });
  }

  const itemsPrice = roundMoney(pricedItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const code = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
  const coupon = code
    ? await Coupon.findOne({ code, isActive: true, expiresAt: { $gt: now } }).session(session ?? null)
    : null;
  let discountAmount = 0;
  if (code) {
    if (!coupon || coupon.usedCount >= coupon.usageLimit) throw new CheckoutError('This coupon is no longer available', 409);
    const eligible = pricedItems.filter((item) =>
      coupon.applicationType === 'all' ||
      (coupon.applicationType === 'products' && coupon.products.includes(item.product)) ||
      (coupon.applicationType === 'categories' && coupon.categories.includes(item.categorySlug)));
    if (!eligible.length) throw new CheckoutError('This coupon does not apply to your cart', 409);
    const eligibleAmount = eligible.reduce((sum, item) => sum + item.price * item.quantity, 0);
    discountAmount = roundMoney(coupon.discountType === 'fixed'
      ? Math.min(coupon.discountValue, itemsPrice)
      : eligibleAmount * coupon.discountPercent / 100);
  }
  const totalPrice = roundMoney(itemsPrice - discountAmount);
  const version = createHash('sha256').update(JSON.stringify({
    items: pricedItems.map(({ product, quantity, price, variants, addons }) => ({ product, quantity, price, variants, addons })),
    code,
    itemsPrice,
    discountAmount,
    totalPrice,
  })).digest('hex');
  return { pricedItems, reservations, coupon, summary: { itemsPrice, discountAmount, totalPrice, version } };
}

export async function reserveCheckout(quote: Awaited<ReturnType<typeof priceCheckout>>, session: ClientSession) {
  for (const [id, paths] of quote.reservations) {
    const filter = Object.fromEntries([...paths].map(([path, { stock }]) => [path, stock]));
    const increments = Object.fromEntries([...paths].map(([path, { quantity }]) => [path, -quantity]));
    const result = await Product.updateOne({ _id: id, ...filter }, { $inc: increments }, { session });
    if (result.modifiedCount !== 1) throw new CheckoutError('Stock changed. Please review your cart.', 409);
  }

  if (quote.coupon) {
    const result = await Coupon.updateOne({
      _id: quote.coupon._id,
      isActive: true,
      expiresAt: { $gt: new Date() },
      $expr: { $lt: ['$usedCount', '$usageLimit'] },
    }, { $inc: { usedCount: 1 } }, { session });
    if (result.modifiedCount !== 1) throw new CheckoutError('This coupon is no longer available', 409);
  }
}

export async function releaseCheckout(items: { product: string; quantity: number; variants?: unknown }[], session: ClientSession) {
  for (const item of items) {
    const product = await Product.findById(item.product).session(session);
    if (!product) throw new CheckoutError('A reserved product no longer exists', 409);
    const paths = new Map<string, number>();
    resolveOptions((product.variants ?? []) as unknown as Variant[], selections(item.variants), 'variants', paths, 0, false);
    if (!paths.size) paths.set('stock', product.stock ?? 0);
    const increments = Object.fromEntries([...paths.keys()].map((path) => [path, item.quantity]));
    const result = await Product.updateOne({ _id: product._id }, { $inc: increments }, { session });
    if (result.modifiedCount !== 1) throw new CheckoutError('Could not release reserved stock', 409);
  }
}
