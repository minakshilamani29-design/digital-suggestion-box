import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Hero from '../components/sections/Hero';
import StatsStrip from '../components/sections/StatsStrip';
import HowItWorks from '../components/sections/HowItWorks';
import Departments from '../components/sections/Departments';
import Transparency from '../components/sections/Transparency';
import SuggestionForm from '../components/suggestions/SuggestionForm';
import SuggestionList from '../components/suggestions/SuggestionList';
import { usePublicOverview } from '../lib/queries';

export default function PublicHome() {
  const overviewQuery = usePublicOverview();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main id="main-content" className="flex-1">
        <Hero />
        <StatsStrip
          overview={overviewQuery.data}
          isLoading={overviewQuery.isLoading}
          isError={overviewQuery.isError}
        />
        <HowItWorks />
        <Departments
          overview={overviewQuery.data}
          isLoading={overviewQuery.isLoading}
          isError={overviewQuery.isError}
        />
        <SuggestionForm />
        <SuggestionList />
        <Transparency />
      </main>

      <Footer />
    </div>
  );
}
