"use client"

import { useState } from "react"
import Image from "next/image"
import { useLanguage } from "@/components/language-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Truck, CheckCircle, Loader2, AlertCircle, Gift } from "lucide-react"
import { trackEvent } from "./tracking-scripts"

interface OrderModalProps {
  isOpen: boolean
  onClose: () => void
  product: {
    id: string
    name: { en: string; bn: string }
    image: string
    price: number
    color: string
  }
  selectedSize: string
  quantity: number
}

const COOLDOWN_MINUTES = 10

export function OrderModal({ isOpen, onClose, product, selectedSize, quantity }: OrderModalProps) {
  const { t, language } = useLanguage()
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState("")

  const totalPrice = product.price * quantity

  const checkCooldown = (phone: string): boolean => {
    if (typeof window === "undefined") return false
    
    const cooldownData = localStorage.getItem("orderCooldown")
    if (!cooldownData) return false

    try {
      const { phone: storedPhone, timestamp } = JSON.parse(cooldownData)
      const now = Date.now()
      const cooldownMs = COOLDOWN_MINUTES * 60 * 1000

      if (now - timestamp < cooldownMs) {
        if (storedPhone === phone || !phone) {
          return true
        }
      }
    } catch {
      return false
    }
    return false
  }

  const setCooldown = (phone: string) => {
    if (typeof window === "undefined") return
    localStorage.setItem(
      "orderCooldown",
      JSON.stringify({ phone, timestamp: Date.now() })
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (checkCooldown(formData.phone)) {
      setError(
        language === "en"
          ? "Please wait 10 minutes before placing another order with the same phone number."
          : "একই ফোন নম্বর দিয়ে আবার অর্ডার করতে অনুগ্রহ করে ১০ মিনিট অপেক্ষা করুন।"
      )
      return
    }

    setIsSubmitting(true)

    trackEvent.initiateCheckout(totalPrice, [
      { id: product.id, name: product.name.en, quantity },
    ])

    const orderData = {
      name: formData.name,
      phone: formData.phone,
      address: formData.address,
      products: `${language === "en" ? product.name.en : product.name.bn} (${product.color}, ${selectedSize}) x${quantity}`,
      totalPrice: totalPrice,
      orderDate: new Date().toISOString(),
    }

    try {
      const response = await fetch("/api/submit-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      })

      if (response.ok) {
        setCooldown(formData.phone)
        
        trackEvent.purchase(totalPrice, [
          { id: product.id, name: product.name.en, quantity, price: product.price },
        ])

        setIsSuccess(true)
      } else {
        setError(
          language === "en"
            ? "Something went wrong. Please try again."
            : "কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।"
        )
      }
    } catch {
      setError(
        language === "en"
          ? "Network error. Please try again."
          : "নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।"
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({ name: "", phone: "", address: "" })
      setError("")
      setIsSuccess(false)
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        {isSuccess ? (
          <div className="py-8 text-center animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 flex items-center justify-center animate-scale-in">
              <CheckCircle className="h-10 w-10 text-green-500" />
            </div>
            <h3 className="font-serif text-xl font-bold mb-4">
              আপনার অর্ডারটি কনফার্ম হয়েছে।
            </h3>
            <p className="text-muted-foreground">
              <strong>দয়া করে একই প্রোডাক্ট দ্বিতীয়বার অর্ডার করবেন না।</strong>
            </p>
            <Button onClick={handleClose} className="mt-6 bg-gold hover:bg-gold/90 text-navy">
              {t("Close", "বন্ধ করুন")}
            </Button>
          </div>
        ) : (
          <div className="animate-fade-in">
            <DialogHeader>
              <DialogTitle className="font-serif text-xl">
                {t("Complete Your Order", "আপনার অর্ডার সম্পন্ন করুন")}
              </DialogTitle>
            </DialogHeader>

            {/* Free Delivery Badge */}
            <div className="flex items-center justify-center gap-2 p-3 bg-green-500/10 rounded-lg border border-green-500/20 my-4">
              <Gift className="h-5 w-5 text-green-500" />
              <span className="text-sm font-bold text-green-600 dark:text-green-400">
                {t("FREE HOME DELIVERY", "ফ্রি হোম ডেলিভারি")}
              </span>
            </div>

            {/* Product Summary */}
            <div className="flex gap-4 p-4 bg-secondary/50 rounded-lg">
              <div className="relative w-20 h-24 rounded-md overflow-hidden flex-shrink-0">
                <Image
                  src={product.image}
                  alt={language === "en" ? product.name.en : product.name.bn}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm">
                  {language === "en" ? product.name.en : product.name.bn}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {product.color} | {t("Size", "সাইজ")}: {selectedSize}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t("Quantity", "পরিমাণ")}: {quantity}
                </p>
                <p className="text-lg font-bold text-gold mt-1">৳{totalPrice}</p>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg mt-4">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="modal-name">{t("Full Name", "পুরো নাম")}</Label>
                <Input
                  id="modal-name"
                  placeholder={t("Enter your full name", "আপনার পুরো নাম লিখুন")}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="modal-phone">{t("Phone Number", "ফোন নম্বর")}</Label>
                <Input
                  id="modal-phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="modal-address">{t("Delivery Address", "ডেলিভারি ঠিকানা")}</Label>
                <Input
                  id="modal-address"
                  placeholder={t("Enter your full address", "আপনার সম্পূর্ণ ঠিকানা লিখুন")}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>

              <div className="flex items-center gap-2 p-3 bg-gold/10 rounded-lg border border-gold/20">
                <Truck className="h-5 w-5 text-gold" />
                <span className="text-sm font-medium">
                  {t("Cash On Delivery Available", "ক্যাশ অন ডেলিভারি সুবিধা")}
                </span>
              </div>

              <Button
                type="submit"
                className="w-full bg-gold hover:bg-gold/90 text-navy font-semibold py-6 text-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    {t("Placing Order...", "অর্ডার দেওয়া হচ্ছে...")}
                  </>
                ) : (
                  t("Confirm Order", "অর্ডার নিশ্চিত করুন")
                )}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
