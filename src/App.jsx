import { Footer, HeroContainer, Navbar, SummaryComponent } from '@/components';

function App() {
  return (
    <>
      <div className='relative flex h-screen w-full flex-col'>
        <Navbar />
        <HeroContainer>
          <SummaryComponent />
        </HeroContainer>
        <Footer />
      </div>
    </>
  );
}

export default App;
