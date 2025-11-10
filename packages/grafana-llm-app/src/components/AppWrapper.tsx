import React from 'react';
import { MainPage } from '../pages';
import { GlobalPromptManager } from './GlobalPromptManager';

export const AppWrapper: React.FC = () => {
  return (
    <>
      <MainPage />
      {/* Global AI Assistant - available everywhere in Grafana */}
      <GlobalPromptManager showFloatingButton={true} />
    </>
  );
};
