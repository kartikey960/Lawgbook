import { useIonAlert } from '@ionic/react';
import { useAuth } from '../contexts/AuthContext';

export const useLogoutConfirm = () => {
  const [presentAlert] = useIonAlert();
  const { logout } = useAuth();

  const confirmLogout = () => {
    presentAlert({
      header: 'Log out',
      message: 'Are you sure you want to log out of LawgBook?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Log out',
          role: 'destructive',
          cssClass: 'alert-btn-logout',
          handler: logout,
        },
      ],
    });
  };

  return confirmLogout;
};
