import { Footer, Hero, HeroContainer, Navbar } from '@/components';

function App() {
  return (
    <>
      <div className='relative flex h-screen w-full flex-col'>
        <Navbar />
        <HeroContainer>
          <Hero />
        </HeroContainer>
        <Footer />
      </div>
    </>
  );
}

export default App;
