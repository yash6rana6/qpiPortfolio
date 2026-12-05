import { connectDB } from './mongodb'
import TalentApplication from '../models/TalentApplication'
import { razorpay } from './razorpay'
import { sendMail } from './mailer'

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function confirmationEmail(app) {
  const text = `Hi ${app.fullName}, your QPIE Talent Hunt application ${app.code} is in. We received your entry fee of Rs ${app.amount}. If you are shortlisted, our team will contact you.`
  const html = `
    <div style="font-family:Georgia,serif;max-width:480px;margin:auto;padding:32px;background:#050505;color:#f4f4f2">
      <p style="margin:0 0 8px;font:11px monospace;letter-spacing:3px;color:#f2c230">QPIE TALENT HUNT</p>
      <h1 style="margin:0 0 16px;font-size:28px">You're in, ${esc(app.fullName)}.</h1>
      <p style="margin:0 0 8px">Application code: <b>${esc(app.code)}</b></p>
      <p style="margin:0;line-height:1.5">We received your entry fee of ₹${Number(app.amount)}. If you are shortlisted, our team will contact you.</p>
    </div>`
  return { subject: `Application received: ${app.code}`, text, html }
}

async function refundDuplicate(app, paymentId, amount) {
  await TalentApplication.updateOne(
    { _id: app._id, 'duplicatePayments.paymentId': { $ne: paymentId } },
    { $push: { duplicatePayments: { paymentId, amount } } }
  )
  const fresh = await TalentApplication.findById(app._id).lean()
  if (fresh.duplicatePayments.find((d) => d.paymentId === paymentId)?.refundId) return

  try {
    const r = await razorpay().payments.refund(paymentId, {
      amount: Math.round(amount * 100),
      notes: { reason: 'duplicate_talent_fee', application: app.code }
    })
    await TalentApplication.updateOne(
      { _id: app._id, 'duplicatePayments.paymentId': paymentId },
      { $set: { 'duplicatePayments.$.refundId': r.id } }
    )
  } catch (err) {
    if (!/fully refunded/i.test(err?.error?.description || err?.message || '')) throw err
  }
}

/**
 * Marks an application paid. Shared by /talent/verify and the Razorpay webhook, safe to run twice.
 * Only call AFTER a signature has been verified. Returns null if the order is not a talent order.
 */
export async function confirmTalentPayment({ orderId, paymentId, userId }) {
  await connectDB()
  const filter = { 'orders.orderId': orderId }
  if (userId) filter.user = userId
  const app = await TalentApplication.findOne(filter).lean()
  if (!app) return null
  const amount = app.orders.find((o) => o.orderId === orderId).amount

  const paid = await TalentApplication.findOneAndUpdate(
    { _id: app._id, status: 'payment_pending' },
    { $set: { status: 'paid', paymentId, amount, paidAt: new Date() } },
    { new: true }
  ).lean()

  if (paid) {
    // not awaited: a slow mail server must not delay the payment confirmation
    sendMail({ to: paid.email, ...confirmationEmail(paid) })
    return { code: paid.code, status: 'paid' }
  }

  const current = await TalentApplication.findById(app._id).lean()
  if (current.paymentId !== paymentId) {
    await refundDuplicate(current, paymentId, amount)
    return { code: current.code, status: 'paid', duplicateRefunded: true }
  }
  return { code: current.code, status: 'paid' }
}
