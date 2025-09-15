import { Footer, HeroContainer, Navbar } from '@/components';

function App() {
  return (
    <>
      <div className='relative flex h-screen w-full flex-col'>
        <Navbar />
        <HeroContainer>
          <div>Yo!</div>
        </HeroContainer>
        <Footer />
      </div>
    </>
  );
}

export default App;
