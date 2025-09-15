import {
  Footer,
  HeroContainer,
  LiveSuggestionsComponent,
  Navbar,
} from '@/components';

function App() {
  return (
    <>
      <div className='relative flex h-screen w-full flex-col'>
        <Navbar />
        <HeroContainer>
          {/* <SummaryComponent /> */}
          <LiveSuggestionsComponent />
        </HeroContainer>
        <Footer />
      </div>
    </>
  );
}

export default App;
