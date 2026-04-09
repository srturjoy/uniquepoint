"use client"

import { useState } from "react"
import { LanguageProvider } from "@/components/language-context"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { ProductShowcase, products } from "@/components/product-showcase"
import { BenefitsSection } from "@/components/benefits-section"
import { SizeGuide } from "@/components/size-guide"
import { ReviewsSection } from "@/components/reviews-section"
import { OrderForm } from "@/components/order-form"
import { FloatingButtons } from "@/components/floating-buttons"
import { Footer } from "@/components/footer"
import { TrackingScripts, trackEvent } from "@/components/tracking-scripts"
import { useLanguage } from "@/components/language-context"

interface OrderItem {
  productId: string
  name: string
  color: string
  size: string
  quantity: number
  price: number
}

function PageContent() {
  const { language } = useLanguage()
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])

  const handleAddToOrder = (
    product: (typeof products)[0],
    size: string,
    quantity: number
  ) => {
    const existingIndex = orderItems.findIndex(
      (item) => item.productId === product.id && item.size === size
    )

    if (existingIndex >= 0) {
      const newItems = [...orderItems]
      newItems[existingIndex].quantity += quantity
      setOrderItems(newItems)
    } else {
      setOrderItems([
        ...orderItems,
        {
          productId: product.id,
          name: language === "en" ? product.name.en : product.name.bn,
          color: product.color,
          size,
          quantity,
          price: product.price,
        },
      ])
    }

    // Track add to cart event
    trackEvent.addToCart({
      id: product.id,
      name: product.name.en,
      value: product.price,
      quantity,
    })

    // Scroll to order section
    setTimeout(() => {
      document.getElementById("order")?.scrollIntoView({ behavior: "smooth" })
    }, 300)
  }

  return (
    <main className="min-h-screen overflow-x-hidden">
      <Header />
      <HeroSection />
      <ProductShowcase onAddToOrder={handleAddToOrder} />
      <BenefitsSection />
      <SizeGuide />
      <ReviewsSection />
      <OrderForm orderItems={orderItems} setOrderItems={setOrderItems} />
      <Footer />
      <FloatingButtons />
      <TrackingScripts />
    </main>
  )
}

export default function Home() {
  return (
    <LanguageProvider>
      <PageContent />
    </LanguageProvider>
  )
}
