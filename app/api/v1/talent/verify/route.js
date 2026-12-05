import { requireUser } from '../../../../../lib/auth'
import { isValidSignature } from '../../../../../lib/razorpay'
import { confirmTalentPayment } from '../../../../../lib/talentService'
import { ok, fail, readJson, requireFields, ApiError } from '../../../../../lib/api'

export const dynamic = 'force-dynamic'

export async function POST(request) {
  try {
    const session = await requireUser()
    const body = await readJson(request)
    requireFields(body, ['razorpay_order_id', 'razorpay_payment_id', 'razorpay_signature'])

    const orderId = String(body.razorpay_order_id)
    const paymentId = String(body.razorpay_payment_id)
    if (!isValidSignature({ orderId, paymentId, signature: String(body.razorpay_signature) })) {
      throw new ApiError(400, 'Payment could not be verified')
    }

    const result = await confirmTalentPayment({ orderId, paymentId, userId: session.sub })
    if (!result) throw new ApiError(404, 'Application not found')
    return ok(result)
  } catch (err) {
    return fail(err)
  }
}
