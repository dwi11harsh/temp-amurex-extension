import { Footer, Hero, HeroContainer, Navbar } from '@/components';

function App() {
  return (
    <>
      <div className='relative h-screen w-full'>
        <Navbar />
        <div className='h-full pt-[54px] pb-[70px]'>
          <HeroContainer>
            <Hero />
          </HeroContainer>
        </div>
        <Footer />
      </div>
    </>
  );
}

export default App;
