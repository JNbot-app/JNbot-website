import Navbar from "@/components/navbar"
import AppHero from "@/components/app/AppHero"
import Diorama from "@/components/diorama/Diorama"
import HomeContent from "@/components/home-content"
import Footer from "@/components/footer"

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <AppHero />
        <Diorama />
        <HomeContent />
      </main>
      <Footer />
    </>
  )
}
