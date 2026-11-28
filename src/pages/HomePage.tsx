import React from 'react';
import { PageMeta } from '../components/PageMeta';
import {
  HeroSection,
  WhoWeAreSection,
  EcosystemSection,
  WhyChooseUsSection,
  WorkflowSection,
  ClientsSection,
  FeedbacksSection,
} from '../components/HomeSections';
import { EnquirySection } from '../components/EnquirySection';

export const HomePage: React.FC = () => {
  return (
    <>
      <PageMeta
        title="360 Management | Solutions Beyond Boundaries"
        description="360 Management (Pvt) Ltd. provides integrated business management solutions across technology, marketing, finance, administration, and human resources."
        canonicalPath="/"
      />
      <HeroSection />
      <WhoWeAreSection />
      <EcosystemSection />
      <WhyChooseUsSection />
      <WorkflowSection />
      <ClientsSection />
      <FeedbacksSection />
      <EnquirySection />
    </>
  );
};
