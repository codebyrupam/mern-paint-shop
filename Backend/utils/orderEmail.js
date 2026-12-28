const sendEmail = require("./sendEmail");

const SHOP_NAME = "Debi Paints";

// Escape text so customer input cannot inject HTML into the email
const escapeHtml = (text) =>
    String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const orderNumber = (order) => order._id.toString().slice(-6).toUpperCase();

// Items table, shared by all order emails
const buildItemsTable = (order) => {
    const rows = order.items
        .map(
            (item) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;">
          ${escapeHtml(item.name)}<br>
          <small style="color:#6b7280;">${escapeHtml(item.color)} · ${escapeHtml(item.size)}</small>
        </td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.qty}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">₹ ${item.price * item.qty}</td>
      </tr>`
        )
        .join("");

    return `
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr style="background:#f3f4f6;">
          <th style="padding:8px;text-align:left;">Item</th>
          <th style="padding:8px;">Qty</th>
          <th style="padding:8px;text-align:right;">Price</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p style="font-size:18px;"><b>Total: ₹ ${order.totalPrice}</b></p>
  `;
};

// Email sent right after the order is placed
const sendOrderEmail = async (order, user) => {
    const orderNo = orderNumber(order);
    const a = order.shippingAddress;

    const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;">
      <h2>Thank you for your order, ${escapeHtml(user.name)}!</h2>
      <p>Your order <b>#${orderNo}</b> has been placed successfully.</p>

      ${buildItemsTable(order)}
      <p>Payment: ${escapeHtml(order.paymentMethod)} (Cash on Delivery)</p>

      <h3>Delivery address</h3>
      <p>
        ${escapeHtml(a.fullName)}<br>
        ${escapeHtml(a.address)}, ${escapeHtml(a.city)} ${escapeHtml(a.postalCode)}<br>
        Phone: ${escapeHtml(a.phone)}
      </p>

      <p style="color:#6b7280;">Questions about your order? Just reply to this email.</p>
      <p>— ${SHOP_NAME}</p>
    </div>
  `;

    await sendEmail({
        to: user.email,
        subject: `Order confirmed #${orderNo} - ${SHOP_NAME}`,
        html,
    });
};

// Statuses that send an email to the customer.
// To email on more statuses (for example "Shipped"), add another entry here.
const STATUS_EMAILS = {
    Delivered: {
        subject: "Order delivered",
        title: "Your order has been delivered",
        text: "Your order has been delivered. We hope you are happy with it. Thank you for shopping with us!",
    },
    Cancelled: {
        subject: "Order cancelled",
        title: "Your order has been cancelled",
        text: "Your order has been cancelled. If you did not ask for this, please contact us.",
    },
};

// Email sent when the admin changes the status of an order
const sendOrderStatusEmail = async (order, user) => {
    const info = STATUS_EMAILS[order.status];
    if (!info || !user?.email) return; // this status sends no email

    const orderNo = orderNumber(order);

    const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;">
      <h2>${info.title}</h2>
      <p>Hi ${escapeHtml(user.name)}, this is about your order <b>#${orderNo}</b>.</p>
      <p>${info.text}</p>

      ${buildItemsTable(order)}

      <p style="color:#6b7280;">Questions? Just reply to this email.</p>
      <p>— ${SHOP_NAME}</p>
    </div>
  `;

    await sendEmail({
        to: user.email,
        subject: `${info.subject} #${orderNo} - ${SHOP_NAME}`,
        html,
    });
};

module.exports = { sendOrderEmail, sendOrderStatusEmail };