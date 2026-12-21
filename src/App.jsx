import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import DashboardLayout from './pages/DashboardLayout'
import OverviewPage from './pages/OverviewPage'
import OrdersPage from './pages/OrdersPage'
import NeedsAttentionPage from './pages/NeedsAttentionPage'
import EnquiriesPage from './pages/EnquiriesPage'
import DelhiveryOtpPage from './pages/DelhiveryOtpPage'
import DhlBlueDartOtpPage from './pages/DhlBlueDartOtpPage'
import XpressbeesOtpPage from './pages/XpressbeesOtpPage'
import DtdcOtpPage from './pages/DtdcOtpPage'
import ShiprocketOtpPage from './pages/ShiprocketOtpPage'
  import EkartOtpPage from './pages/EkartOtpPage'
import ShadowfaxOtpPage from './pages/ShadowfaxOtpPage'
import CourierOtpHubPage from './pages/CourierOtpHubPage'
import OmniwareOversightPage from './pages/OmniwareOversightPage'
import PAControlPlanePage from './pages/PAControlPlanePage'
import PAEvidenceReportPage from './pages/PAEvidenceReportPage'
import AuditTrailPage from './pages/AuditTrailPage'
import CreateAdminAccountPage from './pages/CreateAdminAccountPage'
import AllUsersPage from './pages/AllUsersPage'
import MerchantUsersPage from './pages/MerchantUsersPage'
import MerchantHistoryPage from './pages/MerchantHistoryPage'
import ContactMessagesPage from './pages/ContactMessagesPage'
import CallRequestsPage from './pages/CallRequestsPage'
import MerchantIssuesPage from './pages/MerchantIssuesPage'
import CustomerIssuesPage from './pages/CustomerIssuesPage'
import SearchResultsPage from './pages/SearchResultsPage'
import IssueOrderReportPage from './pages/IssueOrderReportPage'
import OrderCheckPage from './pages/OrderCheckPage'
import MerchantRiskPage from './pages/MerchantRiskPage'
import CustomerPerformancePage from './pages/CustomerPerformancePage'
import OwnerOrderReviewsPage from './pages/OwnerOrderReviewsPage'
import { OmniwarePartnerLoginPage, OmniwarePartnerPortal } from './pages/OmniwarePartnerPortal'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/aggregator/login" element={<OmniwarePartnerLoginPage />} />
        <Route path="/aggregator" element={<OmniwarePartnerPortal />} />
        <Route path="/pa-evidence/:token" element={<PAEvidenceReportPage />} />
        <Route path="/create-admin-account" element={<CreateAdminAccountPage />} />
        {/* Everything under /dashboard shares the sidebar/topnav shell and
            requires a logged-in admin (enforced by ProtectedRoute). */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="completed-orders" element={<OrdersPage completedOnly />} />
          <Route path="needs-attention" element={<NeedsAttentionPage />} />
          <Route path="owner-reviews" element={<OwnerOrderReviewsPage />} />
          <Route path="enquiries" element={<EnquiriesPage />} />
          <Route path="aggregator-oversight" element={<OmniwareOversightPage />} />
          <Route path="pa-control" element={<PAControlPlanePage />} />
          <Route path="delhivery-otp" element={<DelhiveryOtpPage />} />
          <Route path="dhl-bluedart-otp" element={<DhlBlueDartOtpPage />} />
          <Route path="xpressbees-otp" element={<XpressbeesOtpPage />} />
          <Route path="dtdc-otp" element={<DtdcOtpPage />} />
          <Route path="shiprocket-otp" element={<ShiprocketOtpPage />} />
            <Route path="ekart-otp" element={<EkartOtpPage />} />
          <Route path="shadowfax-otp" element={<ShadowfaxOtpPage />} />
          <Route path="courier-otp" element={<CourierOtpHubPage />} />
          <Route path="audit-trail" element={<AuditTrailPage />} />
          <Route path="all-users" element={<AllUsersPage />} />
          <Route path="merchant-users" element={<MerchantUsersPage />} />
          <Route path="merchants/:merchantId" element={<MerchantHistoryPage />} />
          <Route path="merchant-risk" element={<MerchantRiskPage />} />
          <Route path="merchant-risk/:merchantId" element={<MerchantRiskPage />} />
          <Route path="merchant-performance" element={<MerchantRiskPage showAll />} />
          <Route path="customer-performance" element={<CustomerPerformancePage />} />
          <Route path="customer-performance/:customerId" element={<CustomerPerformancePage />} />
          <Route path="messages" element={<ContactMessagesPage key="customer" source="customer" />} />
          <Route path="search" element={<SearchResultsPage />} />
          <Route path="merchant-issues" element={<MerchantIssuesPage />} />
          <Route path="customer-issues" element={<CustomerIssuesPage />} />
          <Route path="order-check" element={<OrderCheckPage />} />
          <Route path="merchant-issues/:issueId/report" element={<IssueOrderReportPage />} />
          <Route path="merchant-queries" element={<ContactMessagesPage key="merchant" source="merchant" />} />
          <Route path="call-requests" element={<CallRequestsPage />} />
        </Route>
        {/* Any unknown path (including "/") just lands on the dashboard;
            ProtectedRoute will bounce to /login if there's no session. */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  )
}
