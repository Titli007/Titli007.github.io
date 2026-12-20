import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import AskPortfolio from "@/components/AskPortfolio";
import Work from "@/components/Work";
import Projects from "@/components/Projects";
import Stack from "@/components/Stack";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <AskPortfolio />
        <Work />
        <Projects />
        <Stack />
        <Contact />
      </main>
    </>
  );
}
