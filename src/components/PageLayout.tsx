import React from 'react';
import { IonSplitPane, IonPage } from '@ionic/react';
import MainMenu from './MainMenu';

interface PageLayoutProps {
  children: React.ReactNode;
}

// Desktop: IonSplitPane shows the sidebar.
// Mobile: Just IonPage — bottom nav (BottomNavBar) handles navigation instead of sidebar.
const PageLayout: React.FC<PageLayoutProps> = ({ children }) => {
  const isDesktop = window.matchMedia('(min-width: 768px)').matches;

  if (!isDesktop) {
    return <IonPage>{children}</IonPage>;
  }

  return (
    <IonSplitPane contentId="main-content" when="(min-width: 768px)">
      <MainMenu />
      <IonPage id="main-content">
        {children}
      </IonPage>
    </IonSplitPane>
  );
};

export default PageLayout;
