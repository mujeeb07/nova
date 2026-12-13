import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { setAuthFailureHandler } from './lib/apiClient';
import { useAuthStore } from './store/authStore';
import { Routes, Route } from 'react-router-dom';
import './App.css'
import { ForgotPasswordPage } from './pages/shared/ForgotPasswordPage';
import { ForgotPasswordVerifyPage } from './pages/shared/ForgotPasswordVerifyPage';
import { ForgotPasswordCreatePage } from './pages/shared/ForgotPasswordCreatePage';
import { roleConfigs } from './config/roleConfig';
// pages.
import { UserLoginPage } from './pages/user/UserLoginPage';
import { UserHomePage } from './pages/user/UserHomePage';
import { UserVerifyOtpPage } from './pages/user/UserVerifyOtpPage';
import { UserRegisterPage } from './pages/user/UserRegisterPage';
import { useSessionBootstrap } from './features/auth/hooks/useSessionBootstrap';

import { ProtectedRoute } from './features/auth/components/ProtectedRoute';

import { VendorLoginPage } from './pages/vendor/VendorLoginPage';
import { VendorRegisterPage } from './pages/vendor/VendorRegisterPage';
import { VendorVerifyOtpPage } from './pages/vendor/VendorVerifyOtpPage';
import VendorsLandingPage from './pages/vendor/VendorsLandingPage';

import { DashboardLayout } from './features/dashboard/components/DashboardLayout';
import { dashboardConfigs } from './config/dashboardConfig';
import { PlaceholderPage } from './pages/shared/PlaceholderPage';
import UsersPage from './pages/admin/UsersPage';
import VendorsPage from './pages/admin/VendorsPage';

import VendorOnboardingPage from './pages/vendor/VendorOnboardingPage';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOverviewPage } from './pages/admin/OverviewPage';

function App() {
  useSessionBootstrap();
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearSession();
      queryClient.clear();
    })
  }, [clearSession, queryClient]);

  return (
    <Routes>
      {/* ---------USER--------- */}
      <Route path="/user/login" element={<UserLoginPage />} />
      <Route path="/user/forgot-password" element={<ForgotPasswordPage config={roleConfigs.user} routeBase="/forgot-password" />} />
      <Route path="/user/forgot-password/verify" element={<ForgotPasswordVerifyPage config={roleConfigs.user} routeBase="/forgot-password" />} />
      <Route path="/user/forgot-password/create" element={<ForgotPasswordCreatePage config={roleConfigs.user} routeBase="/forgot-password" loginPath="/login" />} />
      <Route path="/user/home" element={<UserHomePage />} />
      <Route path="/user/register" element={<UserRegisterPage />} />
      <Route path="/user/verify-otp" element={<UserVerifyOtpPage />} />


      {/* ---------VENDOR--------- */}
      <Route path="/vendor/login" element={<VendorLoginPage />} />
      <Route path='/vendor/register' element={<VendorRegisterPage/>} />
      <Route path='/vendor/verify-otp' element={<VendorVerifyOtpPage/>} />
      <Route path="/vendor/forgot-password" element={<ForgotPasswordPage config={roleConfigs.vendor} routeBase="/vendor/forgot-password" />} />
      <Route path="/vendor/forgot-password/verify" element={<ForgotPasswordVerifyPage config={roleConfigs.vendor} routeBase="/vendor/forgot-password" />} />
      <Route path="/vendor/forgot-password/create" element={<ForgotPasswordCreatePage config={roleConfigs.vendor} routeBase="/vendor/forgot-password" loginPath="/vendor/login" />} />
      
      <Route element={<ProtectedRoute role='vendor' loginPath='/vendor/login'/>}>
        <Route path="/vendor/home" element={<VendorsLandingPage />} />
        <Route path="/vendor/onboarding" element={<VendorOnboardingPage />} />
      </Route>

      {/*--------ADMIN--------*/}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route element={<ProtectedRoute role="admin" loginPath="/admin/login" />}>
        <Route element={<DashboardLayout config={dashboardConfigs.admin} />}>
          <Route path="/admin/overview" element={<AdminOverviewPage />} />
          {dashboardConfigs.admin.nav
            .filter(
              (n) => 
              n.path !== "/admin/vendors" &&
              n.path !== "/admin/users" &&
              n.path !== "/admin/admins"
            )
            .map((n) => <Route key={n.path} path={n.path} element={<PlaceholderPage />} />)}
            <Route path="/admin/vendors" element={<VendorsPage/>}/>
            <Route path="/admin/users" element={<UsersPage/>}/>
            {/* <Route path="/admin/admins" element={<AdminsPage/>}/> */}
        </Route>
      </Route>

      {/* -----ADMIN----- */}
      {/* <Route path="/admin/set-password" element={<AdminSetPasswordPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/forgot-password" element={<ForgotPasswordPage config={roleConfigs.admin} routeBase="/admin/forgot-password" /> }/>
      <Route element={<ProtectedRoute role="admin" loginPath="/admin/login" />}>
        <Route element={<DashboardLayout config={dashboardConfigs.admin} />}>
            <Route path="/admin/dashboard" element={<PlaceholderPage/>}/>
            <Route path="/admin/overview" element={<PlaceholderPage/>}/>
        </Route>
      </Route> */}
    </Routes>
  )
}

export default App;