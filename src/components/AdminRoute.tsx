import React from 'react';
import { Route, Redirect } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface AdminRouteProps {
  component: React.ComponentType<any>;
  path: string;
  exact?: boolean;
  allowedRoles?: string[];
}

const AdminRoute: React.FC<AdminRouteProps> = ({ 
  component: Component, 
  allowedRoles = ['SUPER_ADMIN', 'ADMIN'],
  ...rest 
}) => {
  const { isAuthenticated, user } = useAuth();

  const hasRequiredRole = user && allowedRoles.includes(user.role || '');

  return (
    <Route
      {...rest}
      render={(props) => {
        if (!isAuthenticated) {
          return <Redirect to="/login" />;
        }
        
        if (!hasRequiredRole) {
          // Redirect non-admin users to regular dashboard
          return <Redirect to="/dashboard" />;
        }
        
        return <Component {...props} />;
      }}
    />
  );
};

export default AdminRoute;