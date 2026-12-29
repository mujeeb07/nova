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
import { DeliveryLoginPage } from './pages/delivery/DeliveryLoginPage';
import { DeliveryRegisterPage } from './pages/delivery/DeliveryRegisterPage';
import { DeliveryVerifyOtpPage } from './pages/delivery/DeliveryVerifyOtpPage';
import DeliveryLandingPage from './pages/delivery/DeliveryLandingPage';
import VerificationQueuePage from './pages/admin/VerificationQueuePage';
import DeliveryPartnersPage from './pages/admin/DeliveryPartnersPage';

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
      <Route path="/user/forgot-password" element={<ForgotPasswordPage config={roleConfigs.user} routeBase="/user/forgot-password" />} />
      <Route path="/user/forgot-password/verify" element={<ForgotPasswordVerifyPage config={roleConfigs.user} routeBase="/user/forgot-password" />} />
      <Route path="/user/forgot-password/create" element={<ForgotPasswordCreatePage config={roleConfigs.user} routeBase="/user/forgot-password" loginPath="/user/login" />} />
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
              n.path !== "/admin/admins" &&
              n.path !== "/admin/verification" &&
              n.path !== "/admin/delivery-partners"
            )
            .map((n) => <Route key={n.path} path={n.path} element={<PlaceholderPage />} />)}
            <Route path="/admin/vendors" element={<VendorsPage/>}/>
            <Route path="/admin/users" element={<UsersPage/>}/>
            <Route path="/admin/verification" element={<VerificationQueuePage/>}/>
            <Route path="/admin/vendors" element={<VendorsPage />} />
            <Route path="/admin/delivery-partners" element={<DeliveryPartnersPage />} />
        </Route>
      </Route>

      {/* ---------DELIVERY PARTNER--------- */}
      <Route path="/delivery/login" element={<DeliveryLoginPage />} />
      <Route path="/delivery/register" element={<DeliveryRegisterPage />} />
      <Route path="/delivery/verify-otp" element={<DeliveryVerifyOtpPage />} />
      <Route path="/delivery/forgot-password" element={<ForgotPasswordPage config={roleConfigs.delivery_partner} routeBase="/delivery/forgot-password" />} />
      <Route path="/delivery/forgot-password/verify" element={<ForgotPasswordVerifyPage config={roleConfigs.delivery_partner} routeBase="/delivery/forgot-password" />} />
      <Route path="/delivery/forgot-password/create" element={<ForgotPasswordCreatePage config={roleConfigs.delivery_partner} routeBase="/delivery/forgot-password" loginPath="/delivery/login" />} />

      {/* PROTECTED ROUTES - DELIVERY PARTNER */}
      <Route element={<ProtectedRoute role="delivery_partner" loginPath="/delivery/login" />}>
        <Route path="/delivery/home" element={<DeliveryLandingPage />} />
        {/* <Route path="/delivery/onboarding" element={<DeliveryOnboardingPage />} /> */}
        <Route path="/delivery/dashboard" element={<PlaceholderPage />} />
      </Route>

    </Routes>
  )
}

export default App;