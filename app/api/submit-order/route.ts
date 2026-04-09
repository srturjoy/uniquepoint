import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    // Google Sheets API integration
    // Replace GOOGLE_SHEET_WEBHOOK_URL with your actual Google Apps Script Web App URL
    const sheetWebhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL

    if (sheetWebhookUrl) {
      try {
        await fetch(sheetWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.name,
            phone: data.phone,
            address: data.address,
            products: data.products,
            totalPrice: data.totalPrice,
            orderDate: data.orderDate,
          }),
        })
      } catch (sheetError) {
        console.error("Google Sheets webhook error:", sheetError)
        // Don't fail the order if sheet logging fails
      }
    }

    // Log order for debugging (remove in production)
    console.log("Order received:", data)

    return NextResponse.json({
      success: true,
      message: "Order placed successfully",
      orderId: `UP-${Date.now()}`,
    })
  } catch (error) {
    console.error("Order submission error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to process order" },
      { status: 500 }
    )
  }
}
