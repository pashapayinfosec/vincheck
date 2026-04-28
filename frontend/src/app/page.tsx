'use client'
import Navbar from '@/components/Navbar'
import HeroSection from '@/components/HeroSection'
import HowItWorks from '@/components/HowItWorks'
import OrderForm from '@/components/OrderForm'
import Pricing from '@/components/Pricing'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0b]">
      <Navbar />
      <HeroSection />
      <HowItWorks />
      <Pricing />
      <OrderForm />
      <Contact />
      <Footer />
    </main>
  )
}
